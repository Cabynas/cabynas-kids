import { betaTool } from "@anthropic-ai/sdk/helpers/beta/json-schema";
import data from "./catalog.json";
import { posLines, posOrder, posReady } from "./pancake.js";

const catalog = data.products;

const find = (code) => catalog.find((p) => p.code === String(code).trim().toUpperCase().replace(/^([A-Z]+)\s*(\d+)$/, "$1 $2"));
const clean = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);

export function normalizePhone(raw) {
  const d = String(raw ?? "").replace(/\D/g, "").replace(/^84(?=\d{9}$)/, "0");
  return /^0[35789]\d{8}$/.test(d) ? d : null;
}

async function sha(text) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function placeOrder(input, ctx) {
  const { env, psid, customerText, now, conv } = ctx;
  const phone = normalizePhone(input.sdt);
  if (!phone) throw new Error("Số điện thoại không đúng, cần 10 số di động Việt Nam. Hỏi lại khách.");
  // Số điện thoại phải do chính khách gõ, tránh ghi nhầm số do AI đoán.
  const typed = customerText.replace(/[\s.\-()+]/g, "");
  if (!typed.includes(phone.slice(1))) throw new Error("Số điện thoại này không có trong tin khách gửi. Hỏi lại khách.");
  const name = clean(input.ten, 80), address = clean(input.dia_chi, 300);
  if (name.length < 2) throw new Error("Thiếu tên người nhận.");
  if (address.length < 10) throw new Error("Địa chỉ quá ngắn, cần số nhà hoặc thôn xóm, phường xã, tỉnh thành.");
  if (!Array.isArray(input.san_pham) || !input.san_pham.length || input.san_pham.length > 10) throw new Error("Đơn cần từ 1 đến 10 dòng sản phẩm.");

  const merged = new Map();
  for (const it of input.san_pham) {
    const p = find(it.ma), size = String(it.size).toUpperCase().trim(), qty = Number(it.so_luong);
    if (!p) throw new Error(`Không có mã ${it.ma}.`);
    if (!p.sizes.includes(size)) throw new Error(`${p.code} không có size ${it.size}.`);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) throw new Error("Số lượng mỗi dòng từ 1 đến 10, nhiều hơn thì dùng chuyen_shop.");
    const key = p.code + size, old = merged.get(key);
    merged.set(key, { code: p.code, name: p.name, size, qty: qty + (old?.qty ?? 0), price: p.price ?? "" });
  }
  const cart = [...merged.values()].sort((a, b) => (a.code + a.size).localeCompare(b.code + b.size));
  const qty = cart.reduce((s, i) => s + i.qty, 0), unpriced = cart.some((i) => !i.price);
  // Còn món chưa có giá thì không ghi tổng tiền, để người xem không tưởng là tổng thật.
  const total = unpriced ? 0 : cart.reduce((s, i) => s + i.qty * i.price, 0);

  // Khách nhắn qua Pancake thì đơn vào Pancake POS, khách qua Botcake thì đơn vào Sheet.
  const usePos = Boolean(conv);
  if (usePos && !posReady(env)) throw new Error("Chưa nối POS nên chưa lên đơn được. Dùng chuyen_shop kèm đủ thông tin đơn.");
  const lines = usePos ? await posLines(env, cart) : null;

  // Giữ chỗ trước khi gửi: cùng khách, cùng giỏ hàng trong 24 giờ chỉ ghi một lần.
  const id = await sha(JSON.stringify([psid, phone, cart]));
  await env.DB.prepare("DELETE FROM orders WHERE id=? AND ts<?").bind(id, now - 864e5).run();
  const slot = await env.DB.prepare("INSERT OR IGNORE INTO orders(id,psid,code,cart,total,status,ts) VALUES(?,?,'',?,?,'sending',?)")
    .bind(id, psid, JSON.stringify(cart), total, now).run();
  if (!slot.meta.changes) {
    const o = await env.DB.prepare("SELECT code,status FROM orders WHERE id=?").bind(id).first();
    if (o?.status === "ok") return `Đơn này đã ghi từ trước, mã ${o.code}. Không ghi thêm.`;
    return "Đơn này đã gửi nhưng chưa chắc đã ghi được. Không gửi lại; báo khách shop sẽ gọi xác nhận.";
  }

  const body = new URLSearchParams({
    name, phone, address, note: clean((unpriced ? "CHƯA BÁO GIÁ, gọi báo giá trước khi giao. " : "") + (input.ghi_chu ?? ""), 500), website: "",
    items: cart.map((i) => `${i.name} (${i.code}) size ${i.size} x${i.qty}`).join("\n"),
    cart: JSON.stringify(cart), qty: String(qty), total: unpriced ? "" : String(total),
    source: "messenger / agent sale", page: "Messenger Cabynas Kids",
  });
  let res = null;
  try {
    if (usePos) {
      const { results } = await env.DB.prepare("SELECT code FROM orders WHERE psid=? AND status='ok'").bind(psid).all();
      res = await posOrder(env, { conv, name, phone, address, note: body.get("note"), lines, mine: results.map((r) => r.code) });
    }
    else res = await (await fetch(env.ORDER_URL, { method: "POST", body, signal: AbortSignal.timeout(15000) })).json();
  } catch { /* hết giờ hoặc bên nhận trả trang lỗi: không rõ đơn đã ghi chưa */ }
  if (res?.ok === true && res.id) {
    await env.DB.prepare("UPDATE orders SET status='ok', code=? WHERE id=?").bind(res.id, id).run();
    return `Đã ghi đơn ${res.id}. ` + (unpriced ? "Đơn chưa có giá: báo khách shop sẽ gọi báo giá và phí ship, khách đồng ý thì mới giao." : `Tiền hàng ${total}đ, chưa gồm phí ship.`);
  }
  if (res?.ok === false) {
    await env.DB.prepare("DELETE FROM orders WHERE id=?").bind(id).run();
    throw new Error(`Chưa ghi được đơn: ${clean(res.error, 200)}`);
  }
  ctx.handoff = true;
  await env.DB.prepare("UPDATE orders SET status='unknown' WHERE id=?").bind(id).run();
  await handoff(env, psid, `Đơn chưa chắc đã vào ${usePos ? "POS" : "Sheet"}, cần kiểm tra. ${name}, ${phone}, ${address}. ${body.get("items")}`, now);
  return "Hệ thống chưa phản hồi nên chưa chắc đơn đã ghi. Không gửi lại, không nói đã lên đơn; báo khách shop đã nhận thông tin và sẽ gọi xác nhận.";
}

export const handoff = (env, psid, reason, now) =>
  env.DB.prepare("INSERT INTO handoffs(psid,reason,ts) VALUES(?,?,?)").bind(psid, clean(reason, 1000), now).run();

/** ctx: { env, psid, customerText, now, images, conv, handoff }. conv có khi khách nhắn qua Pancake. */
export function buildTools(ctx) {
  const str = (description) => ({ type: "string", description });
  return [
    betaTool({
      name: "chot_don",
      description: "Ghi đơn vào hệ thống của shop. Chỉ gọi khi khách đã đồng ý với phần nhắc lại đơn. Giá do hệ thống tự điền; mẫu chưa có giá vẫn ghi được, shop gọi báo giá sau.",
      inputSchema: {
        type: "object", additionalProperties: false,
        properties: {
          ten: str("Tên người nhận"), sdt: str("Số điện thoại khách đã gõ"), dia_chi: str("Địa chỉ đầy đủ"),
          san_pham: {
            type: "array",
            items: {
              type: "object", additionalProperties: false,
              properties: { ma: str("Mã mẫu, ví dụ ADVT 01"), size: str("S1 đến S10"), so_luong: { type: "integer" } },
              required: ["ma", "size", "so_luong"],
            },
          },
          ghi_chu: str("Lời dặn của khách, để trống nếu không có"),
        },
        required: ["ten", "sdt", "dia_chi", "san_pham", "ghi_chu"],
      },
      run: (input) => placeOrder(input, ctx),
    }),
    betaTool({
      name: "gui_anh",
      description: "Gửi ảnh thật của một mẫu cho khách, kèm theo tin trả lời.",
      inputSchema: { type: "object", additionalProperties: false, properties: { ma: str("Mã mẫu") }, required: ["ma"] },
      run: ({ ma }) => {
        const p = find(ma);
        if (!p) throw new Error(`Không có mã ${ma}.`);
        for (const i of p.imgs.slice(0, 2)) {
          const url = `${ctx.env.SITE}/${i}`;
          if (ctx.images.length < 4 && !ctx.images.includes(url)) ctx.images.push(url);
        }
        return `Ảnh ${p.name} (${p.code}) sẽ gửi kèm tin này.`;
      },
    }),
    betaTool({
      name: "chuyen_shop",
      description: "Báo người của shop liên hệ lại với khách khi bạn không tự xử lý được.",
      inputSchema: { type: "object", additionalProperties: false, properties: { ly_do: str("Khách cần gì, kèm số điện thoại nếu có") }, required: ["ly_do"] },
      run: async ({ ly_do }) => { ctx.handoff = true; await handoff(ctx.env, ctx.psid, ly_do, ctx.now); return "Đã báo shop."; },
    }),
    betaTool({
      name: "ngung_nhan_tin",
      description: "Khách không muốn nhận tin chăm sóc nữa.",
      inputSchema: { type: "object", additionalProperties: false, properties: {} },
      run: async () => {
        await ctx.env.DB.prepare("UPDATE customers SET optout=1 WHERE psid=?").bind(ctx.psid).run();
        return "Đã ngưng gửi tin chăm sóc cho khách này.";
      },
    }),
  ];
}

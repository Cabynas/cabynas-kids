import { betaTool } from "@anthropic-ai/sdk/helpers/beta/json-schema";
import { posLines, posOrder, posReady } from "./pancake.js";
import { describe, find, quote, vnd } from "./price.js";

const DAY = 864e5;
const CHARTS = "https://raw.githubusercontent.com/cabynas/cabynas-kids/a7eb230f9f6c820b4a7119d425a45a938b0d0f29/agent/bang-size";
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
  const q = quote(input.san_pham), { cart, total } = q;

  // Khách nhắn qua Pancake thì đơn vào Pancake POS, khách qua Botcake thì đơn vào Sheet.
  const usePos = Boolean(conv);
  if (usePos && !posReady(env)) throw new Error("Chưa nối POS nên chưa lên đơn được. Dùng chuyen_shop kèm đủ thông tin đơn.");
  const lines = usePos ? await posLines(env, cart) : null;

  const id = await sha(JSON.stringify([psid, phone, cart]));
  // Ưu đãi tính theo tổng số bộ, nên khách mua thêm sau khi đã có đơn thì người của shop gộp đơn.
  const earlier = await env.DB.prepare("SELECT code FROM orders WHERE psid=? AND status='ok' AND ts>=? AND id<>? LIMIT 1").bind(psid, now - DAY, id).first("code");
  if (earlier) throw new Error(`Khách đã có đơn ${earlier} hôm nay. Không lên đơn thứ hai, dùng chuyen_shop kèm món mua thêm để shop gộp đơn cho khách được ưu đãi.`);

  // Giữ chỗ trước khi gửi: cùng khách, cùng giỏ hàng trong 24 giờ chỉ ghi một lần.
  await env.DB.prepare("DELETE FROM orders WHERE id=? AND ts<?").bind(id, now - DAY).run();
  const slot = await env.DB.prepare("INSERT OR IGNORE INTO orders(id,psid,code,cart,total,status,ts) VALUES(?,?,'',?,?,'sending',?)")
    .bind(id, psid, JSON.stringify(cart), total, now).run();
  if (!slot.meta.changes) {
    const o = await env.DB.prepare("SELECT code,status FROM orders WHERE id=?").bind(id).first();
    if (o?.status === "ok") return `Đơn này đã ghi từ trước, mã ${o.code}. Không ghi thêm.`;
    return "Đơn này đã gửi nhưng chưa chắc đã ghi được. Không gửi lại; báo khách shop sẽ gọi xác nhận.";
  }

  const prepaid = input.thanh_toan === "chuyen_khoan";
  const extra = [prepaid ? "KHÁCH CHUYỂN KHOẢN TRƯỚC, kiểm tra tiền về rồi mới giao." : "", q.off ? `Giảm ${vnd(q.off)}, miễn ship.` : `Đã cộng ship ${vnd(q.ship)}.`, input.ghi_chu];
  const body = new URLSearchParams({
    name, phone, address, note: clean(extra.filter(Boolean).join(" "), 500), website: "",
    items: cart.map((i) => `${i.name} (${i.code}) size ${i.size} x${i.qty}`).join("\n"),
    cart: JSON.stringify(cart), qty: String(q.sets), total: String(total),
    source: "messenger / agent sale", page: "Messenger Cabynas Kids",
  });
  let res = null;
  try {
    if (usePos) {
      const { results } = await env.DB.prepare("SELECT code FROM orders WHERE psid=? AND status='ok'").bind(psid).all();
      res = await posOrder(env, { conv, name, phone, address, note: body.get("note"), lines, quote: q, mine: results.map((r) => r.code) });
    }
    else res = await (await fetch(env.ORDER_URL, { method: "POST", body, signal: AbortSignal.timeout(15000) })).json();
  } catch { /* hết giờ hoặc bên nhận trả trang lỗi: không rõ đơn đã ghi chưa */ }
  if (res?.ok === true && res.id) {
    await env.DB.prepare("UPDATE orders SET status='ok', code=? WHERE id=?").bind(res.id, id).run();
    return `Đã ghi đơn ${res.id}.\n${describe(q)}` + (prepaid ? "\nKhách chuyển khoản trước: gọi gui_chuyen_khoan ngay." : "");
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

/** Số tài khoản do code gửi nguyên văn, AI không gõ lại. Số tiền chỉ ghi khi khách có đúng một đơn vừa lên. */
async function sendTransferInfo(ctx) {
  const { env, psid, now } = ctx, account = String(env.CHUYEN_KHOAN ?? "").trim();
  if (!account) throw new Error("Chưa cài số tài khoản. Không tự viết số tài khoản, dùng chuyen_shop để shop gửi.");
  const { results } = await env.DB.prepare("SELECT code,total FROM orders WHERE psid=? AND status='ok' AND ts>=?").bind(psid, now - DAY).all();
  const order = results.length === 1 ? results[0] : null;
  ctx.fixed = [account, ...(order ? [`Số tiền: ${vnd(order.total)}`, `Nội dung: ${order.code}`] : [])].join("\n");
  if (env.QR_URL) ctx.images.unshift(env.QR_URL);
  return `Hệ thống sẽ tự gửi ngay sau tin này: thông tin tài khoản${env.QR_URL ? " và ảnh mã QR" : ""}${order ? ", kèm số tiền và nội dung chuyển khoản" : ""}. Không viết lại số tài khoản. Nhắc khách kiểm tra đúng tên người nhận và gửi ảnh biên lai sau khi chuyển.`;
}

export const handoff = (env, psid, reason, now) =>
  env.DB.prepare("INSERT INTO handoffs(psid,reason,ts) VALUES(?,?,?)").bind(psid, clean(reason, 1000), now).run();

/** ctx: { env, psid, customerText, now, images, fixed, conv, handoff }. conv có khi khách nhắn qua Pancake; fixed là đoạn code gửi nguyên văn. */
export function buildTools(ctx) {
  const str = (description) => ({ type: "string", description });
  const items = {
    type: "array",
    items: {
      type: "object", additionalProperties: false,
      properties: { ma: str("Mã mẫu, ví dụ ADVT 01"), size: str("Áo dài S1 đến S10, body 1 đến 3"), so_luong: { type: "integer" } },
      required: ["ma", "size", "so_luong"],
    },
  };
  return [
    betaTool({
      name: "tinh_tien",
      description: "Tính tổng tiền gồm ưu đãi theo số bộ và phí ship. Gọi trước mỗi lần nói tổng tiền với khách, gồm tất cả món khách định mua.",
      inputSchema: { type: "object", additionalProperties: false, properties: { san_pham: items }, required: ["san_pham"] },
      run: ({ san_pham }) => describe(quote(san_pham)),
    }),
    betaTool({
      name: "chot_don",
      description: "Ghi đơn vào hệ thống của shop. Chỉ gọi khi khách đã đồng ý với phần nhắc lại đơn. Giá, ưu đãi và phí ship do hệ thống tự điền.",
      inputSchema: {
        type: "object", additionalProperties: false,
        properties: {
          ten: str("Tên người nhận"), sdt: str("Số điện thoại khách đã gõ"), dia_chi: str("Địa chỉ đầy đủ"),
          san_pham: items,
          thanh_toan: { type: "string", enum: ["khi_nhan", "chuyen_khoan"], description: "Trả khi nhận hàng hay chuyển khoản trước" },
          ghi_chu: str("Lời dặn của khách, để trống nếu không có"),
        },
        required: ["ten", "sdt", "dia_chi", "san_pham", "thanh_toan", "ghi_chu"],
      },
      run: (input) => placeOrder(input, ctx),
    }),
    betaTool({
      name: "gui_anh",
      description: "Gửi ảnh thật của một mẫu cho khách, kèm theo tin trả lời. Báo giá thì gửi kèm bảng size.",
      inputSchema: {
        type: "object", additionalProperties: false,
        properties: { ma: str("Mã mẫu"), bang_size: { type: "boolean", description: "true để kèm ảnh bảng size của mẫu" } }, required: ["ma", "bang_size"],
      },
      run: ({ ma, bang_size }) => {
        const p = find(ma);
        if (!p) throw new Error(`Không có mã ${ma}.`);
        const urls = [...p.imgs.slice(0, 2).map((i) => `${ctx.env.SITE}/${i}`), ...(bang_size && p.chart ? [`${CHARTS}/${p.chart}`] : [])];
        const fresh = urls.filter((u) => !ctx.images.includes(u));
        if (ctx.images.length + fresh.length > 6) throw new Error("Tin này đã đủ ảnh, mẫu còn lại gửi ở tin sau.");
        ctx.images.push(...fresh);
        return `Ảnh ${p.name} (${p.code}) sẽ gửi kèm tin này.`;
      },
    }),
    betaTool({
      name: "gui_chuyen_khoan",
      description: "Gửi số tài khoản và mã QR của shop khi khách muốn chuyển khoản. Khách đã đủ thông tin đơn thì gọi chot_don trước để có số tiền.",
      inputSchema: { type: "object", additionalProperties: false, properties: {} },
      run: () => sendTransferInfo(ctx),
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

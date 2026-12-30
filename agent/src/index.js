// Agent sale và chăm khách của Cabynas Kids. Chạy theo một trong hai đường: Pancake (mỗi phút tự xem hội thoại, xem pancake.js)
// hoặc Botcake (gọi vào đây bằng khối JSON API và gửi phần trả về cho khách).
import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM } from "./prompt.js";
import { SCHEMA } from "./schema.js";
import { buildTools, handoff } from "./tools.js";
import { pancakeMode, pollPancake } from "./pancake.js";
import { describe, offPerSet, quote } from "./price.js";

const HOUR = 36e5, DAY = 24 * HOUR;
const FALLBACK = "Dạ shop đã nhận được tin của mẹ, shop sẽ trả lời mẹ sớm ạ. Cần gấp mẹ gọi giúp shop số 038 555 2366 nha.";
const WAIT = "Dạ mẹ chờ shop một chút nha.";
const SKIP = "BO_QUA";

let ready; // mỗi lần máy chủ khởi động chỉ kiểm tra bảng một lần
async function createTables(env) {
  // Gói miễn phí giới hạn số câu lệnh mỗi lượt chạy, nên đủ bảng rồi thì chỉ tốn một câu.
  const done = await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE name='sent_conv'").first();
  if (!done) await env.DB.batch(SCHEMA.map((s) => env.DB.prepare(s)));
}
const prepareDb = (env) => (ready ??= createTables(env).catch((e) => { ready = undefined; throw e; }));

const vnTime = (ts) => new Date(ts + 7 * HOUR); // đọc bằng các hàm UTC
const vnDay = (ts) => vnTime(ts).toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const json = (data, status = 200) => Response.json(data, { status });
const reply = (messages = []) => ({ version: "v2", content: { messages, actions: [], quick_replies: [] } });

function format({ text, images = [], fixed }) {
  const parts = text.replace(/\*\*|__|^#+\s*/gm, "").split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
  if (parts.length > 3) parts.splice(2, parts.length, parts.slice(2).join("\n"));
  return [
    ...parts.map((t) => ({ type: "text", text: t.slice(0, 1900) })),
    ...(fixed ? [{ type: "text", text: fixed }] : []),
    ...images.map((url) => ({ type: "image", url })),
  ];
}

async function authorized(req, env) {
  if (!env.AGENT_KEY) return false; // chưa đặt khoá thì đóng cửa
  const h = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([h(req.headers.get("x-agent-key") ?? ""), h(env.AGENT_KEY)]);
  return a.reduce((d, x, i) => d | (x ^ b[i]), 0) === 0;
}

const save = (env, psid, role, text, ts) =>
  env.DB.prepare("INSERT INTO messages(psid,role,text,ts) VALUES(?,?,?,?) RETURNING id").bind(psid, role, text, ts).first("id");

/** Đếm lượt gọi AI, chặn khi một khách hoặc cả ngày vượt mức để không tốn tiền ngoài ý muốn. */
async function withinLimits(env, psid, now) {
  const spent = await env.DB.prepare("SELECT usd FROM spend WHERE day=?").bind(vnDay(now)).first("usd");
  if ((spent ?? 0) >= Number(env.MAX_USD_DAY)) return false;
  const add = env.DB.prepare("INSERT INTO usage(day,psid,calls) VALUES(?,?,1) ON CONFLICT(day,psid) DO UPDATE SET calls=calls+1 RETURNING calls");
  const day = vnDay(now);
  const mine = await add.bind(day, psid).first("calls");
  if (mine > Number(env.MAX_PER_CUSTOMER_DAY)) return false;
  return (await add.bind(day, "*").first("calls")) <= Number(env.MAX_PER_DAY);
}

// Giá claude-opus-5-6, USD cho một triệu token. Ghi bộ nhớ đệm 5 phút tính 1,25 lần giá vào.
const PRICE = { input: 4, output: 20, read: 0.2, write: 5 };
const cost = (u) => ((u.input_tokens ?? 0) * PRICE.input + (u.output_tokens ?? 0) * PRICE.output
  + (u.cache_read_input_tokens ?? 0) * PRICE.read + (u.cache_creation_input_tokens ?? 0) * PRICE.write) / 1e6;

async function takePending(env, psid, now) {
  const { results } = await env.DB.prepare("DELETE FROM pending WHERE psid=? RETURNING id,body,ts").bind(psid).all();
  return results.filter((r) => now - r.ts < 23 * HOUR).sort((a, b) => a.id - b.id).flatMap((r) => JSON.parse(r.body));
}

/** source: { conv, history } khi tin nhắn lấy từ Pancake; không có thì đọc lịch sử trong kho của mình. */
async function askClaude(env, psid, now, instruction, source) {
  const [{ results: rows }, { results: orders }, customer] = await Promise.all([
    source ? { results: [] } : env.DB.prepare("SELECT role,text FROM messages WHERE psid=? ORDER BY id DESC LIMIT 30").bind(psid).all(),
    env.DB.prepare("SELECT code,cart,total,status,ts FROM orders WHERE psid=? ORDER BY ts DESC LIMIT 5").bind(psid).all(),
    env.DB.prepare("SELECT name FROM customers WHERE psid=?").bind(psid).first(),
  ]);
  const history = source ? [...source.history] : rows.reverse();
  while (history.length && history[0].role !== "user") history.shift();
  const customerText = history.filter((m) => m.role === "user").map((m) => m.text).join("\n");
  const bought = orders.map((o) =>
    `${o.status === "ok" ? o.code : "đơn chưa chắc đã ghi"} ngày ${vnDay(o.ts)}: ${JSON.parse(o.cart).map((i) => `${i.code} size ${i.size} x${i.qty}`).join(", ")}, ${o.total ? `${o.total}đ` : "chưa có giá"}`);
  const state = [
    "Thông tin từ hệ thống của shop (khách không thấy).",
    `Hôm nay ${vnDay(now)}. Tên Facebook của khách: ${JSON.stringify(customer?.name || "không rõ")}.`,
    bought.length ? `Khách đã mua: ${bought.join("; ")}.` : "Khách chưa có đơn nào qua tin nhắn.",
    instruction,
  ].filter(Boolean).join("\n");

  const messages = history.map((m) => ({ role: m.role, content: m.text }));
  // Lượt chăm khách bắt đầu khi tin cuối là của shop, nên cần một lượt "user" trước tin hệ thống.
  if (messages.at(-1)?.role !== "user") messages.push({ role: "user", content: "(Khách chưa nhắn thêm.)" });
  messages.push({ role: "system", content: state });

  const ctx = { env, psid, customerText, now, images: [], fixed: "", conv: source?.conv, handoff: false };
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, timeout: 40000, maxRetries: 1 });
  const runner = client.beta.messages.toolRunner({
    model: "claude-opus-5-6",
    max_tokens: 4000,
    max_iterations: 7,
    thread: false, // không để phía API giữ hội thoại
    output_config: { effort: "low" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    tools: buildTools(ctx),
    messages,
  });
  let final, usd = 0;
  try {
    for await (const m of runner) { final = m; usd += cost(m.usage); }
  } finally {
    // Ghi cả khi lỗi giữa chừng, vì phần đã chạy vẫn mất tiền.
    if (usd) await env.DB.prepare("INSERT INTO spend(day,usd) VALUES(?,?) ON CONFLICT(day) DO UPDATE SET usd=usd+excluded.usd").bind(vnDay(now), usd).run();
  }
  const text = final.content.filter((b) => b.type === "text").map((b) => b.text).join("\n\n").trim();
  if (final.stop_reason !== "end_turn" || !text) throw new Error(`Claude dừng: ${final.stop_reason}`);
  // Dãy số dài mà không phải số tài khoản đã cài là số AI tự viết: không gửi, chuyển người.
  const account = String(env.CHUYEN_KHOAN ?? "").replace(/[\s.-]/g, "");
  if ((text.match(/\d{11,}/g) ?? []).some((d) => !account.includes(d))) throw new Error("Tin có dãy số lạ");
  return { text, images: ctx.images, fixed: ctx.fixed, handoff: ctx.handoff };
}

async function chat(env, exec, body, now) {
  const psid = String(body.psid ?? "").slice(0, 64);
  if (!/^\d{5,}$/.test(psid)) return json({ error: "thiếu psid" }, 400);
  const text = String(body.text ?? "").trim().slice(0, 2000) || "[Khách gửi ảnh, nhãn dán hoặc tin không có chữ]";
  await env.DB.prepare("INSERT INTO customers(psid,name,last_in) VALUES(?,?,?) ON CONFLICT(psid) DO UPDATE SET name=excluded.name,last_in=excluded.last_in,nudges=0")
    .bind(psid, String(body.name ?? "").slice(0, 80), now).run();
  const id = await save(env, psid, "user", text, now);

  // Khách hay gõ nhiều tin liền nhau: chờ một nhịp, chỉ tin cuối cùng trả lời cho cả cụm.
  await sleep(Number(env.DEBOUNCE_MS));
  const last = await env.DB.prepare("SELECT MAX(id) AS id FROM messages WHERE psid=? AND role='user'").bind(psid).first("id");
  if (last !== id) return json(reply());

  if (!(await withinLimits(env, psid, now))) {
    await handoff(env, psid, "Vượt giới hạn lượt hoặc tiền AI trong ngày, cần người trả lời.", now);
    return json(reply(format({ text: FALLBACK })));
  }

  let late = false;
  const work = (async () => {
    let out;
    try {
      const answer = await askClaude(env, psid, now);
      out = format(answer);
      await save(env, psid, "assistant", [answer.text, answer.fixed].filter(Boolean).join("\n"), Date.now());
    } catch (e) {
      console.error("chat", e?.status ?? "", e?.message);
      await handoff(env, psid, "Trợ lý không trả lời được, cần người xem hộp thư.", now);
      out = format({ text: FALLBACK });
    }
    if (late) await env.DB.prepare("INSERT INTO pending(psid,body,ts) VALUES(?,?,?)").bind(psid, JSON.stringify(out), Date.now()).run();
    return out;
  })();
  exec.waitUntil(work);
  const out = await Promise.race([work, sleep(Number(env.DEADLINE_MS)).then(() => null)]);
  if (!out) { late = true; return json(reply(format({ text: WAIT }))); }
  return json(reply([...(await takePending(env, psid, now)), ...out].slice(0, 10)));
}

/** Botcake gọi sau khi khách im một lúc. Facebook chỉ cho nhắn trong 24 giờ kể từ tin cuối của khách. */
async function follow(env, body, now) {
  const psid = String(body.psid ?? "").slice(0, 64);
  const c = await env.DB.prepare("SELECT * FROM customers WHERE psid=?").bind(psid).first();
  if (!c) return json(reply());
  const silent = now - c.last_in;
  if (silent > 23 * HOUR) return json(reply());
  const waiting = await takePending(env, psid, now);
  if (waiting.length) return json(reply(waiting.slice(0, 10)));

  const out = await careMessage(env, c, now);
  if (!out) return json(reply());
  await save(env, psid, "assistant", out.text, Date.now());
  return json(reply(format(out)));
}

/** Soạn tin chăm khách c (một dòng của bảng customers). Trả null khi chưa đến lúc hoặc không nên nhắn. */
async function careMessage(env, c, now, source) {
  const { psid } = c, silent = now - c.last_in;
  const t = vnTime(now), minutes = t.getUTCHours() * 60 + t.getUTCMinutes();
  const quiet = minutes < 7 * 60 + 30 || minutes >= 21 * 60 + 30;
  if (c.optout || quiet || silent < 2.5 * HOUR || c.nudges >= 2 || now - c.last_nudge < 8 * HOUR) return null;
  // Giữ lượt trước khi gọi AI, để hai lần gọi cùng lúc không nhắn trùng.
  const claim = await env.DB.prepare("UPDATE customers SET nudges=nudges+1,last_nudge=? WHERE psid=? AND last_nudge=?").bind(now, psid, c.last_nudge).run();
  if (!claim.meta.changes || !(await withinLimits(env, psid, now))) return null;

  const bought = await env.DB.prepare("SELECT 1 FROM orders WHERE psid=? AND status='ok' LIMIT 1").bind(psid).first();
  const instruction = `Khách đã im ${Math.round(silent / HOUR)} giờ. Soạn đúng một tin chăm khách ngắn, tối đa 2 câu, dựa trên cuộc trò chuyện. `
    + (bought
      ? "Khách đã mua: cảm ơn và gợi ý một mẫu khác hợp với bé, khác mẫu đã mua."
      : "Khách chưa mua: gỡ đúng điều khách đang phân vân, hoặc hỏi một câu dễ trả lời để đi tiếp.")
    + ` Không thúc ép, không tạo khan hiếm giả, không lặp lại tin trước, không gọi chot_don. Nếu khách đã từ chối, đang bực, hoặc đang chờ người của shop liên hệ thì chỉ trả lời ${SKIP}.`;
  try {
    const out = await askClaude(env, psid, now, instruction, source);
    const fresh = await env.DB.prepare("SELECT last_in,optout FROM customers WHERE psid=?").bind(psid).first();
    return out.text.includes(SKIP) || fresh.last_in !== c.last_in || fresh.optout ? null : out;
  } catch (e) {
    console.error("follow", e?.status ?? "", e?.message);
    return null;
  }
}

async function report(env, now) {
  const since = now - DAY;
  const q = (sql) => env.DB.prepare(sql).bind(since).all().then((r) => r.results);
  const [orders, handoffs, customers, usd] = await Promise.all([
    q("SELECT code,cart,total,status,ts FROM orders WHERE ts>=? ORDER BY ts DESC"),
    q("SELECT h.psid,c.name,h.reason,h.ts FROM handoffs h LEFT JOIN customers c ON c.psid=h.psid WHERE h.ts>=? ORDER BY h.ts DESC"),
    q("SELECT COUNT(*) AS n FROM customers WHERE last_in>=?"),
    env.DB.prepare("SELECT usd FROM spend WHERE day=?").bind(vnDay(now)).first("usd"),
  ]);
  return json({ pancake: pancakeMode(env), khach_nhan_tin: customers[0].n, tien_ai_hom_nay_usd: usd ?? 0, don: orders, can_nguoi_xu_ly: handoffs });
}

/** Botcake chép nguyên lời khách vào khuôn JSON, nên dấu ngoặc kép hay xuống dòng có thể làm hỏng JSON. Trường text luôn để cuối. */
function parseBody(raw) {
  try { return JSON.parse(raw); } catch { /* đọc theo khuôn bên dưới */ }
  const m = raw.match(/^\s*\{\s*"psid"\s*:\s*"(\d+)"\s*,\s*"name"\s*:\s*"([\s\S]*?)"\s*,\s*"text"\s*:\s*"([\s\S]*)"\s*\}\s*$/);
  return m && { psid: m[1], name: m[2], text: m[3] };
}

/** Máy tính tiền cho AI của Botcake, không cần khoá vì chỉ đọc bảng giá bán. Ví dụ san_pham: "ADVT 01 S3 x2; BDPR 20 2 x1". */
async function priceCheck(req) {
  let text = new URL(req.url).searchParams.get("san_pham");
  if (!text && req.method === "POST") text = (await req.json().catch(() => null))?.san_pham;
  try {
    const items = String(text ?? "").slice(0, 1000).split(/[;,\n]+/).filter((x) => x.trim()).map((line) => {
      const m = line.trim().match(/^([a-z]{4})\s*[dt]?(\d{2})[\s-]+(?:size\s*)?(s?\d{1,2})(?:\s*x\s*(\d{1,3}))?$/i);
      if (!m) throw new Error(`Không đọc được "${line.trim()}". Viết theo mẫu: ADVT 01 S3 x2; BDPR 20 2 x1`);
      return { ma: `${m[1]} ${m[2]}`, size: m[3], so_luong: Number(m[4] ?? 1) };
    });
    const q = quote(items);
    return json({ ok: true, so_bo: q.sets, tien_hang: q.goods, giam_moi_bo: offPerSet(q.sets), tong_giam: q.off, phi_ship: q.ship, tong_khach_tra: q.total, noi_dung: describe(q) });
  } catch (e) {
    return json({ ok: false, loi: e.message.replace("Dùng chuyen_shop.", "Chuyển nhân viên.").replace(/dùng chuyen_shop/i, "chuyển nhân viên") });
  }
}

export default {
  async fetch(req, env, exec) {
    const { pathname } = new URL(req.url);
    if (pathname === "/") return json({ ok: true, app: "cabynas-kids-agent" });
    if (pathname === "/tinh-tien") return priceCheck(req);
    if (!(await authorized(req, env))) return json({ error: "không có quyền" }, 401);
    await prepareDb(env);
    const now = Date.now();
    if (req.method === "GET" && pathname === "/report") return report(env, now);
    if (req.method !== "POST") return json({ error: "không có" }, 404);
    const body = parseBody(await req.text());
    if (!body || typeof body !== "object") return json({ error: "sai dữ liệu" }, 400);
    if (pathname === "/chat") return chat(env, exec, body, now);
    if (pathname === "/follow") return follow(env, body, now);
    return json({ error: "không có" }, 404);
  },
  async scheduled(event, env) {
    // Lịch mỗi phút dành cho Pancake; lịch còn lại dọn dữ liệu cũ mỗi đêm.
    if (event.cron === "* * * * *") {
      if (pancakeMode(env) === "off") return;
      await prepareDb(env);
      await pollPancake(env, Date.now(), { askClaude, careMessage, withinLimits, format });
      return;
    }
    await prepareDb(env);
    const old = Date.now() - 90 * DAY;
    await env.DB.batch([
      env.DB.prepare("DELETE FROM messages WHERE ts<?").bind(old),
      env.DB.prepare("DELETE FROM pending WHERE ts<?").bind(Date.now() - DAY),
      env.DB.prepare("DELETE FROM handoffs WHERE ts<?").bind(old),
      env.DB.prepare("DELETE FROM customers WHERE last_in<? AND psid NOT IN (SELECT psid FROM orders)").bind(old),
      env.DB.prepare("DELETE FROM sent WHERE ts<?").bind(old),
      env.DB.prepare("DELETE FROM usage WHERE day<?").bind(vnDay(old)),
    ]);
  },
};

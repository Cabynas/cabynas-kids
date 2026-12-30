// Nối agent vào Pancake: mỗi phút xem hội thoại mới, trả lời qua API chính thức của Pancake và lên đơn vào Pancake POS.
// Tài liệu: https://developer.pancake.biz và https://docs.pancake.biz/pos/api/en
import { handoff } from "./tools.js";

const MIN = 6e4, HOUR = 60 * MIN;
const API = "https://pages.fm/api/public_api";
// Gói miễn phí của Cloudflare giới hạn số lần gọi ra ngoài và số câu lệnh kho dữ liệu mỗi lượt chạy.
const MAX_CHATS_PER_RUN = 2, MAX_LOOKS_PER_RUN = 6;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s ?? "").normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
/** Pancake trả giờ UTC nhưng không ghi múi giờ. */
const utc = (s) => (s ? Date.parse(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`) : 0) || 0;

/** "tag": chỉ trả lời hội thoại có thẻ AI. "all": trả lời mọi hội thoại. Giá trị khác, hoặc thiếu khoá, đều là tắt. */
export function pancakeMode(env) {
  const mode = norm(env.PANCAKE_MODE);
  return env.PANCAKE_TOKEN && env.PANCAKE_PAGE_ID && ["tag", "all"].includes(mode) ? mode : "off";
}

async function call(env, version, path, { query = {}, json, form } = {}) {
  const url = new URL(`${env.PANCAKE_API || API}/${version}/pages/${env.PANCAKE_PAGE_ID}/${path}`);
  for (const [k, v] of Object.entries({ ...query, page_access_token: env.PANCAKE_TOKEN })) url.searchParams.set(k, v);
  const r = await fetch(url, {
    method: json || form ? "POST" : "GET", signal: AbortSignal.timeout(20000),
    ...(json && { headers: { "content-type": "application/json" }, body: JSON.stringify(json) }),
    ...(form && { body: form }),
  });
  const data = await r.json().catch(() => null);
  // Không đưa địa chỉ vào lỗi vì trong đó có khoá.
  if (!r.ok || !data || data.success === false) throw new Error(`Pancake ${path.split("/").pop()}: ${r.status} ${data?.message_code ?? data?.message ?? ""}`);
  return data;
}

const messagesOf = async (env, conv) =>
  ((await call(env, "v1", `conversations/${encodeURIComponent(conv)}/messages`)).messages ?? [])
    .filter((m) => !m.is_removed)
    .map((m) => ({
      id: String(m.id), ts: utc(m.inserted_at), auto: m.is_automated === true, shop: String(m.from?.id) === String(env.PANCAKE_PAGE_ID),
      text: String(m.original_message || m.message || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").trim(),
    }))
    .sort((a, b) => a.ts - b.ts);

const hasTag = (conv, name) => (conv.tags ?? []).some((t) => t && norm(t.text) === norm(name));
const taggedAt = (conv, name) => Math.max(0, ...(conv.tag_histories ?? [])
  .filter((h) => h?.payload?.action === "add" && norm(h.payload.tag?.text) === norm(name)).map((h) => utc(h.inserted_at)));

/** Tin phía shop mà không phải do agent gửi thì là người của shop. */
async function lastHuman(env, conv, messages) {
  const { results } = await env.DB.prepare("SELECT mid,text FROM sent WHERE conv=?").bind(conv).all();
  const ids = new Set(results.map((r) => r.mid)), texts = new Set(results.map((r) => norm(r.text)).filter(Boolean));
  return Math.max(0, ...messages.filter((m) => m.shop && !m.auto && !ids.has(m.id) && !texts.has(norm(m.text))).map((m) => m.ts));
}

/** Người của shop vừa nhắn thì agent im, trừ khi thẻ AI được gắn sau tin đó, tức là giao lại cho agent. */
const humanHolds = (env, conv, humanTs, now) =>
  humanTs > 0 && now - humanTs < Number(env.PANCAKE_HUMAN_HOURS || 24) * HOUR && taggedAt(conv, env.PANCAKE_TAG_AI) <= humanTs;

async function callHuman(env, conv, psid, reason, now) {
  if (reason) await handoff(env, psid, reason, now);
  try {
    const { tags = [] } = await call(env, "v1", "tags");
    const tag = tags.find((t) => norm(t.text) === norm(env.PANCAKE_TAG_HUMAN));
    if (tag) await call(env, "v1", `conversations/${encodeURIComponent(conv)}/tags`, { json: { action: "add", tag_id: String(tag.id) } });
  } catch (e) { console.error("tag", e.message); }
}

async function send(env, conv, parts) {
  const path = `conversations/${encodeURIComponent(conv)}/messages`;
  for (const [i, part] of parts.entries()) {
    if (i) await sleep(Number(env.PANCAKE_GAP_MS || 1500));
    const text = part.type === "text" ? part.text : "";
    let json = { action: "reply_inbox", message: text };
    if (part.type === "image") {
      try {
        const img = await fetch(part.url, { signal: AbortSignal.timeout(15000) });
        if (!img.ok) throw new Error(`ảnh ${img.status}`);
        const form = new FormData();
        form.append("file", await img.blob(), part.url.split("/").pop());
        json = { action: "reply_inbox", content_ids: [(await call(env, "v1", "upload_contents", { form })).id] };
      } catch (e) { console.error("anh", e.message); continue; } // thiếu một ảnh thì vẫn gửi phần còn lại
    }
    const { id } = await call(env, "v1", path, { json });
    await env.DB.prepare("INSERT INTO sent(conv,mid,text,ts) VALUES(?,?,?,?)").bind(conv, String(id ?? ""), text, Date.now()).run();
  }
}

/** Dấu của lần xem gần nhất: chưa có tin mới và chưa gắn lại thẻ AI thì lượt sau bỏ qua. */
const stamp = (env, conv) => `${conv.updated_at ?? ""}|${taggedAt(conv, env.PANCAKE_TAG_AI)}`;
const markSeen = (env, conv) => env.DB.prepare("INSERT INTO pancake(conv,psid,mid,seen) VALUES(?,'','',?) ON CONFLICT(conv) DO UPDATE SET seen=excluded.seen")
  .bind(String(conv.id), stamp(env, conv)).run();

/** Giữ hội thoại để hai lượt chạy không cùng trả lời một tin. Lượt chạy chết giữa chừng thì sau 5 phút tự nhả. */
async function claim(env, conv, psid, mid, now) {
  const r = await env.DB.prepare(`INSERT INTO pancake(conv,psid,mid,busy) VALUES(?,?,?,?)
    ON CONFLICT(conv) DO UPDATE SET psid=excluded.psid,mid=excluded.mid,busy=excluded.busy WHERE mid<>excluded.mid AND busy<?`)
    .bind(conv, psid, mid, now, now - 5 * MIN).run();
  return r.meta.changes > 0;
}
const release = (env, conv) => env.DB.prepare("UPDATE pancake SET busy=0 WHERE conv=?").bind(conv).run();

const label = (m) => m.text || (m.shop ? "[Shop gửi ảnh]" : "[Khách gửi ảnh, nhãn dán hoặc tin không có chữ]");
const historyOf = (messages) => messages.map((m) => ({ role: m.shop ? "assistant" : "user", text: label(m).slice(0, 2000) }));

const allowed = (env, conv, mode) =>
  conv.type === "INBOX" && !hasTag(conv, env.PANCAKE_TAG_HUMAN) && (mode === "all" || hasTag(conv, env.PANCAKE_TAG_AI));

/** Trả "cho" khi cần xem lại ở lượt sau, "bo_qua" khi không phải việc của agent, "xong" khi đã xử lý. */
async function answer(env, conv, prevMid, now, deps) {
  const messages = await messagesOf(env, conv.id);
  const end = messages.at(-1), last = messages.findLast((m) => !m.shop);
  if (!last || last.id === prevMid || now - last.ts > 23 * HOUR) return "bo_qua"; // quá 23 giờ thì Facebook không cho nhắn nữa
  if (now - last.ts < Number(env.PANCAKE_WAIT_MS || 15000)) return "cho"; // khách hay gõ nhiều tin liền nhau: chờ khách ngừng gõ
  const humanTs = await lastHuman(env, conv.id, messages);
  if (humanHolds(env, conv, humanTs, now)) return "bo_qua";
  // Shop đã nhắn sau khách: chỉ còn việc khi khách chen tin vào đúng lúc agent đang gửi câu trước.
  if (end.shop && (!prevMid || humanTs >= last.ts)) return "bo_qua";
  const psid = String((String(conv.from?.id) !== String(env.PANCAKE_PAGE_ID) && conv.from?.id) || conv.customers?.[0]?.fb_id || conv.id);
  if (!(await claim(env, conv.id, psid, last.id, now))) return "cho";
  try {
    const name = String(conv.from?.name ?? "").slice(0, 80);
    await env.DB.prepare("INSERT INTO customers(psid,name,last_in) VALUES(?,?,?) ON CONFLICT(psid) DO UPDATE SET name=excluded.name,last_in=excluded.last_in,nudges=0")
      .bind(psid, name, last.ts).run();
    if (!(await deps.withinLimits(env, psid, now))) {
      await callHuman(env, conv.id, psid, "Vượt giới hạn lượt hoặc tiền AI trong ngày, cần người trả lời.", now);
      return "xong";
    }
    const out = await deps.askClaude(env, psid, now, undefined, { conv: conv.id, history: historyOf([...messages.filter((m) => m !== last), last]) });
    // Trong lúc AI soạn, khách có thể nhắn thêm hoặc người của shop đã trả lời: bỏ câu vừa soạn.
    const fresh = (await messagesOf(env, conv.id)).at(-1);
    if (fresh?.id !== end.id) {
      if (out.handoff) await callHuman(env, conv.id, psid, "", now);
      return "xong";
    }
    await send(env, conv.id, deps.format(out));
    if (out.handoff) await callHuman(env, conv.id, psid, "", now);
  } catch (e) {
    console.error("pancake", e?.status ?? "", e?.message);
    await callHuman(env, conv.id, psid, "Trợ lý không trả lời được, cần người xem hội thoại.", now);
  } finally {
    await release(env, conv.id);
  }
  return "xong";
}

/** Nhắn khách im lặng, chỉ với hội thoại agent đang phụ trách. */
async function care(env, conversations, mode, now, deps) {
  const { results } = await env.DB.prepare(`SELECT p.conv,c.* FROM pancake p JOIN customers c ON c.psid=p.psid
    WHERE p.busy=0 AND c.optout=0 AND c.nudges<2 AND c.last_in BETWEEN ? AND ? AND c.last_nudge<? ORDER BY c.last_in LIMIT 20`)
    .bind(now - 23 * HOUR, now - 2.5 * HOUR, now - 8 * HOUR).all();
  for (const c of results) {
    const conv = conversations.find((x) => String(x.id) === c.conv);
    if (!conv || !allowed(env, conv, mode)) continue;
    const messages = await messagesOf(env, c.conv);
    const last = messages.at(-1);
    if (!last?.shop || humanHolds(env, conv, await lastHuman(env, c.conv, messages), now)) continue;
    const out = await deps.careMessage(env, c, now, { conv: c.conv, history: historyOf(messages) });
    if (out && (await messagesOf(env, c.conv)).at(-1)?.id === last.id) await send(env, c.conv, deps.format(out));
    return;
  }
}

export async function pollPancake(env, now, deps) {
  const mode = pancakeMode(env);
  if (mode === "off") return { mode };
  const { conversations = [] } = await call(env, "v2", "conversations", { query: { order_by: "updated_at", fields: "id,type,from,tags,tag_histories,updated_at,customers" } });
  const open = conversations.filter((c) => allowed(env, c, mode) && now - utc(c.updated_at) < 23 * HOUR);
  const { results } = await env.DB.prepare("SELECT conv,seen,mid FROM pancake WHERE conv IN (SELECT value FROM json_each(?))")
    .bind(JSON.stringify(open.map((c) => String(c.id)))).all();
  const seen = new Map(results.map((r) => [r.conv, r]));
  let done = 0, looked = 0;
  for (const conv of open) {
    if (done >= MAX_CHATS_PER_RUN || looked >= MAX_LOOKS_PER_RUN) break;
    if (seen.get(String(conv.id))?.seen === stamp(env, conv)) continue; // đã xem, không có gì mới
    looked++;
    try {
      const result = await answer(env, conv, seen.get(String(conv.id))?.mid, now, deps);
      if (result === "xong") done++;
      if (result !== "cho") await markSeen(env, conv);
    } catch (e) { console.error("pancake", e?.message); }
  }
  if (!done) await care(env, conversations, mode, now, deps);
  return { mode, done };
}

// ---- Lên đơn vào Pancake POS ----

export const posReady = (env) => Boolean(env.POS_API_KEY && env.POS_SHOP_ID);

async function pos(env, path, { query = {}, json, method = json ? "POST" : "GET" } = {}) {
  const url = new URL(`${env.POS_API || "https://pos.pages.fm/api/v1"}/shops/${env.POS_SHOP_ID}/${path}`);
  for (const [k, v] of Object.entries({ ...query, api_key: env.POS_API_KEY })) url.searchParams.set(k, v);
  const r = await fetch(url, {
    method, signal: AbortSignal.timeout(15000),
    ...(json && { headers: { "content-type": "application/json" }, body: JSON.stringify(json) }),
  });
  return { status: r.status, data: await r.json().catch(() => null) };
}

const key = (s) => String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const sizeNo = (s) => key(s).replace(/^(SIZE|S)(?=\d)/, ""); // POS có thể ghi "S3", "Size 3" hoặc "3"

/** Tìm biến thể trên POS theo mã mẫu và size. Trả null khi POS chưa có. */
async function findVariation(env, code, size) {
  const { data } = await pos(env, "products/variations", { query: { search: code, page_size: 100 } });
  return (data?.data ?? []).find((v) => !v.is_hidden && !v.is_locked && (
    [key(code) + sizeNo(size), `${key(code)}S${sizeNo(size)}`].includes(key(v.display_id))
    || (key(v.product?.display_id) === key(code) && (v.fields ?? []).some((f) => sizeNo(f.value) === sizeNo(size))))) ?? null;
}

/** Kiểm tra trước khi giữ chỗ đơn: thiếu mẫu trên POS thì báo ngay, chưa ghi gì. */
export async function posLines(env, cart) {
  const lines = [];
  for (const i of cart) {
    const v = await findVariation(env, i.code, i.size);
    if (!v) throw new Error(`${i.code} size ${i.size} chưa có trên POS nên chưa lên đơn được. Dùng chuyen_shop kèm đủ mẫu, size, số lượng, tên, số điện thoại và địa chỉ.`);
    lines.push({ variation_id: v.id, product_id: v.product_id, quantity: i.qty, variation_info: { name: i.name, retail_price: i.price } });
  }
  return lines;
}

/** Pancake có thể tự tạo đơn trống ngay khi khách nhắn số điện thoại. Trả { draft } là đơn trống để điền tiếp, { taken } là đơn người của shop đã lên. */
async function openOrder(env, conv, phone, mine) {
  const { status, data } = await pos(env, "orders", { query: { search: phone, "filter_status[]": 0, page_size: 30 } });
  if (status !== 200 || !Array.isArray(data?.data)) throw new Error(`POS ${status}`);
  const open = data.data.filter((o) => o.status === 0 && String(o.conversation_id) === conv && !mine.includes(`POS ${o.id}`));
  return { taken: open.find((o) => o.items?.length)?.id, draft: open.find((o) => !o.items?.length)?.id };
}

/** Trả { ok: true, id } khi chắc chắn đã ghi, { ok: false, error } khi chắc chắn chưa ghi, null khi không rõ. */
export async function posOrder(env, { conv, name, phone, address, note, lines, quote, mine }) {
  let found;
  try { found = await openOrder(env, conv, phone, mine); } catch { return { ok: false, error: "Chưa xem được đơn trên POS" }; }
  if (found.taken) return { ok: false, error: `Shop đã lên đơn POS ${found.taken} cho khách này. Không lên thêm, dùng chuyen_shop` };
  let warehouse = env.POS_WAREHOUSE_ID;
  if (!warehouse) {
    const { data } = await pos(env, "warehouses").catch(() => ({}));
    warehouse = (data?.data ?? []).find((w) => w.allow_create_order !== false)?.id;
    if (!warehouse) return { ok: false, error: "Chưa lấy được kho trên POS" };
  }
  try {
    const { status, data } = await pos(env, found.draft ? `orders/${found.draft}` : "orders", { method: found.draft ? "PUT" : "POST", json: {
      shop_id: Number(env.POS_SHOP_ID), status: 0, page_id: String(env.PANCAKE_PAGE_ID), conversation_id: conv,
      bill_full_name: name, bill_phone_number: phone, note, warehouse_id: warehouse, items: lines,
      // Để trống tỉnh, POS tự tách tỉnh, huyện, xã từ địa chỉ khách gõ.
      shipping_address: { full_name: name, phone_number: phone, address, full_address: address },
      received_at_shop: false, is_free_shipping: !quote.ship, shipping_fee: quote.ship, total_discount: quote.off,
    } });
    const order = data?.data ?? data;
    if (status < 300 && data?.success !== false && order?.id) return { ok: true, id: `POS ${order.id}` };
    if ((status >= 400 && status < 500) || data?.success === false) return { ok: false, error: data?.message ?? `POS ${status}` };
  } catch { /* hết giờ: không rõ đơn đã ghi chưa */ }
  return null;
}

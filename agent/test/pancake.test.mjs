// Chạy thử đường Pancake với Pancake giả, POS giả và Claude giả: không gửi tin thật, không ghi đơn thật.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

const PAGE = "1495936620276290", MIN = 6e4, HOUR = 60 * MIN;
let ai, pancake, pos, mf, off, n = 50000, mid = 0;
let calls, script, onAi, convs, threads, sent, tagged, posOrders, posOpen, posMode, hits;

const listen = (handler) => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const b = []; req.on("data", (d) => b.push(d)); req.on("end", async () => {
      const out = await handler(req, new URL(req.url, "http://x"), Buffer.concat(b).toString());
      const { status = 200, body = out } = out?.status ? out : {};
      res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body));
    });
  }).listen(0, "127.0.0.1", () => ok(s));
});
const url = (s) => `http://127.0.0.1:${s.address().port}`;
const say = (text) => [{ type: "text", text }];
const use = (name, input) => [{ type: "tool_use", id: `toolu_p${++mid}`, name, input }];
const iso = (ts) => new Date(ts).toISOString().replace("Z", ""); // Pancake không ghi múi giờ

const push = (conv, side, text, ago = MIN, over = {}) => {
  const m = { id: `m_${++mid}`, original_message: text, inserted_at: iso(Date.now() - ago), from: { id: side === "shop" ? PAGE : conv.from.id }, ...over };
  threads[conv.id].push(m);
  conv.updated_at = m.inserted_at; conv.last_sent_by = m.from;
  return m;
};
const open = ({ tags = ["AI"], type = "INBOX", taggedAgo = 5 * MIN } = {}) => {
  const psid = `${++n}`, conv = { id: `${PAGE}_${psid}`, type, from: { id: psid, name: "Mẹ Na" }, customers: [{ fb_id: psid }],
    tags: tags.map((text, id) => ({ id, text })),
    tag_histories: tags.map((text) => ({ inserted_at: iso(Date.now() - taggedAgo), payload: { action: "add", tag: { text } } })) };
  convs.unshift(conv); threads[conv.id] = [];
  return conv;
};

before(async () => {
  ai = await listen(async (_q, _u, b) => {
    const body = JSON.parse(b); calls.push(body); await onAi?.();
    const step = script.shift() ?? say("Dạ vâng ạ.");
    if (step === "loi") return { status: 400, body: { type: "error", error: { type: "invalid_request_error", message: "x" } } };
    return { id: "msg_1", type: "message", role: "assistant", model: body.model, content: step,
      stop_reason: step[0].type === "tool_use" ? "tool_use" : "end_turn", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } };
  });
  pancake = await listen((req, u, b) => {
    hits++;
    assert.equal(u.searchParams.get("page_access_token"), "token-gia");
    const path = u.pathname.replace(`/pages/${PAGE}`, "");
    if (path === "/v2/conversations") return { conversations: convs };
    if (path === "/v1/tags") return { tags: [{ id: 7, text: "Cần người" }] };
    if (path === "/v1/upload_contents") { assert.match(req.headers["content-type"], /multipart/); return { success: true, id: "anh-1" }; }
    const [, id, what] = path.match(/^\/v1\/conversations\/([^/]+)\/(messages|tags)$/);
    const conv = convs.find((c) => c.id === id);
    if (what === "tags") { tagged.push({ id, ...JSON.parse(b) }); conv.tags.push({ id: 7, text: "Cần người" }); return { success: true }; }
    if (req.method === "GET") return { success: true, messages: [...threads[id]].reverse() };
    const body = JSON.parse(b); sent.push({ id, ...body });
    return { success: true, id: push(conv, "shop", body.message ?? "", 0).id };
  });
  pos = await listen((req, u, b) => {
    if (u.pathname.startsWith("/assets/")) return { anh: 1 };
    assert.equal(u.searchParams.get("api_key"), "khoa-pos");
    if (u.pathname.endsWith("/products/variations")) return { success: true, data: [
      { id: "v-s4", product_id: "p1", display_id: "x", retail_price: 0, product: { display_id: "ADVT01" }, fields: [{ name: "Size", value: "S4" }] },
      { id: "v-s3", product_id: "p1", display_id: "y", retail_price: 0, product: { display_id: "ADVT01" }, fields: [{ name: "Size", value: "S3" }] }] };
    if (u.pathname.endsWith("/warehouses")) return { data: [{ id: "kho-1", allow_create_order: true }] };
    if (req.method === "GET") { assert.equal(u.searchParams.get("search"), "0912345678"); return { success: true, data: posOpen }; }
    posOrders.push({ ...JSON.parse(b), via: `${req.method} ${u.pathname.split("/").slice(3).join("/")}` });
    return posMode === "loi" ? { status: 500, body: {} } : { success: true, data: { id: 88 } };
  });
  const make = (over) => new Miniflare(convertV4MiniflareOptions({
    modules: true, scriptPath: new URL("../dist/index.js", import.meta.url).pathname,
    compatibilityDate: "2026-12-01", compatibilityFlags: ["nodejs_compat"], d1Databases: ["DB"],
    bindings: { AGENT_KEY: "k", ANTHROPIC_API_KEY: "gia", ANTHROPIC_BASE_URL: url(ai), ORDER_URL: "http://127.0.0.1:9", SITE: url(pos),
      DEADLINE_MS: "1200", DEBOUNCE_MS: "10", MAX_PER_CUSTOMER_DAY: "40", MAX_PER_DAY: "800", MAX_USD_DAY: "3",
      PANCAKE_API: url(pancake), PANCAKE_TOKEN: "token-gia", PANCAKE_PAGE_ID: PAGE, PANCAKE_MODE: "tag", PANCAKE_TAG_AI: "AI",
      PANCAKE_TAG_HUMAN: "Cần người", PANCAKE_HUMAN_HOURS: "24", PANCAKE_GAP_MS: "1", POS_API: url(pos), POS_API_KEY: "khoa-pos", POS_SHOP_ID: "4", CHUYEN_KHOAN: "Ngân hàng Thử\nSố tài khoản: 0000 1111 2222 33\nChủ tài khoản: NGUOI THU", QR_URL: `${url(pos)}/assets/qr.jpg`, ...over },
  }));
  mf = make({}); off = make({ PANCAKE_MODE: "off" });
});
after(async () => { await mf?.dispose(); await off?.dispose(); for (const s of [ai, pancake, pos]) s?.close(); });
beforeEach(() => { calls = []; script = []; onAi = null; convs = []; threads = {}; sent = []; tagged = []; posOrders = []; posOpen = []; posMode = "ok"; hits = 0; });

const tick = async (m = mf) => { await (await m.getWorker()).scheduled({ cron: "* * * * *" }); };
const texts = () => sent.map((s) => s.message);

test("đang tắt thì không gọi Pancake", async () => {
  push(open(), "khach", "chào shop");
  await tick(off);
  assert.equal(hits, 0); assert.equal(calls.length, 0);
});

test("hội thoại có thẻ AI: trả lời một lần, đọc đúng lịch sử, không lặp lại", async () => {
  const c = open(); push(c, "khach", "chào shop", 2 * MIN); push(c, "khach", "bé 15kg mặc size nào");
  script = [say("Dạ bé mặc S3 ạ.\n\nMẹ thích màu nào ạ?")];
  await tick(); await tick();
  assert.deepEqual(texts(), ["Dạ bé mặc S3 ạ.", "Mẹ thích màu nào ạ?"]);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].messages.slice(0, 2).map((m) => m.content), ["chào shop", "bé 15kg mặc size nào"]);
  for (const m of threads[c.id]) m.inserted_at = iso(Date.now() - MIN);
  push(c, "khach", "màu hồng", 20000); script = [say("Dạ có mẫu Nguyệt Cầm ạ.")];
  await tick();
  assert.equal(texts().at(-1), "Dạ có mẫu Nguyệt Cầm ạ.", "tin của chính agent không bị tính là người của shop");
});

test("khách chen tin vào lúc agent đang gửi thì lượt sau vẫn được trả lời", async () => {
  const c = open(); push(c, "khach", "chào shop"); script = [say("Dạ shop chào mẹ ạ.")];
  await tick();
  push(c, "khach", "có size S5 không", 30000); // giờ gửi sớm hơn câu trả lời của agent
  script = [say("Dạ có S5 ạ.")];
  await tick(); await tick(); await tick();
  assert.deepEqual(texts(), ["Dạ shop chào mẹ ạ.", "Dạ có S5 ạ."]);
  assert.equal(calls.at(-1).messages.at(-2).content, "có size S5 không");
});

test("agent gửi ảnh mẫu qua Pancake", async () => {
  push(open(), "khach", "xem Vân Tường"); script = [use("gui_anh", { ma: "ADVT 01", bang_size: false }), say("Dạ ảnh đây ạ.")];
  await tick();
  assert.deepEqual(sent.map((s) => s.content_ids?.[0] ?? s.message), ["Dạ ảnh đây ạ.", "anh-1", "anh-1"]);
});

test("không có thẻ AI, có thẻ Cần người, hoặc là bình luận thì không đụng tới", async () => {
  for (const o of [{ tags: [] }, { tags: ["AI", "Cần người"] }, { type: "COMMENT" }]) push(open(o), "khach", "giá bao nhiêu");
  await tick();
  assert.equal(calls.length + sent.length, 0);
});

test("khách vừa gõ thì chờ khách gõ xong", async () => {
  push(open(), "khach", "chào", 1000);
  await tick();
  assert.equal(calls.length, 0);
});

test("Anh đang chat thì agent im; gắn lại thẻ AI thì agent nhận tiếp", async () => {
  const c = open({ taggedAgo: 3 * HOUR });
  push(c, "khach", "chào", 2 * HOUR); push(c, "shop", "Anh đây em", HOUR); push(c, "khach", "còn mẫu đỏ không");
  await tick(); await tick();
  assert.equal(calls.length + sent.length, 0);
  c.tag_histories.push({ inserted_at: iso(Date.now() - 1000), payload: { action: "add", tag: { text: "AI" } } });
  await tick();
  assert.equal(sent.length, 1);
});

test("Anh trả lời trong lúc AI đang soạn thì bỏ câu của AI", async () => {
  const c = open(); push(c, "khach", "còn không shop");
  onAi = () => push(c, "shop", "Còn em nhé", 0);
  await tick();
  assert.equal(calls.length, 1); assert.equal(sent.length, 0);
});

const order = { ten: "Nguyễn Lan", sdt: "0912345678", dia_chi: "12 Lê Lợi, Vinh, Nghệ An", san_pham: [{ ma: "ADVT 01", size: "S3", so_luong: 2 }], thanh_toan: "khi_nhan", ghi_chu: "" };
const INFO = "Nguyễn Lan 0912 345 678, 12 Lê Lợi, Vinh, Nghệ An. Đúng rồi";

test("chốt đơn vào POS đúng biến thể, gắn với hội thoại", async () => {
  const c = open(); push(c, "khach", INFO);
  script = [use("chot_don", order), say("Dạ shop đã lên đơn POS 88 ạ.")];
  await tick();
  assert.equal(posOrders.length, 1);
  const [o] = posOrders;
  assert.deepEqual(o.items.map((i) => [i.variation_id, i.quantity]), [["v-s3", 2]]);
  assert.equal(o.conversation_id, c.id); assert.equal(o.page_id, PAGE); assert.equal(o.warehouse_id, "kho-1"); assert.equal(o.status, 0);
  assert.equal(o.bill_phone_number, "0912345678"); assert.match(o.note, /Giảm 60\.000đ, miễn ship/);
  assert.equal(o.items[0].variation_info.retail_price, 599000);
  assert.equal(o.total_discount, 60000); assert.equal(o.shipping_fee, 0); assert.equal(o.is_free_shipping, true);
  assert.match(calls.at(-1).messages.at(-1).content[0].content, /Đã ghi đơn POS 88/);
});

test("Pancake đã tự tạo đơn trống thì điền vào đơn đó, không tạo đơn thứ hai", async () => {
  const c = open(); push(c, "khach", INFO);
  posOpen = [{ id: 70, status: 0, conversation_id: "khac", items: [] }, { id: 88, status: 0, conversation_id: c.id, items: [] }];
  script = [use("chot_don", order), say("Dạ xong ạ.")];
  await tick();
  assert.deepEqual(posOrders.map((o) => o.via), ["PUT orders/88"]);
  assert.equal(posOrders[0].items[0].variation_id, "v-s3");
  // Khách mua thêm: để người của shop gộp đơn, không lên đơn thứ hai.
  for (const m of threads[c.id]) m.inserted_at = iso(Date.now() - MIN);
  posOpen = [{ id: 88, status: 0, conversation_id: c.id, items: [{}] }];
  push(c, "khach", "lấy thêm S4 nhé", 20000);
  script = [use("chot_don", { ...order, san_pham: [{ ma: "ADVT 01", size: "S4", so_luong: 1 }] }), say("Dạ shop gộp đơn cho mẹ ạ.")];
  await tick();
  assert.equal(posOrders.length, 1);
  assert.match(JSON.stringify(calls.at(-1).messages.at(-1)), /gộp đơn/);
});

test("khách chuyển khoản: đơn 1 bộ cộng ship, gửi nguyên văn số tài khoản, số tiền và mã QR; báo đã chuyển thì gọi người", async () => {
  const c = open(); push(c, "khach", `${INFO}, chuyển khoản trước`);
  script = [use("chot_don", { ...order, thanh_toan: "chuyen_khoan", san_pham: [{ ma: "ADVT01", size: "3", so_luong: 1 }] }), use("gui_chuyen_khoan", {}), say("Dạ shop đã lên đơn POS 88 ạ.")];
  await tick();
  const [o] = posOrders;
  assert.equal(o.shipping_fee, 30000); assert.equal(o.is_free_shipping, false); assert.equal(o.total_discount, 0); assert.match(o.note, /^KHÁCH CHUYỂN KHOẢN TRƯỚC/);
  assert.deepEqual(sent.map((s) => s.content_ids?.[0] ?? s.message), ["Dạ shop đã lên đơn POS 88 ạ.",
    "Ngân hàng Thử\nSố tài khoản: 0000 1111 2222 33\nChủ tài khoản: NGUOI THU\nSố tiền: 629.000đ\nNội dung: POS 88", "anh-1"]);
  assert.doesNotMatch(JSON.stringify(calls[0].system), /0000 1111/);
  for (const m of threads[c.id]) m.inserted_at = iso(Date.now() - MIN);
  push(c, "khach", "chuyển rồi nha", 20000);
  script = [use("chuyen_shop", { ly_do: "Khách báo đã chuyển khoản, cần kiểm tra tiền về" }), say("Dạ shop kiểm tra và xác nhận với mẹ ạ.")];
  await tick();
  assert.equal(tagged.length, 1);
});

test("người của shop đã lên đơn thì agent không lên thêm", async () => {
  const c = open(); push(c, "khach", INFO);
  posOpen = [{ id: 71, status: 0, conversation_id: c.id, items: [{}] }];
  script = [use("chot_don", order), say("Dạ shop kiểm tra ạ.")];
  await tick();
  assert.equal(posOrders.length, 0);
  assert.match(JSON.stringify(calls.at(-1).messages.at(-1)), /POS 71/);
});

test("size chưa có trên POS thì không ghi đơn", async () => {
  push(open(), "khach", INFO);
  script = [use("chot_don", { ...order, san_pham: [{ ma: "ADVT 01", size: "S9", so_luong: 1 }] }), say("Dạ shop kiểm tra ạ.")];
  await tick();
  assert.equal(posOrders.length, 0);
  assert.equal(calls.at(-1).messages.at(-1).content[0].is_error, true);
});

test("POS lỗi thì không gửi lại, gắn thẻ Cần người", async () => {
  push(open(), "khach", INFO); posMode = "loi";
  script = [use("chot_don", order), use("chot_don", order), say("Dạ shop sẽ gọi xác nhận ạ.")];
  await tick();
  assert.equal(posOrders.length, 1); assert.equal(tagged.length, 1);
});

test("khách cần người: trả lời khách, gắn thẻ rồi ngừng", async () => {
  const c = open(); push(c, "khach", "cho gặp chủ shop");
  script = [use("chuyen_shop", { ly_do: "Khách muốn gặp chủ shop" }), say("Dạ shop sẽ liên hệ mẹ ngay ạ.")];
  await tick();
  assert.equal(sent.length, 1); assert.equal(tagged[0].tag_id, "7");
  push(c, "khach", "nhanh nhé", 20000); calls = [];
  await tick();
  assert.equal(calls.length, 0);
});

test("AI lỗi thì im lặng và gắn thẻ Cần người, không gửi câu máy móc", async () => {
  push(open(), "khach", "a"); script = ["loi"];
  await tick();
  assert.equal(sent.length, 0); assert.equal(tagged.length, 1);
});

test("chăm khách im lặng: chỉ hội thoại của agent, không nhắn dồn", async () => {
  const c = open({ taggedAgo: 6 * HOUR }); push(c, "khach", "để mẹ nghĩ", 5 * HOUR);
  await tick(); assert.equal(sent.length, 1);
  threads[c.id].at(-1).inserted_at = iso(Date.now() - 4 * HOUR);
  script = [say("Dạ mẹ còn phân vân size không ạ?")];
  await tick(); await tick();
  const v = new Date(Date.now() + 7 * HOUR), min = v.getUTCHours() * 60 + v.getUTCMinutes();
  assert.equal(sent.length, min >= 450 && min < 1290 ? 2 : 1);
});

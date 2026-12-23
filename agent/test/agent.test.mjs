// Chạy thử toàn bộ máy chủ với Claude giả và Sheet giả: không tốn tiền, không ghi đơn thật.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { readFileSync } from "node:fs";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

const KEY = "khoa-thu";
let mf, db, ai, sheet, calls, orders, script, sheetMode, n = 10000, tool = 0;

const listen = (handler) => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    let b = ""; req.on("data", (d) => (b += d)); req.on("end", () => handler(req, res, b));
  }).listen(0, "127.0.0.1", () => ok(s));
});
const url = (s) => `http://127.0.0.1:${s.address().port}`;
const say = (text) => [{ type: "text", text }];
const use = (name, input) => [{ type: "tool_use", id: `toolu_${++tool}`, name, input }];
const lastResult = () => calls.at(-1).messages.at(-1).content[0];

before(async () => {
  ai = await listen(async (_req, res, b) => {
    const body = JSON.parse(b); calls.push(body);
    let step = script.shift() ?? say("Dạ vâng ạ.");
    if (step.delay) { await new Promise((r) => setTimeout(r, step.delay)); step = step.content; }
    if (step === "loi") { res.writeHead(400, { "content-type": "application/json" }); return res.end('{"type":"error","error":{"type":"invalid_request_error","message":"x"}}'); }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ id: "msg_1", type: "message", role: "assistant", model: body.model, content: step,
      stop_reason: step[0].type === "tool_use" ? "tool_use" : "end_turn", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } }));
  });
  // Giống Apps Script: ghi đơn rồi chuyển hướng 302 sang trang trả JSON.
  sheet = await listen((req, res, b) => {
    if (req.method === "GET") { res.writeHead(200, { "content-type": "application/json" }); return res.end('{"ok":true,"id":"CK261223-093015"}'); }
    orders.push(Object.fromEntries(new URLSearchParams(b)));
    if (sheetMode === "html") { res.writeHead(200, { "content-type": "text/html" }); return res.end("<html>Lỗi</html>"); }
    res.writeHead(302, { location: "/kq" }); res.end();
  });
  mf = new Miniflare(convertV4MiniflareOptions({
    modules: true, scriptPath: new URL("../dist/index.js", import.meta.url).pathname,
    compatibilityDate: "2026-12-01", compatibilityFlags: ["nodejs_compat"], d1Databases: ["DB"],
    bindings: { AGENT_KEY: KEY, ANTHROPIC_API_KEY: "gia", ANTHROPIC_BASE_URL: url(ai), ORDER_URL: url(sheet),
      SITE: "https://kids.cabynas.com.vn", DEADLINE_MS: "1200", DEBOUNCE_MS: "150", MAX_PER_CUSTOMER_DAY: "5", MAX_PER_DAY: "800", MAX_USD_DAY: "3" },
  }));
  db = await mf.getD1Database("DB");
});
after(async () => { await mf?.dispose(); ai?.close(); sheet?.close(); });
beforeEach(() => { calls = []; orders = []; script = []; sheetMode = "ok"; n++; });

const post = async (path, body, key = KEY) => {
  const r = await mf.dispatchFetch(`http://agent${path}`, { method: "POST", headers: { "x-agent-key": key, "content-type": "application/json" }, body: JSON.stringify(body) });
  return { status: r.status, body: await r.json() };
};
const chat = async (psid, text) => (await post("/chat", { psid, name: "Mẹ Na", text })).body.content.messages;
const order = (over = {}) => ({ ten: "Nguyễn Lan", sdt: "0912345678", dia_chi: "12 Lê Lợi, Vinh, Nghệ An", san_pham: [{ ma: "ADVT 01", size: "S3", so_luong: 2 }], ghi_chu: "", ...over });
const INFO = "Nguyễn Lan 0912 345 678, 12 Lê Lợi, Vinh, Nghệ An. Đúng rồi shop";

test("sai khoá thì không vào được", async () => {
  assert.equal((await post("/chat", { psid: "12345", text: "a" }, "sai")).status, 401);
  assert.equal(calls.length, 0);
});

test("chưa duyệt giá thì phần dặn AI không có con số giá nào", async () => {
  script = [say("Dạ shop báo giá sau ạ.")];
  await chat(`${n}`, "bao nhiêu tiền");
  const own = JSON.parse(readFileSync(new URL("../gia.json", import.meta.url), "utf8"));
  if (Object.values(own.gia).every((g) => g === null)) assert.doesNotMatch(calls[0].system[0].text, /\d{2,3}\.\d{3}đ|\d{3}k\b/);
});

test("trả lời kèm ảnh thật của mẫu", async () => {
  script = [use("gui_anh", { ma: "advt01" }), say("Dạ mẫu Vân Tường đây ạ.\n\nBé mấy kg mẹ ơi?")];
  const m = await chat(`${n}`, "cho xem mẫu Vân Tường");
  assert.deepEqual(m.map((x) => x.type), ["text", "text", "image", "image"]);
  assert.equal(m[2].url, "https://kids.cabynas.com.vn/assets/products/van-tuong-1.jpg");
  assert.equal(calls[0].messages.at(-1).role, "system");
  assert.equal(calls[0].thread, undefined);
});

test("chốt đơn khi chưa có giá: ghi trống giá và báo trước, đọc được mã đơn sau chuyển hướng, không ghi trùng", async () => {
  script = [use("chot_don", order()), say("Dạ shop đã lên đơn CK261223-093015.")];
  await chat(`${n}`, INFO);
  assert.equal(orders.length, 1);
  const { cart, ...o } = orders[0];
  assert.deepEqual(JSON.parse(cart), [{ code: "ADVT 01", name: "Áo dài Vân Tường", size: "S3", qty: 2, price: "" }]);
  assert.equal(o.total, ""); assert.match(o.note, /^CHƯA BÁO GIÁ/); assert.equal(o.phone, "0912345678"); assert.equal(o.website, ""); assert.equal(o.source, "messenger / agent sale");
  assert.match(lastResult().content, /CK261223-093015.*báo giá/);
  script = [use("chot_don", order()), say("Dạ đơn đã có rồi ạ.")];
  await chat(`${n}`, "ok");
  assert.equal(orders.length, 1);
  assert.match(lastResult().content, /đã ghi từ trước/);
});

test("đơn sai thì không ghi: số tự đoán, sai size, sai mã", async () => {
  for (const [over, why] of [[{ sdt: "0987654321" }, /không có trong tin/], [{ sdt: "123" }, /không đúng/],
    [{ san_pham: [{ ma: "ADVT 01", size: "S11", so_luong: 1 }] }, /không có size/], [{ san_pham: [{ ma: "ADXX 99", size: "S3", so_luong: 1 }] }, /Không có mã/]]) {
    script = [use("chot_don", order(over)), say("Dạ mẹ kiểm tra giúp shop ạ.")];
    await chat(`${n}`, INFO);
    assert.equal(lastResult().is_error, true);
    assert.match(JSON.stringify(lastResult().content), why);
  }
  assert.equal(orders.length, 0);
});

test("Sheet lỗi thì không gửi lại, báo người của shop", async () => {
  sheetMode = "html";
  script = [use("chot_don", order()), use("chot_don", order()), say("Dạ shop sẽ gọi xác nhận ạ.")];
  await chat(`${n}`, INFO);
  assert.equal(orders.length, 1);
  const r = await (await mf.dispatchFetch("http://agent/report", { headers: { "x-agent-key": KEY } })).json();
  assert.ok(r.can_nguoi_xu_ly.some((h) => h.psid === `${n}` && /cần kiểm tra/.test(h.reason)));
});

test("khách gõ nhiều tin liền thì chỉ trả lời một lần", async () => {
  script = [say("Dạ bé 15kg mặc S3 ạ.")];
  const a = chat(`${n}`, "chào shop"); await new Promise((r) => setTimeout(r, 50));
  const b = chat(`${n}`, "bé 15kg");
  assert.equal((await a).length, 0); assert.equal((await b).length, 1); assert.equal(calls.length, 1);
});

test("AI lỗi thì có câu dự phòng, vượt giới hạn thì ngừng gọi AI", async () => {
  script = ["loi"];
  assert.match((await chat(`${n}`, "a"))[0].text, /038 555 2366/);
  for (let i = 0; i < 5; i++) await chat(`${n}`, "b");
  assert.equal(calls.length, 5);
});

test("lời khách có ngoặc kép và xuống dòng vẫn đọc được", async () => {
  script = [say("Dạ có ạ.")];
  const raw = `{"psid":"${n}","name":"Mẹ "Na"","text":"mẫu "Đan Hy"\ncòn không"}`;
  const r = await mf.dispatchFetch("http://agent/chat", { method: "POST", headers: { "x-agent-key": KEY }, body: raw });
  assert.equal((await r.json()).content.messages[0].text, "Dạ có ạ.");
  assert.equal(calls[0].messages[0].content, 'mẫu "Đan Hy"\ncòn không');
});

test("chạm trần tiền trong ngày thì không gọi AI nữa", async () => {
  await chat(`${n}`, "a");
  const day = await db.prepare("SELECT day,usd FROM spend").first();
  assert.ok(day.usd > 0);
  await db.prepare("UPDATE spend SET usd=3").run();
  calls = [];
  assert.match((await chat(`${n}`, "b"))[0].text, /038 555 2366/);
  assert.equal(calls.length, 0);
  await db.prepare("UPDATE spend SET usd=0").run();
});

test("AI chậm thì xin chờ, câu trả lời thật được gửi ở lần gọi sau", async () => {
  script = [{ delay: 1800, content: say("Dạ có size S5 ạ.") }];
  assert.match((await chat(`${n}`, "có S5 không"))[0].text, /chờ shop/);
  await new Promise((r) => setTimeout(r, 1200));
  const f = (await post("/follow", { psid: `${n}` })).body.content.messages;
  assert.equal(f[0].text, "Dạ có size S5 ạ.");
});

test("chăm khách: đúng lúc mới nhắn, tối đa hai lần, tôn trọng khách từ chối", async () => {
  const H = 36e5, psid = `${n}`, now = Date.now();
  const set = (h, nudge = 0, k = 0, out = 0) => db.prepare("UPDATE customers SET last_in=?,last_nudge=?,nudges=?,optout=? WHERE psid=?").bind(now - h * H, nudge, k, out, psid).run();
  const go = async () => (await post("/follow", { psid })).body.content.messages.length;
  await chat(psid, "để mẹ nghĩ thêm");
  const min = new Date(now + 7 * H).getUTCHours() * 60 + new Date(now + 7 * H).getUTCMinutes();
  const day = min >= 450 && min < 1290;
  calls = [];
  assert.equal(await go(), 0, "vừa nhắn xong");
  await set(23.5); assert.equal(await go(), 0, "quá 23 giờ");
  await set(4, 0, 2); assert.equal(await go(), 0, "đã nhắc hai lần");
  await set(4, 0, 0, 1); assert.equal(await go(), 0, "đã từ chối");
  assert.equal(calls.length, 0);
  await set(4); script = [say("BO_QUA")]; assert.equal(await go(), 0);
  await set(4); script = [say("Dạ mẹ còn phân vân size không ạ?")];
  assert.equal(await go(), day ? 1 : 0, "giờ ban ngày");
  if (day) assert.match(calls.at(-1).messages.at(-1).content, /Khách chưa mua/);
  assert.equal(await go(), 0, "không nhắn dồn");
});

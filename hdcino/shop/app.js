/* Web bán hàng HDCINO. Sửa sản phẩm, giá, size trong products.js. */
{
const SHOP = {
  phone: "038 555 2366",
  ship: 30000,          // phí giao hàng cho đơn 1 món
  off: n => n >= 3 ? 20000 : n === 2 ? 10000 : 0,   // giảm mỗi món theo tổng số món, áo và quần tính chung
  // Nơi nhận đơn, dùng chung với app quản lý. Đơn từ web này ghi nguồn "HDCINO web".
  orderUrl: "https://script.google.com/macros/s/AKfycbxcIXcUsGZHdy4nrIO3PFy61MyqptkElf1b5eOIaTBuzt1sdE0-Lo6ZEIz_CjGQuQLK/exec",
};
const GROUPS = [["tat-ca","Tất cả"],["so-mi","Sơ mi"],["quan","Quần âu"],["vest","Vest, blazer"],["polo","Polo, áo thun"],["khoac","Áo khoác"]];
const STORES = [["Hòa Bình","LK 16, 17 Dạ Hợp 6 tầng, đường Năng Lượng"],["Hòa Bình","631 Cù Chính Lan"],["Ba Vì, Hà Nội","334 Tây Đằng"],["Hưng Yên","230 Văn Giang"],["Vĩnh Yên, Vĩnh Phúc","Định Trung"],["Vĩnh Yên, Vĩnh Phúc","Số 106 Mê Linh, Đống Đa"]];
const PAGE = 16;
/* Mẫu khách tự đặt được trên web. Mẫu khác có giá thì khách nhắn tin để hỏi hàng còn. Mở bán thêm mẫu nào thì thêm slug vào đây. */
const SELL = new Set(["hs5-d02", "hs4-d003", ...PRODUCTS.filter(p => p.group === "quan" && p.price && p.sizes.length).map(p => p.slug)]);
const HIDE = new Set(["ca-vat"]);   // nhóm tạm ẩn: cà vạt chưa xác nhận chất liệu
const FIRST = ["hs5-d02", "hs4-d003", "hqa904dn", "hqa901-kot", "hsmdt607", "hqa03"];   // đứng đầu danh sách, áo quần xen nhau
const LIST = PRODUCTS.filter(p => !HIDE.has(p.group)).sort((a, b) => (FIRST.indexOf(a.slug) + 1 || 99) - (FIRST.indexOf(b.slug) + 1 || 99));

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const vnd = n => n.toLocaleString("vi-VN") + "đ";
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
const bySlug = new Map(LIST.map(p => [p.slug, p]));
const img = (p, i = 1) => `shop/img/${p.slug}-${i}.jpg`;
const priceHtml = p => p.price ? `${vnd(p.price)}${p.old ? `<s aria-label="giá gốc ${vnd(p.old)}">${vnd(p.old)}</s>` : ""}` : "Liên hệ báo giá";

/* Giỏ hàng: [{slug,size,qty}], nhớ trên trình duyệt của khách */
let cart = [];
try {
  const old = JSON.parse(localStorage.getItem("hdcino-cart"));
  if (Array.isArray(old)) cart = old.filter(x => x && SELL.has(x.slug) && bySlug.get(x.slug)?.price && bySlug.get(x.slug).sizes.includes(x.size) && x.qty > 0 && x.qty < 100).map(x => ({slug: x.slug, size: x.size, qty: Math.floor(x.qty)}));
} catch {}
function sums() {
  const n = cart.reduce((a, x) => a + x.qty, 0);
  const goods = cart.reduce((a, x) => a + x.qty * bySlug.get(x.slug).price, 0);
  const off = n * SHOP.off(n);
  const ship = n === 1 ? SHOP.ship : 0;
  return {n, goods, off, ship, total: goods - off + ship};
}

/* Danh mục và lưới sản phẩm */
let group = "tat-ca", shown = PAGE;
$("cats").innerHTML = GROUPS.map(([g, t]) => {
  const n = g === "tat-ca" ? LIST.length : LIST.filter(p => p.group === g).length;
  return `<button type="button" data-g="${g}" aria-pressed="${g === group}" class="${g === "tat-ca" ? "all" : ""}"><img src="shop/img/${g === "tat-ca" ? "logo.png" : `nhom-${g}.jpg`}" alt="" loading="lazy"><span>${t}<small>${n} mẫu</small></span></button>`;
}).join("");
$("cats").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  pick(b.dataset.g);
};
function pick(g) {
  group = g; shown = PAGE;
  $("cats").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x.dataset.g === g));
  grid();
}
function grid() {
  const words = plain($("q").value).split(/\s+/).filter(Boolean);
  const list = LIST.filter(p => (group === "tat-ca" || p.group === group) && words.every(w => plain(`${p.group === "quan" ? "quần âu " : ""}${p.code} ${p.code.replace(/[^\w]/g, "")} ${p.name} ${p.type} ${p.color}`).includes(w)));
  $("count").textContent = `${list.length} mẫu`;
  $("grid").innerHTML = list.slice(0, shown).map(p => `<article class="card"><button type="button" class="ph" data-open="${p.slug}" aria-label="Xem ${esc(p.name)}, mã ${esc(p.code)}"><img src="${img(p)}" alt="${esc(p.name)}" width="880" height="1100" loading="lazy"></button><p class="code">${esc(p.code)}</p><h3>${esc(p.name)}</h3><p class="price">${priceHtml(p)}</p></article>`).join("")
    || `<p class="none">Chưa có mẫu khớp với từ khóa này. Quý khách thử tìm theo mã, hoặc nhắn Zalo ${SHOP.phone} để HDCINO tìm giúp.</p>`;
  $("more").hidden = list.length <= shown;
}
$("q").oninput = () => { shown = PAGE; grid(); };
$("more").onclick = () => { shown += PAGE; grid(); };

$("noi-bat").innerHTML = ["hs5-d02", "hs4-d003"].map(s => bySlug.get(s)).filter(Boolean).map(p => `<article><button type="button" class="ph" data-open="${p.slug}" aria-label="Xem ${esc(p.name)}"><img src="${img(p)}" alt="${esc(p.name)}" width="880" height="1100"></button><div class="txt"><p class="code">${esc(p.code)}</p><h2>${esc(p.name)}</h2><p>${esc(p.desc?.[0])}</p><p class="price">${priceHtml(p)}</p><button type="button" class="btn navy" data-open="${p.slug}">Chọn size</button></div></article>`).join("");
$("stores").innerHTML = STORES.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("");

const VIDEO = new Set(["hs5-d02", "hs4-d003", ...LIST.filter(p => p.group === "quan").map(p => p.slug)]);   // có file vid/<slug>.mp4

/* Xem chi tiết: mỗi mã có link riêng, ví dụ #hs5-d02 */
let cur = null, qty = 1;
function view(p) {
  cur = p; qty = 1;
  const imgs = Array.from({length: p.n}, (_, i) => i + 1);
  $("viewBody").innerHTML = `<div class="pv"><div><div class="shots" id="shots" tabindex="0" aria-label="Ảnh sản phẩm">${imgs.map(i => `<img src="${img(p, i)}" alt="${esc(p.name)}, ảnh ${i}" width="880" height="1100">`).join("")}</div>${p.n > 1 ? `<div class="thumbs">${imgs.map(i => `<button type="button" data-i="${i - 1}" aria-pressed="${i === 1}" aria-label="Ảnh ${i}"><img src="${img(p, i)}" alt=""></button>`).join("")}</div>` : ""}</div>
  <div class="info"><p class="code">Mã ${esc(p.code)}</p><h2 id="vName">${esc(p.name)}</h2><p class="price">${priceHtml(p)}</p>
  ${p.desc?.length ? `<div class="txt">${p.desc.map(d => `<p>${esc(d)}</p>`).join("")}</div>` : ""}
  <p class="kv"><b>Loại:</b> ${esc(p.type)}<br><b>Màu:</b> ${esc(p.color)}${p.mat ? `<br><b>Chất liệu:</b> ${esc(p.mat)}` : ""}</p>
  ${p.sizes.length ? `<fieldset><legend>Size</legend><div class="sizes">${p.sizes.map(s => `<label><input type="radio" name="size" value="${esc(s)}"><span>${esc(s)}</span></label>`).join("")}</div></fieldset>` : p.group === "ca-vat" ? "" : `<p>Quý khách nhắn mã này để HDCINO báo size đang có.</p>`}
  ${SELL.has(p.slug) ? `<div class="qty"><button type="button" data-q="-1" aria-label="Bớt một">−</button><output id="vQty">1</output><button type="button" data-q="1" aria-label="Thêm một">+</button></div><p class="err" id="vErr" role="alert"></p><button type="button" class="btn gold" id="add">Thêm vào giỏ</button><button type="button" class="btn edge" id="ask">Nhờ tư vấn size</button><p>1 món thêm 30.000đ phí giao hàng. Từ 2 món miễn phí giao hàng: 2 món giảm 10.000đ mỗi món, từ 3 món giảm 20.000đ mỗi món. Áo và quần tính chung.</p>`
    : `<button type="button" class="btn gold" id="ask">${p.price ? "Nhắn HDCINO đặt mẫu này" : "Nhắn HDCINO báo giá"}</button><p>HDCINO báo ${p.price ? "" : "giá và "}size đang có rồi mới lên đơn. Quý khách nhận hàng rồi thanh toán.</p>`}${VIDEO.has(p.slug) ? `<video class="clip" controls playsinline preload="none" poster="shop/vid/${p.slug}-poster.jpg" src="shop/vid/${p.slug}.mp4" width="720" height="1280" aria-label="Video ${esc(p.name)}"></video>` : ""}</div></div>`;
  const shots = $("shots");
  shots.onscroll = () => { const i = Math.round(shots.scrollLeft / shots.clientWidth); $("viewBody").querySelectorAll(".thumbs button").forEach((b, k) => b.setAttribute("aria-pressed", k === i)); };
  if (!$("view").open) $("view").showModal();
  $("view").scrollTop = 0;
}
const pickedSize = () => $("viewBody").querySelector("input[name=size]:checked")?.value || "";
$("viewBody").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.i) $("shots").scrollTo({left: b.dataset.i * $("shots").clientWidth});
  if (b.dataset.q) { qty = Math.min(20, Math.max(1, qty + +b.dataset.q)); $("vQty").textContent = qty; }
  if (b.id === "add") {
    const size = pickedSize();
    if (!size) { $("vErr").textContent = "Quý khách vui lòng chọn size."; return; }
    const old = cart.find(x => x.slug === cur.slug && x.size === size);
    if (old) old.qty = Math.min(99, old.qty + qty); else cart.push({slug: cur.slug, size, qty});
    drawCart(); $("view").close(); $("cart").showModal(); $("cart").scrollTop = 0;
  }
  if (b.id === "ask") {
    const size = pickedSize();
    const sell = SELL.has(cur.slug);
    message(sell ? "Tư vấn size" : cur.price ? "Đặt mẫu này" : "Hỏi giá sản phẩm", "Quý khách sao chép nội dung dưới đây rồi gửi cho HDCINO qua Zalo hoặc Messenger.",
      `Chào HDCINO, tôi quan tâm mã ${cur.code}, ${cur.name}${size ? `, size ${size}` : ""}.\n` + (sell ? "Nhờ tư vấn size. Chiều cao: ... cm, cân nặng: ... kg." : cur.price ? "Tôi muốn đặt mẫu này, nhờ báo size đang có." : "Nhờ báo giá và size đang có."));
  }
};
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open]"); if (o) { go(o.dataset.open); return; }
  const c = e.target.closest("[data-close]"); if (c) c.closest("dialog").close();
  if (e.target.tagName === "DIALOG") { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); }
});
function go(slug) { if (location.hash === "#" + slug) view(bySlug.get(slug)); else location.hash = slug; }
function route() { if (location.hash === "#quan-au" || location.hash === "#ao-so-mi") { if ($("view").open) $("view").close(); pick(location.hash === "#quan-au" ? "quan" : "so-mi"); $("san-pham").scrollIntoView(); return; } const p = bySlug.get(location.hash.slice(1).toLowerCase()); if (p) view(p); else if ($("view").open) $("view").close(); }
addEventListener("hashchange", route);
$("view").addEventListener("close", () => { if (cur && location.hash.toLowerCase() === "#" + cur.slug) { try { history.replaceState(null, "", "#san-pham"); } catch {} } });

/* Giỏ hàng và đặt hàng */
const hasPants = () => cart.some(x => bySlug.get(x.slug).group === "quan");
function drawCart() {
  try { localStorage.setItem("hdcino-cart", JSON.stringify(cart)); } catch {}
  const s = sums();
  $("cartN").textContent = s.n;
  $("order").hidden = !s.n;
  $("fitBox").hidden = !hasPants();
  $("cartBody").innerHTML = !s.n ? `<p class="none">Giỏ hàng đang trống. Quý khách chọn mẫu và size để thêm vào giỏ.</p>` :
    cart.map((x, i) => { const p = bySlug.get(x.slug); return `<div class="row"><img src="${img(p)}" alt="" width="72" height="90"><div><b>${esc(p.name)}</b><span>${esc(p.code)}, size ${esc(x.size)}</span><span class="qty"><button type="button" data-d="-1" data-k="${i}" aria-label="Bớt một ${esc(p.code)}">−</button><output>${x.qty}</output><button type="button" data-d="1" data-k="${i}" aria-label="Thêm một ${esc(p.code)}">+</button></span></div><div><span class="sum">${vnd(p.price * x.qty)}</span><button type="button" class="del" data-x="${i}" aria-label="Bỏ ${esc(p.code)} size ${esc(x.size)}">Bỏ</button></div></div>`; }).join("") +
    `<div class="tot"><p><span>Tiền hàng</span><span>${vnd(s.goods)}</span></p>${s.off ? `<p><span>Giảm ${vnd(SHOP.off(s.n))} mỗi món</span><span>-${vnd(s.off)}</span></p>` : ""}<p><span>Phí giao hàng</span><span>${s.ship ? vnd(s.ship) : "Miễn phí"}</span></p><p class="big"><span>Tổng thanh toán</span><span id="total">${vnd(s.total)}</span></p></div>${s.n === 1 ? `<p class="hint">Thêm 1 món nữa, áo hoặc quần, Quý khách được miễn phí giao hàng và giảm 10.000đ mỗi món.</p>` : s.n === 2 ? `<p class="hint">Thêm 1 món nữa, mức giảm là 20.000đ mỗi món.</p>` : ""}`;
}
$("cartBody").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.x) cart.splice(+b.dataset.x, 1);
  else { const x = cart[b.dataset.k]; x.qty = Math.min(99, x.qty + +b.dataset.d); if (x.qty < 1) cart.splice(+b.dataset.k, 1); }
  drawCart();
};
$("openCart").onclick = () => { drawCart(); $("cart").showModal(); };

function orderText(f, s) {
  return ["ĐƠN HÀNG HDCINO", `Họ tên: ${f.name}`, `Điện thoại: ${f.phone}`, `Địa chỉ: ${f.address}`, f.note && `Ghi chú: ${f.note}`,
    ...cart.map(x => { const p = bySlug.get(x.slug); return `${p.code}, ${p.name}, size ${x.size}, số lượng ${x.qty}: ${vnd(p.price * x.qty)}`; }),
    s.off && `Giảm ${vnd(SHOP.off(s.n))} mỗi món: -${vnd(s.off)}`, `Phí giao hàng: ${s.ship ? vnd(s.ship) : "miễn phí"}`, `Tổng: ${vnd(s.total)}, nhận hàng rồi thanh toán`].filter(Boolean).join("\n");
}
let sending = false;
$("order").onsubmit = async e => {
  e.preventDefault();
  if (sending || !cart.length) return;
  const f = {name: $("oName").value.trim(), phone: $("oPhone").value.replace(/[\s.\-]/g, "").replace(/^\+84/, "0"), address: $("oAddr").value.trim(), note: [hasPants() && $("oFit").value.trim() && `Cao, nặng: ${$("oFit").value.trim()}`, $("oNote").value.trim()].filter(Boolean).join(". ")};
  const bad = f.name.length < 2 ? ["oName", "Quý khách vui lòng ghi họ tên."] : !/^0\d{9}$/.test(f.phone) ? ["oPhone", "Số điện thoại cần đủ 10 số, bắt đầu bằng 0."] : f.address.length < 8 ? ["oAddr", "Quý khách vui lòng ghi địa chỉ nhận hàng đầy đủ."] : null;
  $("oErr").textContent = bad ? bad[1] : "";
  if (bad) { $(bad[0]).focus(); return; }
  const s = sums(), each = SHOP.off(s.n), text = orderText(f, s);
  const rows = cart.map(x => { const p = bySlug.get(x.slug); return {code: p.code, name: p.name, size: x.size, qty: x.qty, price: p.price - each}; });
  if (s.ship) rows.push({code: "SHIP", name: "Phí ship (đơn 1 món)", size: "", qty: 1, price: s.ship});
  const ad = new URLSearchParams(location.search).get("utm_content");
  const body = new URLSearchParams({...f, website: $("website").value, items: cart.map(x => `${bySlug.get(x.slug).code} size ${x.size} x${x.qty}`).join("; "), cart: JSON.stringify(rows), qty: s.n, total: s.total, source: "HDCINO web" + (ad ? `, ads ${ad.slice(0, 60)}` : ""), page: location.href.split(/[?#]/)[0]});
  sending = true; $("oSend").disabled = true; $("oSend").textContent = "Đang gửi đơn";
  let ok = false;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
  try { await fetch(SHOP.orderUrl, {method: "POST", mode: "no-cors", body, signal: stop.signal}); ok = true; } catch {}
  clearTimeout(timer);
  sending = false; $("oSend").disabled = false; $("oSend").textContent = "Đặt hàng, nhận hàng rồi thanh toán";
  $("cart").close();
  if (ok) {
    cart = []; drawCart(); $("order").reset();
    message("Cảm ơn Quý khách", `Đơn hàng đã được gửi đi. HDCINO sẽ gọi số ${f.phone} để xác nhận. Nếu cần gấp, Quý khách gọi ${SHOP.phone}.`, text);
  } else message("Đơn hàng chưa được gửi", `Trang này chưa gửi được đơn tự động. Quý khách sao chép nội dung dưới đây và gửi qua Zalo ${SHOP.phone} để đặt hàng.`, text);
};

/* Hộp soạn tin nhắn */
function message(title, note, text) {
  $("msgH").textContent = title; $("msgP").textContent = note; $("msgT").value = text; $("msgS").textContent = "";
  $("msg").showModal();
}
$("msgCopy").onclick = async () => {
  try { await navigator.clipboard.writeText($("msgT").value); $("msgS").textContent = "Đã sao chép. Quý khách dán vào khung chat."; }
  catch { $("msgT").select(); $("msgS").textContent = "Quý khách giữ vào nội dung và chọn sao chép."; }
};
$("sizeForm").onsubmit = e => {
  e.preventDefault();
  const v = id => $(id).value.trim();
  message("Tư vấn size", "Quý khách sao chép nội dung dưới đây rồi gửi cho HDCINO qua Zalo hoặc Messenger.", `Chào HDCINO, nhờ tư vấn size.\nChiều cao: ${v("szH") || "..."} cm, cân nặng: ${v("szW") || "..."} kg${v("szN") ? `, vòng cổ: ${v("szN")} cm` : ""}${v("szB") ? `, vòng bụng: ${v("szB")} cm` : ""}.`);
};

grid(); drawCart(); route();
}

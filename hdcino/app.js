/* Trang đặt hàng HDCINO, mỗi mã một trang. Sửa giá, chữ, size ở PRODUCTS. */
{
const SHOP = {
  live: true,       // false: bản xem thử, KHÔNG gửi đơn. Đổi thành true khi trang lên tên miền thật.
  ship: 30000,      // phí giao hàng cho đơn 1 áo
  off: n => n >= 3 ? 20000 : n === 2 ? 10000 : 0,   // giảm mỗi áo theo tổng số áo
  orderUrl: "https://script.google.com/macros/s/AKfycbxcIXcUsGZHdy4nrIO3PFy61MyqptkElf1b5eOIaTBuzt1sdE0-Lo6ZEIz_CjGQuQLK/exec",
};
const PRODUCTS = {
  "hs5-d02": {code: "HS5-D02", name: "Sơ mi trắng trơn", price: 799000, old: 1050000, other: "hs4-d003",
    lead: "Chiếc sơ mi trắng cho ngày họp, ngày ký và những buổi gặp quan trọng. Cổ đứng dáng, phom Regular Fit thoải mái cả ngày dài.",
    mat: "88% superfine, 12% Modal (gỗ sồi)", wear: "Vest, quần tây hay cà vạt đều vừa vặn.",
    near: [["Cổ áo đứng dáng", "Gọn khi thắt cà vạt, vẫn đẹp khi mở một cúc."], ["Áo gấp phẳng phiu", "Nền trắng trơn, không chi tiết thừa."], ["Cổ tay chỉn chu", "Một hàng cúc, đường may gọn."]]},
  "hs4-d003": {code: "HS4-D003", name: "Sơ mi xanh chấm bi", price: 999000, old: 1700000, other: "hs5-d02",
    lead: "Nhìn xa là một sắc xanh điềm đạm. Đến gần mới thấy họa tiết chấm bi nhỏ, kín đáo và có chủ ý.",
    mat: "49% Bamboo, 49% polyester, 2% spandex", wear: "Quần tây đen hoặc xanh navy.",
    near: [["Chấm bi nhỏ, kín đáo", "Đủ khác biệt mà vẫn hợp phòng họp."], ["Sắc xanh dễ phối", "Đi cùng quần tây đen hoặc xanh navy."], ["Cổ tay chỉn chu", "Một hàng cúc, đường may gọn."]]},
};
const SIZES = [["38", "đến 168", "đến 62", 116, 72.5], ["39", "169–172", "63–69", 120, 74], ["40", "173–176", "70–76", 124, 75.5], ["41", "177–180", "77–83", 128, 77], ["42", "trên 180", "trên 83", 132, 78.5]];
const STORES = [["Hòa Bình", "LK 16, 17 Dạ Hợp, đường Năng Lượng"], ["Hòa Bình", "631 Cù Chính Lan"], ["Ba Vì, Hà Nội", "334 Tây Đằng"], ["Hưng Yên", "230 Văn Giang"], ["Vĩnh Yên, Vĩnh Phúc", "Định Trung"], ["Vĩnh Yên, Vĩnh Phúc", "Số 106 Mê Linh, Đống Đa"]];

const $ = id => document.getElementById(id);
const vnd = n => n.toLocaleString("vi-VN") + "đ";
// Trang thật đặt mã ở <body data-ma="hs5-d02">. Bản xem thử đổi mã bằng #hs5-d02, #hs4-d003.
const pickSlug = () => PRODUCTS[document.body.dataset.ma] ? document.body.dataset.ma : PRODUCTS[location.hash.slice(1)] ? location.hash.slice(1) : "hs5-d02";
let slug, P, O, qty;

function draw() {
  slug = pickSlug(); P = PRODUCTS[slug]; O = PRODUCTS[P.other]; qty = {a: 1, b: 1};
  document.querySelectorAll("[data-t]").forEach(e => { e.textContent = {code: P.code, name: P.name, lead: P.lead, mat: P.mat, wear: P.wear, price: vnd(P.price), old: vnd(P.old), oname: `Lấy thêm ${O.name}, mã ${O.code}`, oprice: vnd(O.price)}[e.dataset.t]; });
  $("shots").innerHTML = [1, 2, 3, 4].map(i => `<img src="img/${slug}-${i}.jpg" alt="${P.name} ${P.code}, ảnh ${i}">`).join("");
  $("dots").innerHTML = [1, 2, 3, 4].map(i => `<button type="button" data-i="${i - 1}" aria-label="Xem ảnh ${i}" aria-current="${i === 1}"><img src="img/${slug}-${i}.jpg" alt=""></button>`).join("");
  $("shots").scrollLeft = 0;
  $("near").innerHTML = P.near.map((n, i) => `<li><img src="img/${slug}-${i + 2}.jpg" alt="${n[0]}" loading="lazy"><h3>${n[0]}</h3><p>${n[1]}</p></li>`).join("");
  $("film").poster = `img/${slug}-poster.jpg`; $("film").src = `img/${slug}.mp4`;
  $("oimg").src = `img/${P.other}-1.jpg`;
  document.querySelectorAll("#demo a").forEach(a => a.hash === "#" + slug ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("order").reset(); $("more").hidden = true; $("oErr").textContent = ""; fit(); sum();
}
const chips = k => ["38", "39", "40", "41", "42", "43"].map(s => `<label><input type="radio" name="size-${k}" id="sz-${k}-${s}" value="${s}"><span>${s}</span></label>`).join("");
$("sza").innerHTML = chips("a"); $("szb").innerHTML = chips("b");
$("sizes").innerHTML = SIZES.map(r => `<tr id="r${r[0]}">${r.map(c => `<td>${String(c).replace(".", ",")}</td>`).join("")}</tr>`).join("");
$("stores").innerHTML = STORES.map(s => `<li><b>${s[0]}</b>${s[1]}</li>`).join("");

const sizeOf = k => document.querySelector(`[name=size-${k}]:checked`)?.value;
const lines = () => [{p: P, k: "a"}].concat($("addb").checked ? [{p: O, k: "b"}] : []).map(x => ({...x, q: qty[x.k], size: sizeOf(x.k)}));
function sum() {
  const L = lines(), n = L.reduce((a, x) => a + x.q, 0), goods = L.reduce((a, x) => a + x.q * x.p.price, 0);
  const off = n * SHOP.off(n), ship = n > 1 ? 0 : SHOP.ship, total = goods - off + ship;
  $("qa").textContent = qty.a; $("qb").textContent = qty.b;
  $("sum").innerHTML = `<p><span>Tiền hàng, ${n} áo</span><span>${vnd(goods)}</span></p>${off ? `<p><span>Giảm ${vnd(SHOP.off(n))} mỗi áo</span><span>-${vnd(off)}</span></p>` : ""}<p><span>Phí giao hàng</span><span>${ship ? vnd(ship) : "Miễn phí"}</span></p><p class="big"><span>Trả khi nhận hàng</span><span>${vnd(total)}</span></p>${n === 1 ? `<p class="hint">Lấy từ 2 áo, Quý khách được miễn phí giao hàng và giảm 10.000đ mỗi áo.</p>` : n === 2 ? `<p class="hint">Lấy từ 3 áo, mức giảm là 20.000đ mỗi áo.</p>` : ""}`;
  return {L, n, off, ship, total};
}
document.addEventListener("click", e => {
  const q = e.target.closest("[data-q]"), d = e.target.closest("[data-i]");
  if (q) { const [k, v] = q.dataset.q.split(","); qty[k] = Math.max(1, Math.min(20, qty[k] + +v)); sum(); }
  if (d) $("shots").scrollTo({left: d.dataset.i * ($("shots").clientWidth + 8), behavior: "smooth"});
});
$("shots").addEventListener("scroll", () => {
  const i = Math.round($("shots").scrollLeft / ($("shots").clientWidth + 8));
  [...$("dots").children].forEach((b, j) => b.setAttribute("aria-current", j === i));
}, {passive: true});
$("addb").addEventListener("change", () => { $("more").hidden = !$("addb").checked; sum(); });

/* Gợi ý size theo bảng size HDCINO: lấy size lớn hơn giữa chiều cao và cân nặng */
function fit() {
  let h = parseFloat($("fh").value.replace(",", ".")); const w = parseFloat($("fw").value.replace(",", "."));
  if (h < 3) h *= 100;
  document.querySelectorAll("#sizes tr").forEach(r => r.classList.remove("on"));
  if (!(h >= 140 && h <= 210 && w >= 40 && w <= 150)) { $("say").textContent = $("fh").value && $("fw").value ? "Quý khách kiểm tra lại chiều cao và cân nặng giúp HDCINO." : "Quý khách nhập chiều cao và cân nặng để xem size gợi ý."; return; }
  const at = (v, m) => m.filter(x => v > x).length, s = 38 + Math.max(at(h, [168, 172, 176, 180]), at(w, [62, 69, 76, 83]));
  $("r" + s).classList.add("on");
  $("say").textContent = `Size gợi ý: ${s}.` + (s === 42 ? " Nếu cần rộng hơn, Quý khách chọn 43 và HDCINO sẽ gọi tư vấn trước khi gửi." : " HDCINO sẽ xác nhận lại size khi gọi cho Quý khách.");
  $("sz-a-" + s).checked = true;
}
$("fh").addEventListener("input", fit); $("fw").addEventListener("input", fit);

let sending = false;
$("order").addEventListener("submit", async e => {
  e.preventDefault(); if (sending) return;
  const s = sum(), f = {name: $("oName").value.trim(), phone: $("oPhone").value.replace(/[\s.\-]/g, "").replace(/^\+84/, "0"), address: $("oAddr").value.trim(), note: $("oNote").value.trim()};
  const miss = s.L.find(x => !x.size);
  const bad = miss ? [`sz-${miss.k}-40`, `Quý khách chọn size cho mã ${miss.p.code}.`] : f.name.length < 2 ? ["oName", "Quý khách vui lòng ghi họ tên."] : !/^0\d{9}$/.test(f.phone) ? ["oPhone", "Số điện thoại cần đủ 10 số, bắt đầu bằng 0."] : f.address.length < 8 ? ["oAddr", "Quý khách vui lòng ghi địa chỉ nhận hàng đầy đủ."] : null;
  $("oErr").textContent = bad ? bad[1] : ""; if (bad) { $(bad[0]).focus(); return; }
  const text = ["ĐƠN HÀNG HDCINO", `Họ tên: ${f.name}`, `Điện thoại: ${f.phone}`, `Địa chỉ: ${f.address}`, f.note && `Ghi chú: ${f.note}`, ...s.L.map(x => `${x.p.code}, ${x.p.name}, size ${x.size}, số lượng ${x.q}`), `Tổng: ${vnd(s.total)}, nhận hàng rồi thanh toán`].filter(Boolean).join("\n");
  if (!SHOP.live) return say("Bản xem thử, đơn chưa được gửi", "Trên trang thật, khách sẽ thấy lời cảm ơn và đơn có nội dung như sau.", text);
  const rows = s.L.map(x => ({code: x.p.code, name: x.p.name, size: x.size, qty: x.q, price: x.p.price - SHOP.off(s.n)}));
  if (s.ship) rows.push({code: "SHIP", name: "Phí ship (đơn 1 áo)", size: "", qty: 1, price: s.ship});
  const ad = new URLSearchParams(location.search).get("utm_content");
  const body = new URLSearchParams({...f, website: $("website").value, items: s.L.map(x => `${x.p.code} size ${x.size} x${x.q}`).join("; "), cart: JSON.stringify(rows), qty: s.n, total: s.total, source: `HDCINO trang ${P.code}` + (ad ? `, ads ${ad.slice(0, 60)}` : ""), page: location.href.split(/[?#]/)[0]});
  sending = true; $("oSend").disabled = true; let ok = false;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
  try { await fetch(SHOP.orderUrl, {method: "POST", mode: "no-cors", body, signal: stop.signal}); ok = true; } catch {}
  clearTimeout(timer); sending = false; $("oSend").disabled = false;
  ok ? say("Cảm ơn Quý khách", `HDCINO sẽ gọi số ${f.phone} để xác nhận đơn và size.`, text) : say("Đơn hàng chưa được gửi", "Quý khách sao chép nội dung dưới đây và gửi qua Zalo 038 555 2366.", text);
});
function say(h, p, t) { $("mH").textContent = h; $("mP").textContent = p; $("mT").value = t; $("mS").textContent = ""; $("msg").showModal(); }
$("mX").addEventListener("click", () => $("msg").close());
$("mC").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("mT").value); $("mS").textContent = "Đã sao chép."; } catch { $("mT").select(); $("mS").textContent = "Quý khách giữ vào nội dung và chọn sao chép."; } });
const seen = new IntersectionObserver(([x]) => { $("bar").hidden = x.isIntersecting; }); seen.observe($("dat-hang"));
$("demo").hidden = SHOP.live;
addEventListener("hashchange", () => { if (PRODUCTS[location.hash.slice(1)] && location.hash.slice(1) !== slug) { draw(); scrollTo(0, 0); } });
document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => $("dat-hang").scrollIntoView()));
draw();
}

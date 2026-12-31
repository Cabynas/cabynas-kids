/* Trang đồng phục HDCINO. Sửa liên hệ ở SHOP, ngành ở NGANH, mẫu ở MAU. Hình áo minh họa ở ao.js. */
{
const SHOP = {
  tel: "038 555 2366",
  zalo: "https://zalo.me/0385552366",
  facebook: "",   // dán link page đồng phục khi có, để trống thì không hiện
  pixel: "",      // dán mã Meta Pixel khi có, để trống thì không tải gì của Facebook
  host: "kids.cabynas.com.vn", // chỉ gửi đơn thật khi chạy ở tên miền này
  orderUrl: "https://script.google.com/macros/s/AKfycbxcIXcUsGZHdy4nrIO3PFy61MyqptkElf1b5eOIaTBuzt1sdE0-Lo6ZEIz_CjGQuQLK/exec",
};
/* Link riêng cho từng quảng cáo: /dongphuc/?nganh=spa đổi tiêu đề, hình và chọn sẵn ngành trong phiếu.
   anh: ảnh thật; ao: [kiểu, màu chính, màu phối] hình minh họa, hero dùng cả hai áo. */
const NGANH = {
  "cong-ty": {ten: "Công ty, văn phòng", mo: "Sơ mi, polo, vest, gile cho nhân viên và lễ tân.", h: "Đồng phục công ty chỉn chu từ buổi gặp đầu tiên", nen: "#dfe7f2", anh: "nguoi-ngan-tay.webp", hero: "hero.webp", ao: [["somi", "#bcd4f2", "#bcd4f2"], ["polo", "#1a2b49", "#d9ae62"]]},
  "truong-hoc": {ten: "Trường học", mo: "Bộ đi học, polo thể dục, áo lớp cho học sinh, giáo viên.", h: "Đồng phục trường học gọn gàng cho cả năm học", nen: "#e6ecf6", anh: "nguoi-hoc-sinh.webp", hero: "nguoi-hoc-sinh.webp", ao: [["polo", "#ffffff", "#1a2b49"], ["polo", "#b3202c", "#ffffff"]]},
  "nha-hang": {ten: "Nhà hàng, khách sạn", mo: "Gile, sơ mi, tạp dề, polo cho phục vụ, bếp, lễ tân.", h: "Đồng phục nhà hàng, khách sạn đồng bộ từ bếp đến lễ tân", nen: "#ecdcd3", ao: [["gile", "#23262d", "#8f1d2c"], ["tapde", "#8f1d2c", "#d9ae62"]]},
  "spa": {ten: "Spa, thẩm mỹ viện", mo: "Áo cổ chéo, áo cổ V nhẹ và dễ cử động.", h: "Đồng phục spa nhẹ nhàng, đúng màu thương hiệu", nen: "#dfe8df", ao: [["spa", "#7f9c8c", "#f3ead9"], ["spa", "#e3c1bd", "#ffffff"]]},
  "ca-phe": {ten: "Quán cà phê, trà sữa", mo: "Tạp dề, polo, áo thun in logo cho pha chế và phục vụ.", h: "Đồng phục quán cà phê để khách nhớ tên quán", nen: "#ead9c3", ao: [["tapde", "#5b3a26", "#d9ae62"], ["polo", "#23262d", "#d9ae62"]]},
  "bao-ho": {ten: "Nhà máy, bảo hộ", mo: "Áo bảo hộ có phản quang, polo công nhân, đồ kỹ thuật.", h: "Đồng phục nhà máy và bảo hộ cho đội ngũ sản xuất", nen: "#dde3e8", ao: [["baoho", "#5f6b78", "#1f6fb8"], ["baoho", "#1f3f74", "#e07b28"]]},
  "y-te": {ten: "Bệnh viện, phòng khám", mo: "Áo blouse ngắn, đồ điều dưỡng, áo tiếp đón.", h: "Đồng phục phòng khám sạch sẽ, dễ nhận biết", nen: "#d9ebeb", ao: [["yte", "#5fb0b5", "#ffffff"], ["yte", "#ffffff", "#5fb0b5"]]},
  "doi-nhom": {ten: "Đội nhóm, sự kiện", mo: "Áo lớp, áo câu lạc bộ, áo giải chạy, áo du lịch.", h: "Áo đội nhóm để cả hội cùng một màu", nen: "#f3dcc0", ao: [["polo", "#d9651f", "#141b28"], ["polo", "#1f6fb8", "#ffffff"]]},
};
const NHOM = {cty: "Công ty, văn phòng", polo: "Áo polo", hs: "Học sinh"};
// [mã, nhóm, tên, chi tiết]
const MAU = [
  ["DN01", "cty", "Bộ sơ mi trắng nam nữ", "Ngắn tay, kèm cà vạt và nơ"],
  ["HS02", "hs", "Bộ gile xanh navy", "Sơ mi ngắn tay, gile, quần hoặc váy"],
  ["PL01", "polo", "Polo trắng cổ kẻ navy", "Người lớn"],
  ["SM04", "cty", "Sơ mi xanh dương nhạt", "Dài tay"],
  ["SM05", "cty", "Sơ mi xanh da trời", "Dài tay"],
  ["SM06", "cty", "Sơ mi xanh dương đậm", "Dài tay"],
  ["SM10", "cty", "Sơ mi trắng", "Cổ đứng dáng"],
  ["SM01", "cty", "Sơ mi xanh lam xám", "Ngắn tay"],
  ["SM02", "cty", "Sơ mi xanh tím kẻ nhỏ", "Ngắn tay hoặc dài tay"],
  ["SM03", "cty", "Sơ mi xanh kẻ ô", "Ngắn tay"],
  ["SM07", "cty", "Sơ mi kẻ xanh", "Không đường may"],
  ["SM08", "cty", "Sơ mi kẻ hồng", "Không đường may"],
  ["SM09", "cty", "Sơ mi kẻ xám", "Không đường may"],
  ["SM11", "cty", "Sơ mi trắng họa tiết văn hóa", "Họa tiết riêng của HDCINO"],
  ["VE01", "cty", "Vest đen", "May theo yêu cầu"],
  ["PL02", "polo", "Polo đỏ cổ navy", "Người lớn"],
  ["PL03", "polo", "Polo xanh navy", "Người lớn"],
  ["PL04", "polo", "Polo xanh dương viền navy", "Người lớn"],
  ["PL05", "polo", "Polo đen", "Người lớn"],
  ["HS01", "hs", "Bộ polo navy và quần, váy be", "Bé trai và bé gái"],
  ["HS03", "hs", "Bộ gile xám kèm cà vạt", "Sơ mi, gile, quần hoặc váy"],
  ["HS04", "hs", "Bộ yếm xanh rêu", "Sơ mi trắng, quần hoặc váy yếm"],
  ["HS05", "hs", "Polo trẻ em trắng", "Cổ bẻ, dáng suông"],
  ["HS06", "hs", "Polo trẻ em xanh navy", "Cổ bẻ, dáng suông"],
  ["HS07", "hs", "Polo trẻ em đỏ", "Cổ bẻ, dáng suông"],
  ["HS08", "hs", "Polo trẻ em vàng", "Cổ bẻ, dáng suông"],
  ["HS09", "hs", "Polo trẻ em nâu", "Cổ bẻ, dáng suông"],
];
const MAU_AO = [["#ffffff", "Trắng"], ["#f3ead9", "Kem"], ["#bcd4f2", "Xanh nhạt"], ["#1f6fb8", "Xanh dương"], ["#1a2b49", "Xanh navy"], ["#7f9c8c", "Xanh lá xám"], ["#5fb0b5", "Xanh ngọc"], ["#b3202c", "Đỏ"], ["#8f1d2c", "Đỏ rượu"], ["#e3c1bd", "Hồng phấn"], ["#d9651f", "Cam"], ["#f2c230", "Vàng"], ["#d9ae62", "Vàng đồng"], ["#5b3a26", "Nâu"], ["#5f6b78", "Xám"], ["#23262d", "Đen"]];
const tenMau = m => (MAU_AO.find(x => x[0] === m) || [, "khác"])[1].toLowerCase();
const $ = id => document.getElementById(id);
const FIELDS = ["name", "phone", "kind", "qty", "org", "note"], KEY = "dongphuc-phieu-2";
const qs = new URLSearchParams(location.search);
let picks = [], nhom = "", het = false, logo = "";
let ao = {loai: "polo", mau: "#1a2b49", phoi: "#d9ae62"}, kem = "";

document.querySelectorAll("[data-tel]").forEach(a => { a.href = "tel:" + SHOP.tel.replace(/\D/g, ""); a.textContent = a.dataset.tel || SHOP.tel; });
$("bz").href = SHOP.zalo;
for (const [t, u] of [["Nhắn Zalo", SHOP.zalo], ["Nhắn Facebook", SHOP.facebook]]) if (u) { const a = document.createElement("a"); a.className = "btn line"; a.href = u; a.target = "_blank"; a.rel = "noopener"; a.textContent = t; $("lk").append(a); }
if (SHOP.pixel && location.hostname === SHOP.host) {
  const f = window.fbq = function () { f.callMethod ? f.callMethod(...arguments) : f.queue.push(arguments); };
  f.push = f; f.loaded = true; f.version = "2.0"; f.queue = []; window._fbq = f;
  const s = document.createElement("script"); s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js"; document.head.append(s);
  fbq("init", SHOP.pixel); fbq("track", "PageView");
}

$("kind").innerHTML = Object.values(NGANH).map(n => `<option>${n.ten}</option>`).join("") + "<option>Ngành khác</option>";
$("ng").innerHTML = Object.entries(NGANH).map(([k, n]) => `<li><a href="?nganh=${k}#bao-gia" data-n="${k}"><div class="p" style="background:${n.nen}">${n.anh ? `<img src="img/${n.anh}" alt="Mẫu đồng phục ${n.ten.toLowerCase()}" loading="lazy">` : veAo(...n.ao[0])}</div><div class="c"><h3>${n.ten}</h3><p>${n.mo}</p></div></a></li>`).join("");
$("kieu").innerHTML = Object.entries(AO).map(([k, a]) => `<button type="button" data-v="${k}">${a.ten}</button>`).join("");
for (const i of ["mc", "mp"]) $(i).innerHTML = MAU_AO.map(([m, t]) => `<button type="button" data-v="${m}" style="background:${m}" aria-label="${t}" title="${t}"></button>`).join("");
$("loc").innerHTML = [["", "Tất cả"], ...Object.entries(NHOM)].map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join("");
$("mau").innerHTML = MAU.map(([m, k, t, d]) => `<li id="${m.toLowerCase()}" data-k="${k}"><div class="ph"><img src="img/${m.toLowerCase()}.webp" alt="${t}, mã ${m}" loading="lazy"></div><h3>${t}</h3><small>Mã ${m}. ${d}</small><button type="button" data-m="${m}"></button></li>`).join("");

const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({picks, ao, kem, ten: $("ten").value, f: FIELDS.map(i => $(i).value)})); } catch (e) {} };
function veThu() {
  $("stage").innerHTML = veAo(ao.loai, ao.mau, ao.phoi, $("ten").value.trim() || "TÊN BẠN", logo);
  for (const [i, k] of [["kieu", "loai"], ["mc", "mau"], ["mp", "phoi"]]) document.querySelectorAll(`#${i} button`).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === ao[k]));
  $("xoa").hidden = !logo;
}
function draw() {
  document.querySelectorAll("#loc button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === nhom));
  const hop = [...document.querySelectorAll("#mau li")].filter(l => (l.hidden = !!nhom && l.dataset.k !== nhom, !l.hidden));
  if (!het) hop.slice(8).forEach(l => l.hidden = true);
  $("them").hidden = het || hop.length <= 8; $("them").textContent = `Xem thêm ${hop.length - 8} mẫu`;
  document.querySelectorAll("#mau button").forEach(b => { const on = picks.includes(b.dataset.m); b.setAttribute("aria-pressed", on); b.textContent = on ? "Đã chọn" : "Chọn mẫu"; });
  $("pick").replaceChildren(...[...picks, ...(kem ? [kem] : [])].map(m => { const b = document.createElement("button"); b.type = "button"; b.dataset.m = m; b.textContent = m + " ×"; b.setAttribute("aria-label", "Bỏ " + m); return b; }));
  $("pw").hidden = !picks.length && !kem;
  const n = picks.length + !!kem; $("bb").textContent = n ? `Báo giá ${n} mẫu` : "Nhận báo giá";
}
const toi = id => $(id).scrollIntoView();
function chonNganh(k, hero) {
  const n = NGANH[k]; if (!n) return;
  $("kind").value = n.ten; [ao.loai, ao.mau, ao.phoi] = n.ao[0]; veThu();
  if (!hero) return;
  $("h1").textContent = n.h; $("hp1").textContent = `${n.mo} HDCINO may theo mẫu bạn chọn, in hoặc thêu logo riêng.`;
  document.title = `Đồng phục ${n.ten.toLowerCase()} | HDCINO`;
  $("pic").innerHTML = n.hero ? `<img src="img/${n.hero}" alt="Mẫu đồng phục ${n.ten.toLowerCase()}">` : n.ao.map(a => veAo(...a, "")).join("");
  document.querySelector(".hero").style.background = n.nen;
}
$("ng").onclick = e => { const a = e.target.closest("a"); if (!a || e.ctrlKey || e.metaKey) return; e.preventDefault(); chonNganh(a.dataset.n); save(); toi("thu"); };
for (const [i, k] of [["kieu", "loai"], ["mc", "mau"], ["mp", "phoi"]]) $(i).onclick = e => { const b = e.target.closest("button"); if (b) { ao[k] = b.dataset.v; veThu(); save(); } };
$("ten").oninput = () => { veThu(); save(); };
$("lgo").onchange = e => { const f = e.target.files[0]; if (!f || !f.type.startsWith("image/")) return; if (logo) URL.revokeObjectURL(logo); logo = URL.createObjectURL(f); veThu(); };
$("xoa").onclick = () => { URL.revokeObjectURL(logo); logo = ""; $("lgo").value = ""; veThu(); };
$("dung").onclick = () => { const t = $("ten").value.trim(); kem = `${AO[ao.loai].ten}, màu ${tenMau(ao.mau)} phối ${tenMau(ao.phoi)}${t ? `, tên “${t}”` : ""}`; draw(); save(); toi("bao-gia"); };
$("loc").onclick = e => { const b = e.target.closest("button"); if (b) { nhom = b.dataset.k; draw(); } };
$("them").onclick = () => { het = true; draw(); };
const toggle = m => { if (m === kem) kem = ""; else picks = picks.includes(m) ? picks.filter(x => x !== m) : [...picks, m]; draw(); save(); };
for (const i of ["mau", "pick"]) $(i).onclick = e => { const b = e.target.closest("button"); if (b) toggle(b.dataset.m); };
$("f").addEventListener("input", save);
$("dx").onclick = () => $("dg").close();
const say = (h, p) => { $("dh").textContent = h; $("dp").textContent = p; $("dg").showModal(); };

$("f").onsubmit = async e => {
  e.preventDefault();
  const v = Object.fromEntries(FIELDS.map(i => [i, $(i).value.trim()])), so = v.phone.replace(/\D/g, "").replace(/^84/, "0");
  const loi = !v.name ? ["name", "Bạn điền giúp họ tên."] : !/^0\d{9}$/.test(so) ? ["phone", "Số điện thoại cần đủ 10 số, bắt đầu bằng 0."] : null;
  $("err").textContent = loi ? loi[1] : "";
  if (loi) return $(loi[0]).focus();
  if (location.hostname !== SHOP.host) return say("Bản xem thử", "Phiếu điền đúng, nhưng bản xem thử không gửi đi.");
  // Số lượng là của cả đơn nên ghi vào ghi chú, không ghi vào từng mẫu.
  const cart = picks.map(m => ({code: "DP-" + m, name: MAU.find(x => x[0] === m)[2]}));
  if (kem || !cart.length) cart.push({code: "", name: kem ? "Mẫu tự phối: " + kem : "Đồng phục, cần tư vấn mẫu"});
  cart.forEach(c => Object.assign(c, {size: "", qty: "", price: ""}));
  const qc = ["utm_source", "utm_campaign", "utm_content"].map(k => qs.get(k)).filter(Boolean).join(" / ").slice(0, 70);
  const body = new URLSearchParams({name: v.name, phone: so, address: v.org, items: cart.map(c => `${c.code} ${c.name}`.trim()).join("\n"), cart: JSON.stringify(cart), total: "",
    note: `XIN BÁO GIÁ. Loại: ${v.kind}. Số lượng: ${v.qty || "chưa rõ"}. ${v.note}`, source: "Đồng phục HDCINO" + (qc ? ` (${qc})` : ""), page: location.href, website: $("hp").value});
  $("send").disabled = true;
  try {
    await fetch(SHOP.orderUrl, {method: "POST", mode: "no-cors", body});
    if (window.fbq) fbq("track", "Lead");
    $("f").reset(); picks = []; kem = ""; draw(); save();
    say("Đã gửi yêu cầu", `HDCINO sẽ gọi lại cho bạn. Cần gấp, bạn gọi ${SHOP.tel}.`);
  } catch (err) { say("Chưa gửi được", `Mạng đang lỗi. Bạn thử lại hoặc gọi ${SHOP.tel}.`); }
  $("send").disabled = false;
};
chonNganh(qs.get("nganh"), true);
try { const s = JSON.parse(sessionStorage.getItem(KEY)); if (s) {
  picks = s.picks.filter(m => MAU.some(x => x[0] === m)); kem = s.kem || ""; $("ten").value = s.ten || "";
  if (!NGANH[qs.get("nganh")] && AO[s.ao.loai]) ao = s.ao;
  FIELDS.forEach((i, n) => { if (s.f[n] && !(i === "kind" && NGANH[qs.get("nganh")])) $(i).value = s.f[n]; });
  $("dt").open = !!(s.f[4] || s.f[5]);
} } catch (e) {}
const ma = location.hash.match(/^#([a-z]{2}\d\d)$/); if (ma && $(ma[1])) het = true;
draw(); veThu();
if (ma && $(ma[1])) { location.hash = ""; location.hash = ma[1]; }
}

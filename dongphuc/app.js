/* Trang bán hàng đồng phục HDCINO. Sửa liên hệ ở SHOP, sửa mẫu ở MAU. */
{
const SHOP = {
  tel: "038 555 2366",
  facebook: "",   // dán link page khi có, để trống thì không hiện
  zalo: "https://zalo.me/0385552366",
  host: "kids.cabynas.com.vn", // chỉ gửi đơn thật khi chạy ở tên miền này
  orderUrl: "https://script.google.com/macros/s/AKfycbxcIXcUsGZHdy4nrIO3PFy61MyqptkElf1b5eOIaTBuzt1sdE0-Lo6ZEIz_CjGQuQLK/exec",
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
const FIT = []; // mã nào cần hiện trọn ảnh, không cắt
const $ = id => document.getElementById(id);
const FIELDS = ["name", "phone", "org", "qty", "kind", "note"], KEY = "dongphuc-phieu";
let picks = [], nhom = "";

document.querySelectorAll("[data-tel]").forEach(a => { a.href = "tel:" + SHOP.tel.replace(/\D/g, ""); a.textContent = a.dataset.tel || SHOP.tel; });
for (const [t, u] of [["Facebook", SHOP.facebook], ["Zalo", SHOP.zalo]]) if (u) { const a = document.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener"; a.textContent = t; $("lk").append(a, " "); }

$("loc").innerHTML = [["", "Tất cả"], ...Object.entries(NHOM)].map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join("");
$("mau").innerHTML = MAU.map(([m, k, t, d]) => `<li id="${m.toLowerCase()}" data-k="${k}"><div class="ph"><img${FIT.includes(m) ? ' class="fit"' : ""} src="img/${m.toLowerCase()}.webp" alt="${t}, mã ${m}" loading="lazy"></div><h3>${t}</h3><small>Mã ${m}. ${d}</small><button type="button" data-m="${m}"></button></li>`).join("");

const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({picks, f: FIELDS.map(i => $(i).value)})); } catch (e) {} };
function draw() {
  document.querySelectorAll("#loc button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === nhom));
  document.querySelectorAll("#mau li").forEach(l => { l.hidden = !!nhom && l.dataset.k !== nhom; l.style.display = l.hidden ? "none" : ""; });
  document.querySelectorAll("#mau button").forEach(b => { const on = picks.includes(b.dataset.m); b.setAttribute("aria-pressed", on); b.textContent = on ? "Đã chọn" : "Chọn mẫu"; });
  $("pick").innerHTML = picks.length ? picks.map(m => `<button type="button" data-m="${m}" aria-label="Bỏ mẫu ${m}">${m} ×</button>`).join("") : "Chưa chọn mẫu, HDCINO sẽ tư vấn cho bạn.";
  $("bb").textContent = picks.length ? `Báo giá ${picks.length} mẫu` : "Nhận báo giá";
}
const toggle = m => { picks = picks.includes(m) ? picks.filter(x => x !== m) : [...picks, m]; draw(); save(); };
$("loc").onclick = e => { const b = e.target.closest("button"); if (b) { nhom = b.dataset.k; draw(); } };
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
  if (location.hostname !== SHOP.host) return say("Bản xem thử", "Phiếu điền đúng, nhưng bản xem thử không gửi đi. Khi trang chạy trên tên miền, phiếu sẽ về bảng đơn hàng.");
  const ten = m => MAU.find(x => x[0] === m)[2];
  // Số lượng là của cả đơn nên ghi vào ghi chú, không ghi vào từng mẫu.
  const cart = (picks.length ? picks : [""]).map(m => ({code: m && "DP-" + m, name: m ? ten(m) : "Đồng phục, cần tư vấn mẫu", size: "", qty: "", price: ""}));
  const body = new URLSearchParams({name: v.name, phone: so, address: v.org, items: cart.map(c => `${c.code} ${c.name}`.trim()).join("\n"), cart: JSON.stringify(cart), total: "",
    note: `XIN BÁO GIÁ. Loại: ${v.kind}. Số lượng: ${v.qty || "chưa rõ"}. ${v.note}`, source: "Đồng phục HDCINO", page: location.href, website: $("hp").value});
  $("send").disabled = true;
  try {
    await fetch(SHOP.orderUrl, {method: "POST", mode: "no-cors", body});
    $("f").reset(); picks = []; draw(); save();
    say("Đã gửi yêu cầu", `HDCINO sẽ gọi lại cho bạn. Cần gấp, bạn gọi ${SHOP.tel}.`);
  } catch (err) { say("Chưa gửi được", `Mạng đang lỗi. Bạn thử lại hoặc gọi ${SHOP.tel}.`); }
  $("send").disabled = false;
};
try { const s = JSON.parse(sessionStorage.getItem(KEY)); if (s) { picks = s.picks.filter(m => MAU.some(x => x[0] === m)); FIELDS.forEach((i, n) => { if (s.f[n]) $(i).value = s.f[n]; }); } } catch (e) {}
draw();
if (/^#[a-z]{2}\d\d$/.test(location.hash)) { const l = $(location.hash.slice(1)); if (l) { location.hash = ""; location.hash = l.id; } }
}

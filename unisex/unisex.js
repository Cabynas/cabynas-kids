/* ====== CẤU HÌNH: sửa giá, liên hệ ở đây ====== */
const SHOP = { zalo:"0385552366", messenger:"cabynas" };
const PRICE_1 = 299000;      // 1 áo, chưa gồm ship
const PRICE_2 = 490000;      // 2 áo, miễn ship
const PRICE_MORE = 245000;   // mỗi áo từ áo thứ 3

const COLORS = {
  trang:["Trắng","#FFFFFF"], den:["Đen","#17181B"], be:["Be","#DCC7A5"],
  navy:["Xanh navy","#1E2F5C"], xanhla:["Xanh lá","#1F5A41"]
};

/* ====== SẢN PHẨM: ảnh nằm ở img/<mã>-<màu>.webp. Màu đầu tiên là ảnh hiện ở danh sách ====== */
const PRODUCTS = [
  { code:"CB007", name:"Teddy", cats:["cute","doi"], colors:["be","trang","den","navy","xanhla"] },
  { code:"CB026", name:"Cool Penguin", cats:["cute","doi"], colors:["trang","den","be","navy","xanhla"] },
  { code:"CB051", name:"Good Days Pet Summer", cats:["cute","he","doi"], colors:["den","trang","be","navy","xanhla"] },
  { code:"CB027", name:"Better Together", cats:["doi"], colors:["navy","trang","den","be","xanhla"] },
  { code:"CB049", name:"Panda Chill Day", cats:["cute","doi"], colors:["xanhla","trang","den","be","navy"] },
  { code:"CB045", name:"No Drama Just Matcha", cats:["he","doi"], colors:["be","trang","den","navy","xanhla"] },
  { code:"CB014", name:"Love Is Not What We Say", cats:["doi"], colors:["navy","trang","den","be","xanhla"] },
  { code:"CB018", name:"Coffee Chill", cats:["cute"], colors:["xanhla","den","navy"] },
  { code:"CB023", name:"Summer Life", cats:["he"], colors:["trang","den","be","navy","xanhla"] },
  { code:"CB001", name:"Family Is Strength", cats:["doi"], colors:["den","trang","navy","xanhla"] },
  { code:"CB019", name:"White Bunny", cats:["cute","doi"], colors:["den"] },
  { code:"CB041", name:"Surf Monkey", cats:["he","cute","doi"], colors:["xanhla","trang","den","be","navy"] },
  { code:"CB013", name:"Beyond The Ordinary", cats:["catinh"], colors:["den","trang","navy"] },
  { code:"CB030", name:"Star Buddies", cats:["cute","doi"], colors:["trang","den","be","navy","xanhla"] },
  { code:"CB021", name:"Headphone", cats:["catinh"], colors:["be","trang","den","navy","xanhla"] },
  { code:"CB020", name:"Hand In Hand", cats:["doi"], colors:["navy","trang"] },
  { code:"CB038", name:"Sun Sea and Cocktails", cats:["he","doi"], colors:["den","trang","be","navy","xanhla"] },
  { code:"CB040", name:"Cool Pup", cats:["cute"], colors:["navy","trang","den","be","xanhla"] },
  { code:"CB032", name:"Siempre Juntos", cats:["doi"], colors:["trang","den","be","navy","xanhla"] },
  { code:"CB010", name:"Sky", cats:["catinh"], colors:["den","trang","be","navy","xanhla"] },
  { code:"CB022", name:"Compass", cats:["catinh"], colors:["trang"] },
  { code:"CB031", name:"Mystic Eyes", cats:["catinh","doi"], colors:["be","trang","den","navy","xanhla"] }
];

/* ====== BẢNG SIZE ====== */
const SIZES = [
  { s:"S",   kg:"dưới 60",  max:60,  cao:160, d:66, n:49, t:22 },
  { s:"M",   kg:"60–75",    max:75,  cao:170, d:69, n:52, t:23 },
  { s:"L",   kg:"70–80",    max:80,  cao:180, d:72, n:55, t:24 },
  { s:"XL",  kg:"80–90",    max:90,  cao:185, d:75, n:58, t:25 },
  { s:"XXL", kg:"90–110",   max:110, cao:195, d:78, n:61, t:26 }
];

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const vnd = n => n.toLocaleString("vi-VN") + "đ";
const img = (p,c) => `img/${p.code.toLowerCase()}-${c}.webp`;
const byCode = code => PRODUCTS.find(p => p.code === code);
let toastT;
function toast(t){ const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2400); }

/* ====== Danh sách áo ====== */
let filter = "all", query = "";
const LABEL = { all:"Tất cả", doi:"Áo đôi", cute:"Dễ thương", catinh:"Cá tính", he:"Mùa hè" };
const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
function card(p){
  const c = p.colors[0];
  return `<article class="card" data-code="${p.code}" data-color="${c}">
    <button class="pic" data-qv="${p.code}" aria-label="Xem áo ${esc(p.name)}"><img src="${img(p,c)}" width="800" height="1000" alt="Áo ${esc(p.name)} màu ${COLORS[c][0].toLowerCase()}" loading="lazy"></button>
    <div class="info"><h3><button data-qv="${p.code}">${esc(p.name)}</button></h3><p class="meta">${p.code}, ${p.colors.length} màu</p>
    <div class="dots-c">${p.colors.map((k,i) => `<button data-dot="${k}" class="${i?"":"on"}" aria-label="Xem màu ${COLORS[k][0].toLowerCase()}"><i style="background:${COLORS[k][1]}"></i></button>`).join("")}</div></div></article>`;
}
function render(){
  const q = plain(query.trim());
  const list = PRODUCTS.filter(p => (filter === "all" || p.cats.includes(filter)) && (!q || plain(`${p.code} ${p.name}`).includes(q)));
  $("#grid").innerHTML = list.map(card).join("");
  $("#empty").hidden = list.length > 0;
  $("#shopTitle").textContent = `${LABEL[filter]}: ${list.length} mẫu, giá như nhau ${vnd(PRICE_1)}/áo, 2 áo ${vnd(PRICE_2)}`;
  document.querySelectorAll("#tabs button").forEach(b => { const on = b.dataset.filter === filter; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
}
$("#searchInput").oninput = e => { query = e.target.value; filter = "all"; render(); };
$("#menuBtn").onclick = () => $("#nav").classList.toggle("on");

document.addEventListener("click", e => {
  const f = e.target.closest("[data-filter]");
  if (f){ filter = f.dataset.filter; query = ""; $("#searchInput").value = ""; render(); }
  if (e.target.closest("#nav a") || !e.target.closest("#nav,#menuBtn")) $("#nav").classList.remove("on");
  const dot = e.target.closest("[data-dot]");
  if (dot){
    const el = dot.closest(".card"), p = byCode(el.dataset.code), c = dot.dataset.dot, im = el.querySelector("img");
    el.dataset.color = c; im.src = img(p,c); im.alt = `Áo ${p.name} màu ${COLORS[c][0].toLowerCase()}`;
    el.querySelectorAll("[data-dot]").forEach(b => b.classList.toggle("on", b === dot));
    return;
  }
  const qv = e.target.closest("[data-qv]");
  if (qv) openQV(qv.dataset.qv, qv.closest(".card")?.dataset.color);
  if (e.target.closest("[data-close]") || e.target.id === "modal") closeQV();
});
document.addEventListener("keydown", e => { if (e.key === "Escape"){ if (!$("#modal").hidden) closeQV(); else closeCart(); } });

/* ====== Chi tiết áo ====== */
let fitSize = null, lastFocus = null;
function openQV(code, color){
  const p = byCode(code); if (!p) return;
  let c = p.colors.includes(color) ? color : p.colors[0], size = fitSize, qty = 1;
  if ($("#modal").hidden) lastFocus = document.activeElement;
  $("#qv").innerHTML = `<div class="pic"><img id="qvImg" src="${img(p,c)}" width="800" height="1000" alt=""></div>
    <div class="d"><span class="code">${p.code}</span><h3>${esc(p.name)}</h3><div class="price"><b>${vnd(PRICE_1)}</b></div>
    <p class="desc">2 áo bất kỳ ${vnd(PRICE_2)}, miễn phí ship. Cotton 250GSM, form rộng unisex, hình in mặt trước, lưng trơn.</p>
    <div class="opt"><label>Màu</label><div class="cols">${p.colors.map(k => `<button data-c="${k}"><i style="background:${COLORS[k][1]}"></i>${COLORS[k][0]}</button>`).join("")}</div></div>
    <div class="opt"><label>Size <b id="sizeHint"></b></label><div class="sizes">${SIZES.map(z => `<button data-s="${z.s}">${z.s}</button>`).join("")}</div></div>
    <div class="opt"><label>Số lượng</label><div class="qty"><button data-q="-1" aria-label="Bớt một áo">−</button><input id="qvQty" value="1" inputmode="numeric" aria-label="Số lượng"><button data-q="1" aria-label="Thêm một áo">+</button></div></div>
    <div class="acts"><button class="btn" id="addBtn">Thêm vào giỏ</button></div>
    <p class="perk">Kiểm hàng trước khi nhận. Đổi trả trong 7 ngày.</p></div>`;
  const box = $("#qv"), inp = $("#qvQty");
  const draw = () => {
    $("#qvImg").src = img(p,c); $("#qvImg").alt = `Áo ${p.name} màu ${COLORS[c][0].toLowerCase()}`;
    box.querySelectorAll("[data-c]").forEach(b => { b.classList.toggle("on", b.dataset.c === c); b.setAttribute("aria-pressed", b.dataset.c === c); });
    box.querySelectorAll("[data-s]").forEach(b => { b.classList.toggle("on", b.dataset.s === size); b.setAttribute("aria-pressed", b.dataset.s === size); });
    const z = SIZES.find(x => x.s === size); $("#sizeHint").textContent = z ? `${z.kg}kg, cao dưới ${(z.cao/100).toFixed(2).replace(".","m")}` : "";
  };
  const readQty = () => Math.min(50, Math.max(1, parseInt(inp.value) || 1));
  box.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { c = b.dataset.c; draw(); });
  box.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { size = b.dataset.s; draw(); });
  box.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { inp.value = Math.min(50, Math.max(1, readQty() + +b.dataset.q)); });
  $("#addBtn").onclick = () => {
    if (!size){ toast("Bạn chọn size giúp shop nhé"); return; }
    qty = readQty(); addCart(p.code, c, size, qty); closeQV(); openCart();
  };
  draw(); $("#modal").hidden = false; document.body.style.overflow = "hidden"; $("#modal .close").focus();
  history.replaceState(null, "", "#" + p.code);
}
function closeQV(){
  if ($("#modal").hidden) return;
  $("#modal").hidden = true; document.body.style.overflow = "";
  history.replaceState(null, "", location.pathname + location.search); lastFocus?.focus?.({preventScroll:true});
}

/* ====== Tìm size ====== */
$("#sizeRows").innerHTML = SIZES.map(z => `<tr data-row="${z.s}"><td><b>${z.s}</b></td><td>${z.kg} kg</td><td>${(z.cao/100).toFixed(2).replace(".","m")}</td><td>${z.d}</td><td>${z.n}</td><td>${z.t}</td></tr>`).join("");
function suggest(h,w){ return SIZES.find(z => w <= z.max && h < z.cao) || null; }
$("#fit").oninput = () => {
  const h = +$("#fitH").value, w = +$("#fitW").value, ok = h >= 130 && h <= 210 && w >= 30 && w <= 150;
  const z = ok ? suggest(h,w) : null; fitSize = z ? z.s : null;
  $("#fitOut").innerHTML = !ok ? "Nhập chiều cao và cân nặng để xem size gợi ý." : z ? `Bạn hợp <b>size ${z.s}</b>. Thích mặc rộng hơn thì lấy lên một size.` : "Số đo này vượt bảng size. Bạn nhắn shop để được tư vấn.";
  document.querySelectorAll("[data-row]").forEach(r => r.classList.toggle("hit", r.dataset.row === fitSize));
};
$("#fit").onsubmit = e => e.preventDefault();

/* ====== Giỏ hàng (tách riêng với giỏ Cabynas Kids) ====== */
const KEY = "cbu_cart";
let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY) || "[]").filter(i => byCode(i.code)?.colors.includes(i.color) && SIZES.some(z => z.s === i.size) && i.qty > 0); } catch(e){ cart = []; }
let sentMsg = null, form = { name:"", phone:"", addr:"", note:"" };
const count = () => cart.reduce((s,i) => s + i.qty, 0);
const total = n => n < 1 ? 0 : n === 1 ? PRICE_1 : PRICE_2 + (n-2) * PRICE_MORE;
function save(){ try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch(e){} sentMsg = null; drawCart(); }
function addCart(code, color, size, qty){
  const f = cart.find(i => i.code === code && i.color === color && i.size === size);
  f ? f.qty += qty : cart.push({code, color, size, qty}); save();
}
function drawCart(){
  const n = count(); $("#cartCount").textContent = n;
  const body = $("#cartBody"), foot = $("#cartFoot");
  if (!n){ body.innerHTML = `<p class="empty">Giỏ đang trống. Chọn 2 áo bất kỳ để được giá ${vnd(PRICE_2)}, miễn phí ship.</p>`; foot.innerHTML = ""; return; }
  if (sentMsg){
    body.innerHTML = `<h4>Còn một bước: gửi đơn cho shop</h4><p>Nội dung đơn ở dưới. Bấm Messenger hoặc Zalo, dán vào khung chat nếu chưa có sẵn, rồi bấm gửi. Shop nhận được tin mới tính là đã đặt.</p><pre class="msg" id="msg">${esc(sentMsg)}</pre>`;
    foot.innerHTML = `<div class="stack"><a class="btn" href="https://m.me/${SHOP.messenger}?text=${encodeURIComponent(sentMsg)}" target="_blank" rel="noopener">Gửi qua Messenger</a>
      <a class="btn b-zalo" href="https://zalo.me/${SHOP.zalo}" target="_blank" rel="noopener">Gửi qua Zalo</a>
      <button class="btn ghost" id="copyBtn">Chép lại nội dung đơn</button><button class="btn ghost" id="backBtn">Sửa đơn</button><button class="btn ghost" id="doneBtn">Đã gửi, xoá giỏ hàng</button></div>`;
    $("#copyBtn").onclick = () => copy(sentMsg);
    $("#backBtn").onclick = () => { sentMsg = null; drawCart(); };
    $("#doneBtn").onclick = () => { cart = []; save(); closeCart(); toast("Cảm ơn bạn. Shop sẽ nhắn lại để xác nhận đơn."); };
    return;
  }
  body.innerHTML = cart.map((i,k) => { const p = byCode(i.code); return `<div class="ci-row"><div class="thumb"><img src="${img(p,i.color)}" alt=""></div>
    <div><h5>${esc(p.name)}</h5><small>${p.code}, ${COLORS[i.color][0]}, size ${i.size}</small><br><span class="stepper"><button data-step="-1" data-k="${k}" aria-label="Bớt một áo">−</button><span>${i.qty}</span><button data-step="1" data-k="${k}" aria-label="Thêm một áo">+</button></span></div>
    <button class="rm" data-rm="${k}" aria-label="Xoá ${esc(p.name)} khỏi giỏ">×</button></div>`; }).join("");
  foot.innerHTML = `<p class="deal-note">${n === 1 ? `Thêm 1 áo bất kỳ: 2 áo chỉ ${vnd(PRICE_2)} và miễn phí ship` : `${n} áo, được miễn phí ship`}</p>
    <div class="total"><span>${n === 1 ? "Tiền áo (chưa gồm ship)" : "Thanh toán"}</span><span>${vnd(total(n))}</span></div>
    <form class="form" id="orderForm"><label>Tên người nhận<input name="name" autocomplete="name" required maxlength="60"></label>
      <label>Số điện thoại<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label>
      <label>Địa chỉ nhận hàng<input name="addr" autocomplete="street-address" required maxlength="200" placeholder="Số nhà, đường, xã/phường, tỉnh"></label>
      <label>Ghi chú (nếu có)<input name="note" maxlength="150"></label>
      <button class="btn" type="submit">Tạo đơn để gửi shop</button></form>`;
  const f = $("#orderForm");
  Object.keys(form).forEach(k => f.elements[k].value = form[k]);
  f.oninput = e => { form[e.target.name] = e.target.value; e.target.setCustomValidity(""); };
  f.onsubmit = e => {
    e.preventDefault();
    const phone = form.phone.replace(/[ .\-]/g,"").replace(/^\+?84/,"0");
    if (!/^0\d{9}$/.test(phone)){ const el = f.elements.phone; el.setCustomValidity("Số điện thoại cần đủ 10 số, bắt đầu bằng số 0"); el.reportValidity(); return; }
    sentMsg = orderMessage({...form, phone}); drawCart(); copy(sentMsg);
  };
}
/* Mẫu tin này khớp ô "Chốt đơn nhanh" trong app CABYNAS quản lý: dán vào là tự tách tên, số, địa chỉ, áo.
   Mỗi dòng áo để tên mẫu TRƯỚC mã; ghi chú nằm cùng dòng địa chỉ. Đừng đổi thứ tự. */
function orderMessage(o){
  const one = s => s.replace(/\s+/g," ").trim(), n = count();
  const lines = cart.map(i => `${byCode(i.code).name}: ${i.code} ${COLORS[i.color][0]} ${i.size} x${i.qty}`);
  return [`ĐƠN ÁO UNISEX TỪ WEB`, `Tên: ${one(o.name)}`, `SĐT: ${o.phone}`, `Địa chỉ: ${one(o.addr)}${one(o.note) ? ` (Ghi chú: ${one(o.note)})` : ""}`, ...lines,
    n === 1 ? `Thanh toán: ${vnd(total(n))} + phí ship` : `Thanh toán: ${vnd(total(n))}, miễn phí ship`].join("\n");
}
async function copy(t){ try { await navigator.clipboard.writeText(t); toast("Đã chép nội dung đơn"); } catch(e){ toast("Bạn bôi đen nội dung đơn để chép nhé"); } }
$("#cartBody").addEventListener("click", e => {
  const r = e.target.closest("[data-rm]"), s = e.target.closest("[data-step]");
  if (r){ cart.splice(+r.dataset.rm, 1); save(); }
  if (s){ const i = cart[+s.dataset.k]; i.qty += +s.dataset.step; if (i.qty < 1) cart.splice(+s.dataset.k, 1); save(); }
});
function openCart(){ const d = $("#drawer"); d.inert = false; d.classList.add("on"); $("#overlay").hidden = false; $("#closeCart").focus(); }
function closeCart(){ const d = $("#drawer"); if (!d.classList.contains("on")) return; d.classList.remove("on"); d.inert = true; $("#overlay").hidden = true; $("#cartBtn").focus({preventScroll:true}); }
$("#cartBtn").onclick = openCart; $("#overlay").onclick = closeCart; $("#closeCart").onclick = closeCart;

render(); drawCart();

/* Link thẳng tới mẫu, dùng cho quảng cáo: /unisex/#CB027 */
function openFromHash(){ const h = decodeURIComponent(location.hash.slice(1)).replace(/[\s-]/g,"").toUpperCase(); if (byCode(h)) openQV(h); }
openFromHash(); window.addEventListener("hashchange", openFromHash);

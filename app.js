/* ====== CẤU HÌNH SHOP: sửa ở đây ====== */
const SHOP = {
  phone: "0385552366",              // TODO: số hotline/Zalo thật
  zalo: "0385552366",               // TODO: số Zalo thật
  messenger: "https://m.me/61597995712659",
  orderUrl: "https://script.google.com/macros/s/AKfycbxcIXcUsGZHdy4nrIO3PFy61MyqptkElf1b5eOIaTBuzt1sdE0-Lo6ZEIz_CjGQuQLK/exec",                     // link Apps Script nhận đơn -> Google Sheet "Data Cabynas Kids", tab Web
};

/* Nguồn khách: lưu lần đầu vào web (utm/fbclid/referrer) để biết đơn từ ads, page hay vào thẳng */
(function(){ try{ if(sessionStorage.getItem("cbk_src")) return; const q=new URLSearchParams(location.search); let s=q.get("utm_source")?[q.get("utm_source"),q.get("utm_medium"),q.get("utm_campaign")].filter(Boolean).join(" / "):q.get("fbclid")?"facebook (ads/bài viết)":document.referrer?(/facebook|fb\.|messenger/i.test(document.referrer)?"facebook":new URL(document.referrer).hostname):"vào thẳng web"; sessionStorage.setItem("cbk_src", s); }catch(e){} })();

/* ====== SẢN PHẨM (VÍ DỤ – thay bằng hàng thật) ======
   cats: girl | boy | baby | tet | new | sale | acc
   shape: tee | dress | set | romper | jacket | aodai | pants | hoodie | bag | bow */
const PRODUCTS = [
  // Áo dài Tết thật (ảnh Liena's Closet, Cabynas Kids là đại lý). price:null = "Liên hệ"
  {id:118, code:"BDPR 20", alias:"BD01", name:"Body Velvet Petal", price:259000, cats:["hot","new","baby","tet"], shape:"romper", colors:["#7A1230","#F6EEE4"], bg:"#F6EEE4", imgs:["assets/products/body-velvet-petal-1.jpg","assets/products/body-velvet-petal-2.jpg","assets/products/body-velvet-petal-3.jpg"], colorOpts:[{n:"Tay trắng",code:"BDPR T20",hex:"#F6EEE4",img:"assets/products/body-velvet-petal-1.jpg"},{n:"Tay đỏ",code:"BDPR D20",hex:"#7A1230",img:"assets/products/body-velvet-petal-2.jpg"}], sizes:["S1","S2","S3"], desc:"Body liền thân cho bé 6 tháng–3 tuổi. Ren hoa phối voan tơ, cổ sen nhung đỏ đô viền ren, quần ren hoa đỏ đô. Có 2 màu, phân biệt theo màu tay áo: tay trắng (mã BDPR T20) hoặc tay đỏ đô (mã BDPR D20); quần ren đỏ đô ở cả 2 màu. Sản xuất tại Việt Nam. Hợp diện Tết, lễ hội, mềm mại, dễ mặc. Size S1: 5–7kg (6–12 tháng), size S2: 7–9kg (1–2 tuổi), size S3: 9–11kg (2–3 tuổi)."},
  {id:120, code:"ADAC 06", alias:"CKAD06", name:"Áo dài An Chi", price:659000, price2:799000, cats:["girl","tet","new","hot"], shape:"aodai", colors:["#F3E6D6","#F2B8C6"], bg:"#F8EFE6", imgs:["assets/products/an-chi-1.jpg","assets/products/an-chi-2.jpg","assets/products/an-chi-3.jpg","assets/products/an-chi-4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài ren thêu hoa màu kem dịu ngọt, điểm nút thắt hồng và ngọc trai. Kèm quần hồng ống rộng. Bé diện Tết, chụp ảnh, đi chúc Tết đều xinh."},
  {id:119, code:"ADUK 19", alias:"CKAD19", name:"Áo dài Uyển Khuê", price:699000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#8E1520","#FFFFFF"], bg:"#F1DFDB", imgs:["assets/products/uyen-khue-c1.jpg","assets/products/uyen-khue-c2.jpg","assets/products/uyen-khue-c3.jpg","assets/products/uyen-khue-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài nhung đỏ đô đính hoa trắng nổi 3D, cổ đứng cài nút thắt hoa, kèm quần và túi rút nhung dây ren trắng. Nhung dày dặn giữ ấm nhẹ, hợp tiết trời se lạnh dịp Tết, lên ảnh sang trọng."},
  {id:107, code:"ADNC 03", alias:"CKAD03", name:"Áo dài Nguyệt Cầm", price:459000, price2:659000, cats:["girl","tet","new","hot"], shape:"aodai", colors:["#D46A9A","#F6D3E2"], bg:"#F7E4EC", imgs:["assets/products/nguyet-cam-c1.jpg","assets/products/nguyet-cam-c2.jpg","assets/products/nguyet-cam-c3.jpg","assets/products/nguyet-cam-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài 2 lớp: thân trong gấm hoa hồng đậm, áo ngoài voan hồng mỏng nhẹ tay loe, cúc hoa kết đính ngọc. Kèm quần lụa hồng nhạt. Bé mặc chụp ảnh Tết, đi chúc Tết đều xinh."},
  {id:101, code:"ADDH 02", alias:"CKAD02", name:"Áo dài Đan Hy (mẹ & bé)", price:459000, price2:659000, cats:["girl","tet","new","hot","mom"], shape:"aodai", colors:["#8E1B24"], bg:"#F3E6DC", imgs:["assets/products/dan-hy-c1.jpg","assets/products/dan-hy-c2.jpg","assets/products/dan-hy-c3.jpg","assets/products/dan-hy-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Vải phối tơ đỏ đô, cúc hoa tết thủ công, tay loe mềm. Có mẫu đôi mẹ và bé mặc chụp ảnh Tết rất ăn ý. Giá trên là áo của bé; áo mẹ nhắn shop báo giá."},
  {id:106, code:"ADHY 05", alias:"CKAD01", name:"Áo dài Hoàng Yến", price:599000, price2:799000, cats:["girl","tet","new","mom"], shape:"aodai", colors:["#D9472B"], bg:"#F6E3DA", imgs:["assets/products/hoang-yen-c1.jpg","assets/products/hoang-yen-c2.jpg","assets/products/hoang-yen-c3.jpg","assets/products/hoang-yen-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài Tết họa tiết hoa đỏ cam rực rỡ, có mẫu đôi mẹ và bé. Giá trên là áo của bé; áo mẹ nhắn shop báo giá."},
  {id:102, code:"ADVT 01", alias:"CKAD05", name:"Áo dài Vân Tường", price:599000, price2:759000, cats:["girl","tet","new","hot"], shape:"aodai", colors:["#F4B6C2"], bg:"#F7E9EC", imgs:["assets/products/van-tuong-c1.jpg","assets/products/van-tuong-c2.jpg","assets/products/van-tuong-c3.jpg","assets/products/van-tuong-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Vải tơ hoa thêu màu hồng phấn, tà nhẹ, thêu hoa tinh tế."},
  {id:103, code:"ADLK 16", alias:"CKAD16", name:"Áo dài Lam Kỳ", price:599000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#8FA35A"], bg:"#E8EEDD", imgs:["assets/products/lam-ky-c1.jpg","assets/products/lam-ky-c2.jpg","assets/products/lam-ky-c3.jpg","assets/products/lam-ky-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài xanh cốm in hoa, kèm túi xinh."},
  {id:108, code:"ADNL 04", alias:"CKAD04", name:"Áo dài Nhã Lam", price:459000, price2:659000, cats:["girl","tet","new"], shape:"aodai", colors:["#DDEBDD"], bg:"#EEF4EC", imgs:["assets/products/nha-lam-c1.jpg","assets/products/nha-lam-c2.jpg","assets/products/nha-lam-c3.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài voan thêu hoa nổi màu xanh bạc hà nhạt, đính sequin nhẹ, kèm quần ánh bạc. Nhẹ nhàng, thanh lịch."},
  {id:109, code:"ADMC 07", alias:"CKAD07", name:"Áo dài Mạn Châu", price:659000, price2:759000, cats:["girl","tet","new"], shape:"aodai", colors:["#F3D9B5"], bg:"#F8EEE2", imgs:["assets/products/man-chau-c1.jpg","assets/products/man-chau-c2.jpg","assets/products/man-chau-c3.jpg","assets/products/man-chau-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài 2 lớp: áo ngoài voan hoa vàng pha xanh nhạt tay loe, thân trong trắng, cúc ngọc trai. Kèm quần hồng."},
  {id:110, code:"ADUC 08", alias:"CKAD08", name:"Áo dài Uyển Chi", price:599000, price2:759000, cats:["girl","tet","new"], shape:"aodai", colors:["#9E1B22"], bg:"#F3E1DC", imgs:["assets/products/uyen-chi-c1.jpg","assets/products/uyen-chi-c2.jpg","assets/products/uyen-chi-c3.jpg","assets/products/uyen-chi-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài voan đỏ đô thêu bướm và hoa trắng, cúc tết đỏ, tay loe. Kèm quần lụa đỏ."},
  {id:111, code:"ADVC 09", alias:"CKAD09", name:"Áo dài Vĩ Cầm", price:599000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#8E1520"], bg:"#F1DFDB", imgs:["assets/products/vi-cam-c1.jpg","assets/products/vi-cam-c2.jpg","assets/products/vi-cam-c3.jpg","assets/products/vi-cam-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài nhung đỏ đính kim sa lấp lánh, cổ đứng, cài trâm hoa sen. Kèm quần đỏ."},
  {id:112, code:"ADYL 10", alias:"CKAD10", name:"Áo dài Ý Lan", price:599000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#A3172B"], bg:"#F4E2DE", imgs:["assets/products/y-lan-c1.jpg","assets/products/y-lan-c2.jpg","assets/products/y-lan-c3.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài đỏ thêu hoa sequin nhiều màu hồng, vàng, kem. Tay loe viền đỏ, kèm quần đỏ."},
  {id:113, code:"ADHT 11", alias:"CKAD11", name:"Áo dài Hồng Tước", price:599000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#7E1420"], bg:"#EFDCD8", imgs:["assets/products/hong-tuoc-c1.jpg","assets/products/hong-tuoc-c2.jpg","assets/products/hong-tuoc-c3.jpg","assets/products/hong-tuoc-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài nhung đỏ thêu hoa và họa tiết rồng, cúc tết dây đỏ, tua rua trang trí."},
  {id:114, code:"ADTK 12", alias:"CKAD12", name:"Áo dài Thanh Kim", price:599000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#F2C9BE"], bg:"#F8ECE8", imgs:["assets/products/thanh-kim-c1.jpg","assets/products/thanh-kim-c2.jpg","assets/products/thanh-kim-c3.jpg","assets/products/thanh-kim-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài hồng phấn thêu hoa sequin nổi, cổ bèo nhỏ, tay loe. Kèm quần hồng."},
  {id:115, code:"ADTL 13", alias:"CKAD13", name:"Áo dài Thanh Lam", price:599000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#F3E4D3"], bg:"#F8F1E8", imgs:["assets/products/thanh-lam-c1.jpg","assets/products/thanh-lam-c2.jpg","assets/products/thanh-lam-c3.jpg","assets/products/thanh-lam-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài trắng kem phủ kim sa lấp lánh, viền hồng, cài nơ tua rua hồng."},
  {id:116, code:"ADCT 14", alias:"CKAD14", name:"Áo dài Cẩm Tú", price:599000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#C9707A"], bg:"#F4E3E3", imgs:["assets/products/cam-tu-c1.jpg","assets/products/cam-tu-c2.jpg","assets/products/cam-tu-c3.jpg","assets/products/cam-tu-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài hồng đất phủ kim sa lấp lánh, cổ đứng, cài trâm chuồn chuồn. Kèm quần hồng nhạt."},
  {id:117, code:"ADPQ 15", alias:"CKAD15", name:"Áo dài Phú Quý", price:599000, price2:799000, cats:["girl","tet","new"], shape:"aodai", colors:["#B5121B"], bg:"#F3DEDA", imgs:["assets/products/phu-quy-c1.jpg","assets/products/phu-quy-c2.jpg","assets/products/phu-quy-c3.jpg","assets/products/phu-quy-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài nhung đỏ thêu hoa trắng nổi, cổ đứng, cài trâm hoa sen. Kèm quần đỏ."},
  {id:104, code:"ADDY 17", alias:"CKAD17", name:"Áo dài Đào Yến", price:599000, price2:799000, cats:["girl","tet"], shape:"aodai", colors:["#E9A6A6"], bg:"#F5E4E2", imgs:["assets/products/dao-yen-1.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài hồng đào, dáng suông dễ mặc cho bé."},
  {id:105, code:"ADTK 18", alias:"CKAD18", name:"Áo dài Tư Kỳ", price:599000, price2:799000, cats:["girl","tet"], shape:"aodai", colors:["#7A1C22"], bg:"#EFE0DA", imgs:["assets/products/tu-ky-1.jpg","assets/products/tu-ky-c2.jpg","assets/products/tu-ky-c3.jpg","assets/products/tu-ky-c4.jpg"], sizes:["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10"], desc:"Áo dài nhung đỏ đô họa tiết vàng, sang và ấm cho ngày Tết."},
];

const CATS = [
  {key:"hot", name:"Mẫu nổi bật", img:"assets/products/nguyet-cam-c1.jpg"},
  {key:"tet", name:"Áo dài Tết", img:"assets/products/hoang-yen-c1.jpg"},
  {key:"mom", name:"Đồ đôi mẹ & bé", img:"assets/products/dan-hy-c2.jpg"},
  {key:"girl", name:"Bé gái", img:"assets/products/van-tuong-c1.jpg"},
  {key:"new", name:"Hàng mới", img:"assets/products/uyen-khue-c1.jpg"},
];
const LABEL = {all:"Tất cả sản phẩm", hot:"Mẫu nổi bật", mom:"Đồ đôi mẹ & bé", new:"Hàng mới về", girl:"Thời trang bé gái", boy:"Thời trang bé trai", baby:"Đồ sơ sinh", tet:"Đồ Tết cho bé", sale:"Đang giảm giá", acc:"Phụ kiện xinh"};

/* ====== Hình minh họa quần áo (thay bằng ảnh thật sau) ====== */
function art(shape, c1, c2 = "#fff") {
  const s = {
    tee:`<path d="M30 22 45 14h30l15 8 14 20-16 9-6-8v57H38V43l-6 8-16-9z" fill="${c1}"/><path d="M48 14a12 10 0 0 0 24 0" fill="#fff" opacity=".8"/><circle cx="52" cy="58" r="3" fill="${c2}"/><circle cx="68" cy="58" r="3" fill="${c2}"/><path d="M50 68q10 9 20 0" stroke="${c2}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    dress:`<path d="M44 12h8l8 8 8-8h8v26l30 70H14l30-70z" fill="${c1}"/><rect x="44" y="36" width="32" height="7" fill="${c2}"/><path d="M60 36l-9-6v12zM60 36l9-6v12z" fill="${c2}"/><circle cx="40" cy="80" r="3" fill="#fff" opacity=".7"/><circle cx="70" cy="90" r="3" fill="#fff" opacity=".7"/><circle cx="82" cy="72" r="3" fill="#fff" opacity=".7"/>`,
    set:`<path d="M32 12 46 6h28l14 6 12 18-14 8-4-6v30H38V32l-4 6-14-8z" fill="${c1}"/><path d="M38 68h44l4 46H64l-4-30-4 30H34z" fill="${c2}"/><path d="M48 32q4-6 8 0 4 6 8 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="60" cy="46" r="6" fill="#fff" opacity=".8"/>`,
    romper:`<path d="M34 16 48 10h24l14 6 10 16-12 8-4-6v44l-14 26h-8l-6-14-6 14h-8L34 78V34l-4 6-12-8z" fill="${c1}"/><path d="M50 10a10 8 0 0 0 20 0" fill="${c2}"/><circle cx="60" cy="40" r="2.5" fill="${c2}"/><circle cx="60" cy="52" r="2.5" fill="${c2}"/><circle cx="60" cy="64" r="2.5" fill="${c2}"/>`,
    jacket:`<path d="M30 16 46 8h28l16 8 12 22-14 8-4-8v66H36V38l-4 8-14-8z" fill="${c1}"/><path d="M60 14v96" stroke="${c2}" stroke-width="3"/><path d="M36 40h48M36 60h48M36 80h48M36 100h48" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M46 8q14 14 28 0" fill="none" stroke="${c2}" stroke-width="3"/>`,
    aodai:`<path d="M42 10h36l10 10 16 26-12 6-10-14v74H38V38L28 52l-12-6 16-26z" fill="${c1}"/><path d="M50 10q10 8 20 0v6q-10 6-20 0z" fill="${c2}"/><path d="M60 16 72 32" stroke="${c2}" stroke-width="3"/><circle cx="56" cy="58" r="7" fill="${c2}" opacity=".9"/><circle cx="68" cy="80" r="5" fill="${c2}" opacity=".7"/><circle cx="50" cy="94" r="4" fill="${c2}" opacity=".6"/>`,
    pants:`<path d="M36 12h48l6 100H66l-6-62-6 62H30z" fill="${c1}"/><rect x="36" y="12" width="48" height="10" fill="${c2}"/><path d="M58 22v8M62 22v8" stroke="#fff" stroke-width="2"/>`,
    bag:`<path d="M40 30q20-26 40 0" stroke="${c2}" stroke-width="5" fill="none"/><rect x="28" y="40" width="64" height="56" rx="22" fill="${c1}"/><circle cx="50" cy="62" r="3" fill="${c2}"/><circle cx="70" cy="62" r="3" fill="${c2}"/><path d="M54 74q6 6 12 0" stroke="${c2}" stroke-width="3" fill="none"/>`,
    bow:`<path d="M60 60 22 36v48zM60 60l38-24v48z" fill="${c1}"/><circle cx="60" cy="60" r="11" fill="${c2}"/>`,
    hoodie:`<path d="M30 30 44 22h32l14 8 12 22-14 8-4-8v54H36V52l-4 8-14-8z" fill="${c1}"/><path d="M42 24q18-26 36 0-18 12-36 0z" fill="${c1}" stroke="${c2}" stroke-width="3"/><circle cx="42" cy="12" r="7" fill="${c1}"/><circle cx="78" cy="12" r="7" fill="${c1}"/><rect x="44" y="78" width="32" height="16" rx="6" fill="${c2}" opacity=".8"/>`,
  }[shape];
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`;
}

/* ====== Tiện ích ====== */
const $ = s => document.querySelector(s);
const vnd = n => n == null ? "Liên hệ" : n.toLocaleString("vi-VN") + "đ";
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(t){ const el=$("#toast"); el.textContent=t; el.classList.add("on"); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove("on"),2200); }

/* ====== Banner: chấm màu đổi mẫu (giống web Liena) ====== */
const HERO = ["ADNC 03","ADDH 02","ADHY 05","ADVT 01","ADMC 07","ADUC 08","ADPQ 15","ADLK 16","ADCT 14"].map(c=>PRODUCTS.find(p=>p.code===c)).filter(Boolean);
let cur = 0, timer;
$("#swatches").innerHTML = HERO.map((p,i)=>`<button style="background:${p.colors[0]}" aria-label="${esc(p.name)}" data-sw="${i}"></button>`).join("");
HERO.forEach(p=>{ const i=new Image(); i.src=p.imgs[0]; });
function show(i, user){
  cur=(i+HERO.length)%HERO.length; const p=HERO[cur], img=$("#heroImg");
  img.classList.add("out"); setTimeout(()=>{ img.src=p.imgs[0]; img.alt=p.name; img.classList.remove("out"); },220);
  document.querySelectorAll("#swatches button").forEach((b,k)=>b.classList.toggle("on",k===cur));
  const n=$("#swName"); n.textContent=`${p.name} · ${p.code}`; n.href="#"+p.code.replace(" ","");
  if(user){ clearInterval(timer); timer=setInterval(()=>show(cur+1),5000); }
}
$("#swatches").addEventListener("click",e=>{ const b=e.target.closest("[data-sw]"); if(b) show(+b.dataset.sw,true); });
$("#swName").addEventListener("click",e=>{ e.preventDefault(); openQV(HERO[cur].id); });
show(0); timer = setInterval(() => show(cur + 1), 5000);

/* ====== Danh mục ====== */
$("#cats").innerHTML = CATS.map(c => `<div class="cat" data-go="${c.key}"><div class="ci photo"><img src="${c.img}" alt="${c.name}" loading="lazy"></div><p>${c.name}</p></div>`).join("");

/* ====== Lưới sản phẩm ====== */
let filter = "all", query = "", shown = 8;
const pic = (p, cls="") => p.imgs ? `<img class="ph ${cls}" src="${p.imgs[0]}" alt="${esc(p.name)}" loading="lazy">` : art(p.shape,p.colors[0],p.colors[1]||"#fff");
function card(p){
    const tag = p.cats.includes("hot") ? `<span class="tag sale">Nổi bật</span>` : p.cats.includes("tet") && p.imgs ? `<span class="tag sale">Tết 2027</span>` : p.old ? `<span class="tag sale">-${Math.round((1-p.price/p.old)*100)}%</span>` : p.cats.includes("new") ? `<span class="tag new">Mới</span>` : "";
    return `<article class="card"><div class="pic${p.imgs?" photo":""}" data-qv="${p.id}" style="background:${p.bg}">${tag}${pic(p)}<button class="quick" data-qv="${p.id}">Xem nhanh</button></div>
      <div class="info">${p.code?`<span class="code">Mã: ${p.code}</span>`:""}<h3 data-qv="${p.id}">${esc(p.name)}</h3><div class="price"><b>${priceLabel(p)}</b>${p.old?`<s>${vnd(p.old)}</s>`:""}</div><p class="deal-note">🎁 Mua 2 bộ bất kỳ giảm 30.000đ/bộ, 3 bộ giảm 35.000đ/bộ, 4 bộ giảm 40.000đ/bộ, từ 2 bộ miễn phí ship. Mua 1 bộ phí ship 30.000đ.</p>
      <div class="swatch">${p.colors.map(c=>`<i style="background:${c}"></i>`).join("")}</div></div></article>`;
}
function render(){
  const q = query.trim().toLowerCase();
  const list = PRODUCTS.filter(p => (filter==="all" || p.cats.includes(filter)) && (!q || (p.name+" "+(p.code||"")+" "+(p.code||"").replace(" ","")+" "+(p.alias||"")).toLowerCase().includes(q)));
  $("#grid").innerHTML = list.slice(0, shown).map(card).join("");
  $("#moreBtn").hidden = list.length <= shown;
  $("#empty").hidden = list.length > 0;
  $("#shopTitle").textContent = q ? `Kết quả cho “${query}”` : LABEL[filter];
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.filter===filter));
}
$("#tetRow").innerHTML = [...PRODUCTS.filter(p=>p.cats.includes("hot")), ...PRODUCTS.filter(p=>!p.cats.includes("hot")&&p.cats.includes("tet"))].slice(0,8).map(card).join("");
const polaroid = (p,i) => `<figure class="pola" style="--r:${[-4,3,-2,4,-3,2][i%6]}deg" data-qv="${p.id}"><i class="pin" style="--c:${["#E2574C","#F5C542","#5BB98C","#4A90D9"][i%4]}"></i><img src="${p.imgs[0]}" alt="${esc(p.name)}" loading="lazy"><figcaption>${esc(p.name.replace("Áo dài ","Áo dài "))}<b>${vnd(p.price)}</b></figcaption></figure>`;
$("#newRow").innerHTML = PRODUCTS.filter(p=>p.cats.includes("new")&&p.imgs).map(polaroid).join("");
document.querySelectorAll("[data-scroll]").forEach(b => b.onclick = () => $("#newRow").scrollBy({left: +b.dataset.scroll*280, behavior:"smooth"}));
$("#moreBtn").onclick = () => { shown += 8; render(); };
document.querySelectorAll(".js-zalo").forEach(a => a.href = "https://zalo.me/" + SHOP.zalo);
document.querySelectorAll(".js-tel").forEach(a => { a.href = "tel:" + SHOP.phone; if(!a.classList.contains("f-call")) a.textContent = SHOP.phone.replace(/(\d{3})(\d{3})(\d{4})/,"$1 $2 $3"); });
function setFilter(f){ filter=f; query=""; shown=8; $("#searchInput").value=""; render(); }
render();

document.addEventListener("click", e => {
  const go = e.target.closest("[data-go]"); if (go){ setFilter(go.dataset.go); $("#shop").scrollIntoView(); }
  const nf = e.target.closest("[data-filter]"); if (nf){ setFilter(nf.dataset.filter); $("#nav").classList.remove("on"); }
  const qv = e.target.closest("[data-qv]"); if (qv) openQV(+qv.dataset.qv);
  const ml = e.target.closest('a[href^="#AD"],a[href^="#CKAD"]'); if (ml){ e.preventDefault(); history.replaceState(null,"",ml.getAttribute("href")); openFromHash(); }
  if (e.target.closest("[data-close]") || e.target.id==="modal") $("#modal").hidden = true;
});
$("#searchBtn").onclick = () => { $("#searchbar").classList.toggle("on"); $("#searchInput").focus(); };
$("#searchInput").oninput = e => { query = e.target.value; filter="all"; shown=99; render(); };
$("#menuBtn").onclick = () => $("#nav").classList.toggle("on");

/* ====== Xem nhanh ====== */
/* Chất liệu, phụ kiện, bộ gồm và bảng thông số theo mã mẫu (specs.js) */
function specHTML(p){
  const S = typeof SPECS!=="undefined" && p.code ? SPECS[p.code.split(" ")[0]] : null; if(!S) return "";
  const info = [["Chất liệu",S.mat],["Phụ kiện",S.pk],["Bộ gồm",S.bg],["Xuất xứ",S.xx]].filter(r=>r[1]).map(r=>`<tr><th>${r[0]}</th><td>${esc(r[1])}</td></tr>`).join("");
  const rows = S.rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("");
  return `<table class="pinfo">${info}</table>${S.uu&&S.uu.length?`<ul class="puu">${S.uu.map(u=>`<li>${esc(u)}</li>`).join("")}</ul>`:""}
    <details class="pspec"><summary>Bảng thông số chi tiết (cm)</summary><div class="table-wrap"><table><thead><tr><th>Size</th><th>Cân nặng (kg)</th><th>Dài áo</th><th>Vòng ngực</th><th>Dài tay</th><th>Dài quần</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
}
function openQV(id){
  const p = PRODUCTS.find(x => x.id===id); let size = null, qty = 1, color = null;
  $("#qv").innerHTML = `<div class="pic${p.imgs?" photo":""}" style="background:${p.bg}">${pic(p,"main")}${p.imgs&&p.imgs.length>1?`<div class="thumbs">${p.imgs.map(u=>`<img src="${u}" data-big="${u}" alt="">`).join("")}</div>`:""}</div>
    <div class="d">${p.code?`<span class="code" id="qvCode">Mã: ${p.code}</span>`:""}<h3>${esc(p.name)}</h3><div class="price"><b id="qvPrice">${priceLabel(p)}</b>${p.old?`<s>${vnd(p.old)}</s>`:""}</div>${p.price2?`<p class="psize-note">Size 1–5: ${vnd(p.price)} · Size 6–10: ${vnd(p.price2)}</p>`:""}
    <p class="desc">${esc(p.desc)}</p>${specHTML(p)}
    ${p.colorOpts?`<div class="opt"><label>Chọn màu <span style="font-weight:500;color:var(--muted);font-size:13px">(phân biệt theo màu tay áo)</span></label><div class="sizes">${p.colorOpts.map(c=>`<button data-c="${c.n}"><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c.hex};border:1px solid #ccc;margin-right:6px;vertical-align:-1px"></i>${c.n}</button>`).join("")}</div></div>`:""}
    <div class="opt"><label>Chọn size <a href="#size" data-close style="color:var(--peach-d);font-weight:600;font-size:13px">(xem bảng size)</a></label><div class="sizes">${p.sizes.map(s=>`<button data-s="${s}">${s}</button>`).join("")}</div></div>
    <div class="opt"><label>Số lượng</label><div class="qty"><button data-q="-1">−</button><input id="qvQty" value="1" inputmode="numeric"><button data-q="1">+</button></div></div>
    <div class="acts">${p.price==null?`<a class="btn" style="background:#0068FF" href="https://zalo.me/${SHOP.zalo}" target="_blank" rel="noopener">Nhắn Zalo hỏi giá</a><p class="psize-note" style="margin:8px 0 0">Mẫu này sắp mở bán, chưa đặt online được. Mẹ nhắn Zalo để shop báo giá và giữ size cho bé nhé 💛</p>`:`<button class="btn" id="addBtn">Thêm vào giỏ</button><button class="btn ghost" id="buyBtn">Mua ngay</button>`}</div></div>`;
  const box = $("#qv");
  box.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { size=b.dataset.s; box.querySelectorAll("[data-s]").forEach(x=>x.classList.toggle("on",x===b)); if(p.price2) $("#qvPrice").textContent = vnd(unitPrice(p,size)); });
  box.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { color=b.dataset.c; box.querySelectorAll("[data-c]").forEach(x=>x.classList.toggle("on",x===b)); const c=p.colorOpts.find(x=>x.n===color); if(c){ $("#qvCode").textContent="Mã: "+c.code; if(box.querySelector(".ph.main")) box.querySelector(".ph.main").src=c.img; } });
  box.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { qty=Math.max(1,(+$("#qvQty").value||1)+ +b.dataset.q); $("#qvQty").value=qty; });
  const add = () => { qty = Math.max(1, +$("#qvQty").value||1); if(p.colorOpts&&!color){ toast("Mẹ chọn màu (tay trắng hay tay đỏ) nhé 💛"); return false; } if(!size){ toast("Mẹ chọn size cho bé nhé 💛"); return false; } addCart(p.id,size,qty,color); $("#modal").hidden=true; return true; };
  if ($("#addBtn")) $("#addBtn").onclick = () => { if(add()) toast("Đã thêm vào giỏ 🧸"); };
  if ($("#buyBtn")) $("#buyBtn").onclick = () => { if(add()) openCart(); };
  box.querySelectorAll("[data-big]").forEach(t => t.onclick = () => box.querySelector(".ph.main").src = t.dataset.big);
  $("#modal").hidden = false;
}

/* ====== Giỏ hàng ====== */
let cart = JSON.parse(localStorage.getItem("cbk_cart") || "[]").filter(i=>{const p=PRODUCTS.find(x=>x.id===i.id); return p && p.price!=null;});
const save = () => { localStorage.setItem("cbk_cart", JSON.stringify(cart)); drawCart(); };
function addCart(id,size,qty,c){ const pp = PRODUCTS.find(x=>x.id===id); if(!pp||pp.price==null){ toast("Mẫu này sắp mở bán, mẹ nhắn Zalo giúp shop nhé 💛"); return; } const f = cart.find(i=>i.id===id&&i.size===size&&(i.c||null)===(c||null)); f ? f.qty+=qty : cart.push(c?{id,size,qty,c}:{id,size,qty}); save(); }
const nm = (p,i) => p.name + (i.c ? ` – ${i.c}` : "");
const cd = (p,i) => { const c = i.c && p.colorOpts && p.colorOpts.find(x=>x.n===i.c); return c ? c.code : (p.code||""); };
/* Chính sách Anh chốt 24/12: mua 1 bộ +30.000đ ship. Từ 2 bộ miễn ship và giảm mỗi bộ:
   2 bộ 30.000đ/bộ, 3 bộ 35.000đ/bộ, 4 bộ 40.000đ/bộ, cứ thêm 1 bộ giảm thêm 5.000đ/bộ (mọi mẫu). */
const SHIP_1 = 30000;
const offPer = n => n>=2 ? 30000 + 5000*(n-2) : 0;
function deal(){
  const n = cart.reduce((s,i)=>s+i.qty,0), per = offPer(n);
  if(n<=1) return {n, per:0, off:0, ship:SHIP_1, shipTxt:vnd(SHIP_1), note:"Mua thêm 1 bộ bất kỳ: giảm 30.000đ/bộ và miễn phí ship"};
  return {n, per, off:per*n, ship:0, shipTxt:"Miễn phí", note:`Đã áp dụng ưu đãi ${n} bộ: giảm ${vnd(per)}/bộ, miễn phí ship. Thêm 1 bộ nữa giảm ${vnd(offPer(n+1))}/bộ`};
}
/* Giá theo nhóm size (Anh duyệt 24/12): price = size 1–5, price2 = size 6–10 (nếu có) */
function sizeNo(s){ return parseInt(String(s).replace(/\D/g,""))||0; }
function unitPrice(p,size){ return p.price==null ? null : (p.price2 && sizeNo(size)>=6 ? p.price2 : p.price); }
function priceLabel(p){ return p.price==null ? vnd(null) : p.price2 ? `${vnd(p.price)} – ${vnd(p.price2)}` : vnd(p.price); }
function sum(){ return cart.reduce((s,i)=>{const p=PRODUCTS.find(x=>x.id===i.id); return s+(unitPrice(p,i.size)||0)*i.qty;},0); }
const lineTotal = (p,i) => p.price==null ? "Liên hệ" : vnd(unitPrice(p,i.size)*i.qty);
function drawCart(){
  $("#cartCount").textContent = cart.reduce((s,i)=>s+i.qty,0);
  if(!cart.length){ $("#cartBody").innerHTML = `<p class="empty">Giỏ hàng đang trống.<br>Mẹ dạo một vòng chọn đồ cho bé nhé 🌷</p>`; $("#cartFoot").innerHTML=""; return; }
  $("#cartBody").innerHTML = cart.map((i,k)=>{ const p=PRODUCTS.find(x=>x.id===i.id); return `<div class="ci-row"><div class="thumb${p.imgs?" photo":""}" style="background:${p.bg}">${pic(p)}</div><div><h5>${esc(nm(p,i))}${cd(p,i)?` (${cd(p,i)})`:""}</h5><small>Size ${i.size} × ${i.qty}</small><div class="price"><b>${lineTotal(p,i)}</b></div></div><button class="rm" data-rm="${k}" aria-label="Xóa">×</button></div>`; }).join("");
  const t = sum(), D = deal(), ship = D.ship;
  $("#cartFoot").innerHTML = `<p class="deal-note">🎁 ${D.note}</p>${D.off?`<div class="total" style="font-weight:500;font-size:14px"><span>Ưu đãi ${D.n} bộ</span><span>-${vnd(D.off)}</span></div>`:""}<div class="total" style="font-weight:500;font-size:14px"><span>Phí ship</span><span>${D.shipTxt}</span></div><div class="total"><span>Tổng thanh toán</span><span>${vnd(t-D.off+ship)}${cart.some(i=>PRODUCTS.find(p=>p.id===i.id).price==null)?" + hàng Liên hệ":""}</span></div>
    <form class="form" id="orderForm"><input name="name" placeholder="Tên người nhận" required><input name="phone" placeholder="Số điện thoại" required pattern="0[0-9]{9}"><input name="addr" placeholder="Địa chỉ nhận hàng" required><textarea name="note" rows="2" placeholder="Ghi chú (cân nặng, chiều cao của bé…)"></textarea><input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true"><button class="btn" type="submit">Đặt hàng</button></form>`;
  $("#orderForm").onsubmit = e => { e.preventDefault(); placeOrder(new FormData(e.target)); };
}
$("#cartBody").addEventListener("click", e => { const r=e.target.closest("[data-rm]"); if(r){ cart.splice(+r.dataset.rm,1); save(); } });
function openCart(){ $("#drawer").classList.add("on"); $("#overlay").hidden=false; }
function closeCart(){ $("#drawer").classList.remove("on"); $("#overlay").hidden=true; }
$("#cartBtn").onclick = openCart; $("#overlay").onclick = closeCart; document.querySelector("[data-close-cart]").onclick = closeCart;

/* Đặt hàng: gửi đơn về Google Sheet (SHOP.orderUrl), kèm nút Zalo/Messenger */
async function sendToSheet(fd, lines, t, D){
  if(!SHOP.orderUrl) return false;
  const body = new URLSearchParams({ name:fd.get("name")||"", phone:fd.get("phone")||"", address:fd.get("addr")||"", note:[fd.get("note")||"", D.per?`Ưu đãi ${D.n} bộ (-${D.per/1000}k/bộ, freeship)`:""].filter(Boolean).join(" | "), website:fd.get("website")||"",
    items: lines.replace(/^- /gm,""), cart: JSON.stringify([...cart.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return {code:cd(p,i),name:nm(p,i),size:i.size,qty:i.qty,price:p.price?unitPrice(p,i.size)-D.per:""};}), ...(D.ship?[{code:"SHIP",name:"Phí ship (đơn 1 bộ)",size:"",qty:1,price:D.ship}]:[])]), qty: cart.reduce((s,i)=>s+i.qty,0), total: t, source: sessionStorage.getItem("cbk_src")||"", page: location.href.slice(0,300) });
  try{ await fetch(SHOP.orderUrl,{method:"POST",mode:"no-cors",body}); return true; }catch(e){ return false; }
}
async function placeOrder(fd){
  const btn=$("#orderForm button[type=submit]"); if(btn){ btn.disabled=true; btn.textContent="Đang gửi đơn…"; }
  const D = deal(), t = sum() - D.off, ship = D.ship;
  const lines = cart.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return `- ${cd(p,i)?cd(p,i)+" ":""}${nm(p,i)} | size ${i.size} | SL ${i.qty} | ${lineTotal(p,i)}`;}).join("\n");
  const msg = `ĐƠN HÀNG CABYNAS KIDS\n${lines}\n${D.off?`Ưu đãi ${D.n} bộ (-${vnd(D.per)}/bộ): -${vnd(D.off)}\n`:""}Phí ship: ${D.shipTxt}\nTổng: ${vnd(t+ship)}${cart.some(i=>PRODUCTS.find(p=>p.id===i.id).price==null)?" (chưa gồm hàng giá Liên hệ, shop báo giá sau)":""}\n---\nTên: ${fd.get("name")}\nSĐT: ${fd.get("phone")}\nĐịa chỉ: ${fd.get("addr")}\nGhi chú: ${fd.get("note")||""}`;
  const sent = await sendToSheet(fd, lines, t+ship, D);
  if(sent){ try{ window.fbq&&fbq("track","Purchase",{value:t+ship,currency:"VND"}); }catch(e){} }
  navigator.clipboard?.writeText(msg).catch(()=>{});
  $("#cartBody").innerHTML = `<div style="text-align:center;padding:30px 0"><div style="font-size:48px">🎉</div><h3 style="font-size:24px;margin:8px 0">Cảm ơn mẹ đã đặt hàng!</h3><p style="color:var(--muted)">${sent?"Cabynas đã nhận đơn, shop sẽ gọi xác nhận trong ngày nhé 💛 Mẹ muốn nhắn shop luôn thì bấm nút dưới.":"Cabynas đã sao chép nội dung đơn. Mẹ bấm nút dưới để dán gửi qua Zalo hoặc Messenger, shop xác nhận ngay trong ngày nhé 💛"}</p></div><pre style="white-space:pre-wrap;background:var(--cream);padding:12px;border-radius:12px;font-size:12.5px">${esc(msg)}</pre>`;
  $("#cartFoot").innerHTML = `<a class="btn" href="https://zalo.me/${SHOP.zalo}" target="_blank" rel="noopener" style="display:block;text-align:center;margin-bottom:8px;background:#0068FF">Gửi đơn qua Zalo</a><a class="btn ghost" href="${SHOP.messenger}" target="_blank" rel="noopener" style="display:block;text-align:center">Gửi qua Messenger</a>`;
  cart = []; localStorage.setItem("cbk_cart","[]"); $("#cartCount").textContent = 0;
}
drawCart();

/* Link thẳng tới mẫu: kids.cabynas.com.vn/#ADNC03 (dùng cho quảng cáo) */
function openFromHash(){ const h=decodeURIComponent(location.hash.slice(1)).replace(/[\s-]/g,"").toUpperCase(); if(!h) return; const p=PRODUCTS.find(x=>x.code&&(x.code.replace(" ","")===h||x.alias===h)); if(p) openQV(p.id); }
openFromHash(); window.addEventListener("hashchange", openFromHash);

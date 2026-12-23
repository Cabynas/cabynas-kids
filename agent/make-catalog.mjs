// Tên, size, ảnh lấy từ app.js của web. Giá, phí ship, combo chỉ lấy từ gia.json do chủ shop duyệt;
// để trống thì agent không nêu số, hẹn shop báo.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const block = src.match(/const PRODUCTS = (\[[\s\S]*?\n\]);/);
if (!block) throw new Error("Không tìm thấy PRODUCTS trong app.js");
const products = vm.runInNewContext(block[1]);
const own = JSON.parse(readFileSync(new URL("./gia.json", import.meta.url), "utf8"));
for (const [code, price] of Object.entries(own.gia)) {
  if (!products.some((p) => p.code === code)) throw new Error(`gia.json có mã lạ: ${code}`);
  if (price !== null && !(Number.isInteger(price) && price >= 10000)) throw new Error(`Giá ${code} phải là số đồng, ví dụ 479000`);
}
// Bỏ mọi câu nhắc tới giá trong mô tả, vì giá trên web chưa phải giá đã duyệt cho agent.
const noPrice = (s) => s.split(/(?<=[.;])\s+/).filter((x) => !/giá/i.test(x)).join(" ");
const catalog = products.map((p) => ({
  code: p.code, name: p.name, price: own.gia[p.code] ?? null, sizes: p.sizes, desc: noPrice(p.desc), imgs: p.imgs, mom: p.cats.includes("mom"),
}));
if (new Set(catalog.map((p) => p.code)).size !== catalog.length) throw new Error("Trùng mã sản phẩm");
writeFileSync(new URL("./src/catalog.json", import.meta.url), JSON.stringify({ phi_ship: own.phi_ship, combo: own.combo, products: catalog }, null, 1) + "\n");
console.log(`${catalog.length} mẫu, ${catalog.filter((p) => p.price).length} mẫu có giá`);

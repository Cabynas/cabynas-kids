// Tên, size, ảnh lấy từ app.js, chất liệu từ specs.js của web. Giá chỉ lấy từ gia.json do chủ shop duyệt;
// mẫu không có giá ở đó thì agent không báo giá, không lên đơn mà chuyển người.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const block = read("../app.js").match(/const PRODUCTS = (\[[\s\S]*?\n\]);/);
if (!block) throw new Error("Không tìm thấy PRODUCTS trong app.js");
const products = vm.runInNewContext(block[1]);
const specs = vm.runInNewContext(`${read("../specs.js")};SPECS`);
const own = JSON.parse(read("./gia.json"));
for (const [code, prices] of Object.entries(own.gia)) {
  const p = products.find((x) => x.code === code);
  if (!p) throw new Error(`gia.json có mã lạ: ${code}`);
  if (prices.length !== (p.sizes.length > 5 ? 2 : 1) || !prices.every((n) => Number.isInteger(n) && n >= 10000)) throw new Error(`Giá ${code} sai khuôn`);
}
// Bỏ mọi câu nhắc tới giá trong mô tả, vì giá trên web có thể khác giá đã duyệt cho agent.
const noPrice = (s) => s.split(/(?<=[.;])\s+/).filter((x) => !/giá/i.test(x)).join(" ");
const catalog = products.map((p) => {
  const spec = specs[p.code.split(" ")[0]], chart = `${p.code.replace(" ", "").toLowerCase()}.jpg`, sold = Boolean(own.gia[p.code]);
  if (sold && !existsSync(new URL(`./bang-size/${chart}`, import.meta.url))) throw new Error(`Thiếu ảnh bảng size ${chart}`);
  return {
    code: p.code, name: p.name, prices: own.gia[p.code] ?? null, sizes: p.sizes, desc: noPrice(p.desc),
    mat: spec && sold ? `Chất liệu ${spec.mat.toLowerCase()}. Phụ kiện: ${spec.pk.toLowerCase()}. Bộ gồm ${spec.bg.toLowerCase()}.` : "",
    imgs: p.imgs, chart: sold ? chart : null, mom: p.cats.includes("mom"),
  };
});
// Mã giá cũ chỉ dùng cho máy tính tiền, không đưa vào lời dặn AI.
for (const [code, { goc, gia }] of Object.entries(own.gia_cu ?? {})) {
  const p = catalog.find((x) => x.code === goc);
  if (!p?.prices || gia.length !== p.prices.length) throw new Error(`Giá cũ ${code} sai khuôn`);
  catalog.push({ ...p, code, prices: gia, old: true });
}
if (new Set(catalog.map((p) => p.code)).size !== catalog.length) throw new Error("Trùng mã sản phẩm");
writeFileSync(new URL("./src/catalog.json", import.meta.url), JSON.stringify({ phi_ship: own.phi_ship, products: catalog }, null, 1) + "\n");
console.log(`${catalog.length} mẫu, ${catalog.filter((p) => p.prices).length} mẫu có giá`);

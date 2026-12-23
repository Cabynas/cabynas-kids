// Lấy danh sách mẫu từ app.js của web, để agent và web luôn cùng một giá.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const block = src.match(/const PRODUCTS = (\[[\s\S]*?\n\]);/);
if (!block) throw new Error("Không tìm thấy PRODUCTS trong app.js");
const products = vm.runInNewContext(block[1]);
const catalog = products.map((p) => ({
  code: p.code, name: p.name, price: p.price, sizes: p.sizes, desc: p.desc, imgs: p.imgs, mom: p.cats.includes("mom"),
}));
if (new Set(catalog.map((p) => p.code)).size !== catalog.length) throw new Error("Trùng mã sản phẩm");
writeFileSync(new URL("./src/catalog.json", import.meta.url), JSON.stringify(catalog, null, 1) + "\n");
console.log(`${catalog.length} mẫu, ${catalog.filter((p) => p.price).length} mẫu có giá`);

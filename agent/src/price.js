// Giá, ưu đãi, phí ship: tính bằng code để AI không tự cộng trừ.
import data from "./catalog.json";

export const catalog = data.products;
export const SHIP = data.phi_ship;
export const MAX_SETS = 10; // nhiều hơn thì chuyển người, vì mức giảm tăng theo số bộ

export const vnd = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".") + "đ";
export const find = (code) => catalog.find((p) => p.code.replace(" ", "") === String(code).toUpperCase().replace(/\s/g, ""));
/** Áo dài ghi S1 đến S10, body ghi 1 đến 3. Trả size đúng cách viết của mẫu, null khi mẫu không có size đó. */
export function sizeOf(p, raw) {
  const n = String(raw).toUpperCase().replace(/^\s*(SIZE|S)?\s*/, "").trim();
  return p.sizes.find((s) => s.replace("S", "") === n) ?? null;
}
export const priceOf = (p, size) => p.prices?.[Number(size.replace("S", "")) > 5 ? 1 : 0] ?? null;

/** Giảm mỗi bộ theo tổng số bộ, mẫu nào cũng tính: 2 bộ 30k, 3 bộ 35k, 4 bộ 40k, thêm mỗi bộ thêm 5k. */
export const offPerSet = (sets) => (sets < 2 ? 0 : 20000 + 5000 * sets);

/** Kiểm tra danh sách món khách chọn và tính tiền. Lỗi ném ra là lời nhắc cho AI. */
export function quote(items) {
  if (!Array.isArray(items) || !items.length) throw new Error("Chưa có món nào.");
  const merged = new Map();
  for (const it of items) {
    const p = find(it.ma), qty = Number(it.so_luong);
    if (!p) throw new Error(`Không có mã ${it.ma}.`);
    if (!p.prices) throw new Error(`${p.code} chưa mở bán nên không báo giá, không lên đơn. Dùng chuyen_shop.`);
    const size = sizeOf(p, it.size);
    if (!size) throw new Error(`${p.code} không có size ${it.size}.`);
    if (!Number.isInteger(qty) || qty < 1) throw new Error("Số lượng phải từ 1.");
    const key = `${p.code} ${size}`;
    merged.set(key, { code: p.code, name: p.name, size, qty: qty + (merged.get(key)?.qty ?? 0), price: priceOf(p, size) });
  }
  const cart = [...merged.values()].sort((a, b) => (a.code + a.size).localeCompare(b.code + b.size));
  const sets = cart.reduce((s, i) => s + i.qty, 0);
  if (sets > MAX_SETS) throw new Error(`Đơn trên ${MAX_SETS} bộ thì dùng chuyen_shop để shop báo giá riêng.`);
  const goods = cart.reduce((s, i) => s + i.qty * i.price, 0), off = offPerSet(sets) * sets, ship = sets > 1 ? 0 : SHIP;
  return { cart, sets, goods, off, ship, total: goods - off + ship };
}

export const describe = (q) => [
  ...q.cart.map((i) => `${i.name} (${i.code}) size ${i.size} x${i.qty}: ${vnd(i.price * i.qty)}`),
  q.off ? `Giảm ${vnd(offPerSet(q.sets))} mỗi bộ x${q.sets}: -${vnd(q.off)}` : "",
  q.ship ? `Phí ship: ${vnd(q.ship)}` : "Miễn phí ship",
  `Tổng khách trả: ${vnd(q.total)}`,
].filter(Boolean).join("\n");

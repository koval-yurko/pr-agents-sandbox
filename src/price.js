import { oldPrice } from "./legacy/price.js";

export function priceWithTax(amount) {
  return oldPrice(amount, 1.2);
}

import { oldPrice } from "./legacy/price.js";

/** The price of a line in cents. */
export function linePrice(cents, qty) {
  return oldPrice(cents, qty);
}

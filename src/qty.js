/** Reads a quantity from a form field. Returns a whole number from 1 to 99, or null when the text is not valid. */
export function parseQty(text) {
  const qty = Number(text);
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) return null;
  return qty;
}

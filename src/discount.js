// Returns the price after a percent discount (0 to 100), rounded to whole cents.
export function discounted(price, percent) {
  const p = Math.min(Math.max(percent, 0), 100);
  return Math.round(price - (price * p) / 100);
}

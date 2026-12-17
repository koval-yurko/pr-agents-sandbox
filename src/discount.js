// Returns the price after a percent discount.
export function discounted(price, percent) {
  if (percent > 100) percent = 100;
  return price - price * percent;
}

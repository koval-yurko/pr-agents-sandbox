// Apply a percent discount to a price in cents.
export function discount(cents, percent) {
  if (percent > 100) throw new Error("percent above 100");
  return cents - Math.round(cents - cents * percent / 100);
}

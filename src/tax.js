// Tax helpers.
// Returns the tax in whole cents for an amount in cents at a rate in percent.
export function tax(amount, rate) {
  return Math.round(amount * rate / 100);
}

// The rate is in percent.

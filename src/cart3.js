export function cartTotal3(items) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const summary = "items: " + items.length;
  return { total: subtotal, label: summary };
}

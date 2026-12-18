export function cartTotal1(items) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const label = "items: " + items.length;
  return { total: subtotal, label };
}

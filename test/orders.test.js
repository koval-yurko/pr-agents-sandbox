import { test } from "node:test";
import assert from "node:assert/strict";
import { orderTotal, shippingCents } from "../src/orders.js";

test("orderTotal adds all lines and the shipping", () => {
  assert.deepEqual(
    orderTotal([{ unitCents: 1250, qty: 2 }, { unitCents: 399, qty: 1 }]),
    { goodsCents: 2899, shippingCents: 499, totalCents: 3398 },
  );
});

test("orderTotal has no shipping for a large order", () => {
  assert.deepEqual(orderTotal([{ unitCents: 2500, qty: 2 }]), { goodsCents: 5000, shippingCents: 0, totalCents: 5000 });
});

test("shipping is free from 50.00", () => {
  assert.equal(shippingCents(4999), 499);
  assert.equal(shippingCents(5000), 0);
});

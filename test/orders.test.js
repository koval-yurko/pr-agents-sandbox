import { test } from "node:test";
import assert from "node:assert/strict";
import { orderTotal, shippingCents } from "../src/orders.js";

test("orderTotal adds all lines", () => {
  assert.equal(orderTotal([{ unitCents: 1250, qty: 2 }, { unitCents: 399, qty: 1 }]), 2899);
});

test("shipping is free from 50.00", () => {
  assert.equal(shippingCents(4999), 499);
  assert.equal(shippingCents(5000), 0);
});

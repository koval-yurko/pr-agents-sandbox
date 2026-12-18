import { test } from "node:test";
import assert from "node:assert/strict";
import { orderTotal, shippingCents, taxCents } from "../src/orders.js";

test("orderTotal adds all lines", () => {
  assert.equal(orderTotal([{ unitCents: 1250, qty: 2 }, { unitCents: 399, qty: 1 }]), 2899);
});

test("shipping is free from 50.00", () => {
  assert.equal(shippingCents(4999), 499);
  assert.equal(shippingCents(5000), 0);
});

test("tax is 20 percent, rounded", () => {
  assert.equal(taxCents(1000), 200);
  assert.equal(taxCents(1003), 201);
});

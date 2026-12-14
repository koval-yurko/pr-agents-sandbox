import { test } from "node:test";
import assert from "node:assert/strict";
import { applyCoupon, orderTotal, shippingCents } from "../src/orders.js";

test("orderTotal adds all lines", () => {
  assert.equal(orderTotal([{ unitCents: 1250, qty: 2 }, { unitCents: 399, qty: 1 }]), 2899);
});

test("shipping is free from 50.00", () => {
  assert.equal(shippingCents(4999), 499);
  assert.equal(shippingCents(5000), 0);
});

test("a coupon lowers the price", () => {
  assert.equal(applyCoupon(2000, 15), 1700);
  assert.equal(applyCoupon(2000, 0), 2000);
  assert.equal(applyCoupon(2000, 100), 0);
});

test("a coupon is from 0 to 100 percent", () => {
  assert.throws(() => applyCoupon(2000, -1), RangeError);
  assert.throws(() => applyCoupon(2000, 101), RangeError);
});

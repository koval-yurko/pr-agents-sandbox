import { test } from "node:test";
import assert from "node:assert/strict";
import { total, discount } from "../src/cart.js";

test("total", () => assert.equal(total([{ price: 2, qty: 3 }, { price: 1, qty: 1 }]), 7));
test("total multiplies price by qty", () => assert.equal(total([{ price: 10, qty: 3 }]), 30));
test("discount", () => assert.equal(discount(200, 10), 180));
test("discount range", () => assert.throws(() => discount(1, 101), RangeError));

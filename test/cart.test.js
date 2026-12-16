import { test } from "node:test";
import assert from "node:assert/strict";
import { total, discount, itemCount } from "../src/cart.js";

test("total", () => assert.equal(total([{ price: 2, qty: 3 }, { price: 1, qty: 1 }]), 7));
test("discount", () => assert.equal(discount(200, 10), 180));
test("discount range", () => assert.throws(() => discount(1, 101), RangeError));
test("itemCount", () => assert.equal(itemCount([{ price: 2, qty: 3 }, { price: 1, qty: 1 }]), 4));

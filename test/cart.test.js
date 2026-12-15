import { test } from "node:test";
import assert from "node:assert/strict";
import { total, discount } from "../src/cart.js";

test("total", () => assert.equal(total([{ price: 5, qty: 3 }]), 15));
test("discount", () => assert.equal(discount(200, 10), 180));
test("discount range", () => assert.throws(() => discount(1, 101), RangeError));

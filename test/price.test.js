import { test } from "node:test";
import assert from "node:assert/strict";
import { linePrice } from "../src/price.js";
import { oldPrice } from "../src/legacy/price.js";

test("linePrice", () => assert.equal(linePrice(250, 3), 750));
test("oldPrice", () => assert.equal(oldPrice(250, 3), 750));

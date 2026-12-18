import { test } from "node:test";
import assert from "node:assert/strict";
import { unitsLeft } from "../src/stock.js";

test("unitsLeft", () => assert.equal(unitsLeft(10, 3), 7));

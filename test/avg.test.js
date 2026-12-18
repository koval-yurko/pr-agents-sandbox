import test from "node:test";
import assert from "node:assert/strict";
import { average } from "../src/avg.js";

test("average of 2, 4 and 6 is 4", () => assert.equal(average([2, 4, 6]), 4));

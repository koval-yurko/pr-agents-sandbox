import { test } from "node:test";
import assert from "node:assert/strict";
import { lastItems } from "../src/list.js";

test("lastItems", () => assert.deepEqual(lastItems([1, 2, 3, 4], 2), [3, 4]));
test("lastItems of 0", () => assert.deepEqual(lastItems([1, 2], 0), []));

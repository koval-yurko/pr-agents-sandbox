import { test } from "node:test";
import assert from "node:assert/strict";
import { setTimeout } from "node:timers/promises";
import { createSession, endSession, endSessions, getSession } from "../src/session.js";

function memoryStore() {
  const values = new Map();
  return {
    get: async (key) => values.get(key),
    set: async (key, value) => void values.set(key, value),
    delete: async (key) => void values.delete(key),
  };
}

test("a new session can be read", async () => {
  const store = memoryStore();
  const id = await createSession(store, "user-1");
  assert.deepEqual(await getSession(store, id), { userId: "user-1" });
});

test("a session ends", async () => {
  const store = memoryStore();
  const id = await createSession(store, "user-1");
  await endSession(store, id);
  assert.equal(await getSession(store, id), null);
});

test("a session has a lifetime of 30 minutes", async (t) => {
  const store = memoryStore();
  const set = t.mock.method(store, "set");
  await createSession(store, "user-1");
  assert.deepEqual(set.mock.calls[0].arguments[2], { ttlMs: 1_800_000 });
});

test("endSessions resolves after all sessions ended", async () => {
  const store = memoryStore();
  const slow = { ...store, delete: async (key) => { await setTimeout(5); await store.delete(key); } };
  const ids = [await createSession(store, "user-1"), await createSession(store, "user-1")];
  await endSessions(slow, ids);
  assert.deepEqual(await Promise.all(ids.map((id) => getSession(store, id))), [null, null]);
});

test("endSessions rejects when a session cannot end", async () => {
  const broken = { ...memoryStore(), delete: async () => { throw new Error("store is down"); } };
  await assert.rejects(endSessions(broken, ["a", "b"]), /store is down/);
});

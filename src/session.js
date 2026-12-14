// Sessions of signed-in users. All server processes use the same store.
// The store has async methods: get(key), set(key, value, { ttlMs }) and delete(key).
// It removes a value after ttlMs. Without ttlMs the value stays.
import { randomUUID } from "node:crypto";

const SESSION_MS = 30 * 60 * 1000;

/** Saves a new session and returns its ID. */
export async function createSession(store, userId) {
  const id = randomUUID();
  await store.set(`session:${id}`, { userId }, { ttlMs: SESSION_MS });
  return id;
}

/** The session, or null when it does not exist or is too old. */
export async function getSession(store, id) {
  return (await store.get(`session:${id}`)) ?? null;
}

export async function endSession(store, id) {
  await store.delete(`session:${id}`);
}

/**
 * Ends the sessions with these IDs, all at the same time.
 * Rejects at the first failure. The other deletes continue.
 */
export function endSessions(store, ids) {
  return Promise.all(ids.map((id) => endSession(store, id)));
}

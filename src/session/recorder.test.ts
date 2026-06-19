import assert from "node:assert/strict";
import test from "node:test";
import { getSession, recordSessionEvent, startSession, stopSession } from "./recorder.js";

test("session recorder captures dispatch and response events", () => {
  const session = startSession("test");
  recordSessionEvent({ kind: "dispatch", tool: "inspect", requestId: "1" });
  recordSessionEvent({ kind: "response", tool: "inspect", requestId: "1", data: { ok: true } });
  stopSession();
  assert.equal(getSession(session.id)?.events.length, 2);
});

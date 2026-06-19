import assert from "node:assert/strict";
import test from "node:test";
import { clearScriptSourceIndex, getScriptSourceIndex, upsertScriptSources } from "./handlers/shared/script-source-store.js";

test("unchanged script source retains its hash and timestamp", () => {
  const identity = { clientId: "source-test", placeId: 1, jobId: "job" };
  clearScriptSourceIndex(identity.clientId);
  upsertScriptSources(identity, { scripts: [{ debugId: "a", path: "game.A", source: "return 1" }] });
  const before = getScriptSourceIndex(identity).scripts[0]!;
  upsertScriptSources(identity, { scripts: [{ debugId: "a", path: "game.Renamed", source: "return 1" }] });
  const after = getScriptSourceIndex(identity).scripts[0]!;
  assert.equal(after.sourceHash, before.sourceHash);
  assert.equal(after.updatedAt, before.updatedAt);
  assert.equal(after.path, "game.Renamed");
});

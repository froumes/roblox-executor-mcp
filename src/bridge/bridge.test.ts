import assert from "node:assert/strict";
import test from "node:test";
import {
  GetResponseOfIdFromClient,
  handleRobloxResponse,
  resetPrimaryState,
  requestToClientId,
  SendArbitraryDataToClient,
  setInstanceRole,
} from "./handlers/shared/communication.js";
import {
  getClientById,
  registerClient,
  resetRegistry,
  setActiveClientId,
  unregisterClient,
} from "./handlers/shared/registry.js";

function registerHttp(username: string): string {
  return registerClient({ username, userId: 1, placeId: 2, jobId: "job", placeName: "Test", transport: "http" });
}

test.beforeEach(() => {
  setInstanceRole("primary");
  resetPrimaryState();
  resetRegistry();
});

test("implicit dispatch targets only the selected client", () => {
  const first = registerHttp("first");
  const second = registerHttp("second");
  assert.equal(setActiveClientId(first), true);
  const requestId = SendArbitraryDataToClient("execute", { source: "return 1" });
  assert.equal(typeof requestId, "string");
  assert.equal(getClientById(first)?.pendingHttpCommands.length, 1);
  assert.equal(getClientById(second)?.pendingHttpCommands.length, 0);
});

test("HTTP fallback queues concurrent commands", () => {
  const clientId = registerHttp("queue");
  SendArbitraryDataToClient("one", {}, undefined, clientId);
  SendArbitraryDataToClient("two", {}, undefined, clientId);
  assert.equal(getClientById(clientId)?.pendingHttpCommands.length, 2);
});

test("fire-and-forget dispatch does not retain a response resolver route", () => {
  const clientId = registerHttp("fire-and-forget");
  const requestId = SendArbitraryDataToClient("execute", {}, undefined, clientId, false);
  assert.equal(typeof requestId, "string");
  assert.equal(requestToClientId.has(requestId as string), false);
});

test("a different client cannot resolve another client's request", async () => {
  const expected = registerHttp("expected");
  const attacker = registerHttp("attacker");
  const requestId = SendArbitraryDataToClient("inspect", {}, undefined, expected);
  assert.equal(typeof requestId, "string");
  const responsePromise = GetResponseOfIdFromClient(requestId as string, 500);
  handleRobloxResponse({ id: requestId as string, output: "wrong" }, attacker);
  handleRobloxResponse({ id: requestId as string, output: "right" }, expected);
  assert.equal((await responsePromise).output, "right");
});

test("disconnect clears an active client", () => {
  const clientId = registerHttp("active");
  assert.equal(setActiveClientId(clientId), true);
  unregisterClient(clientId);
  assert.equal(SendArbitraryDataToClient("execute", {}), null);
});

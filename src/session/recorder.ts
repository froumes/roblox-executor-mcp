import crypto from "node:crypto";

export interface SessionEvent {
  at: number;
  kind: "dispatch" | "response";
  tool: string;
  requestId?: string;
  data?: unknown;
}

export interface RecordedSession {
  id: string;
  name: string;
  startedAt: number;
  stoppedAt?: number;
  events: SessionEvent[];
}

const sessions = new Map<string, RecordedSession>();
let activeSessionId: string | undefined;

export function startSession(name: string): RecordedSession {
  if (activeSessionId) throw new Error("A recording session is already active.");
  const session = { id: crypto.randomUUID(), name, startedAt: Date.now(), events: [] };
  sessions.set(session.id, session);
  activeSessionId = session.id;
  return session;
}

export function stopSession(): RecordedSession | undefined {
  if (!activeSessionId) return undefined;
  const session = sessions.get(activeSessionId);
  if (session) session.stoppedAt = Date.now();
  activeSessionId = undefined;
  return session;
}

export function recordSessionEvent(event: Omit<SessionEvent, "at">): void {
  if (!activeSessionId) return;
  sessions.get(activeSessionId)?.events.push({ at: Date.now(), ...event });
}

export function getSession(id: string): RecordedSession | undefined {
  return sessions.get(id);
}

export function listSessions(): RecordedSession[] {
  return [...sessions.values()];
}

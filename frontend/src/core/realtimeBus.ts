import type { DataChangedPayload } from "./socket";

type RealtimeListener = (payload: DataChangedPayload) => void;

const listeners = new Set<RealtimeListener>();

export function subscribeRealtime(listener: RealtimeListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publishRealtime(payload: DataChangedPayload): void {
  for (const listener of listeners) {
    listener(payload);
  }
}

export function matchesRealtimeResource(
  payload: DataChangedPayload,
  resources: string[],
): boolean {
  return resources.includes(payload.resource);
}

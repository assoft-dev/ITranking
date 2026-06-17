import { useEffect, useRef } from "react";
import {
  matchesRealtimeResource,
  subscribeRealtime,
} from "@core/realtimeBus";
import { getRealtimeSocketId } from "@core/socket";

const DEFAULT_DEBOUNCE_MS = 400;

export interface UseRealtimeResourceOptions {
  enabled?: boolean;
  debounceMs?: number;
}

export function useRealtimeResource(
  resources: string | string[],
  onChanged: () => void,
  options: UseRealtimeResourceOptions = {},
): void {
  const { enabled = true, debounceMs = DEFAULT_DEBOUNCE_MS } = options;
  const resourceList = Array.isArray(resources) ? resources : [resources];
  const onChangedRef = useRef(onChanged);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    onChangedRef.current = onChanged;
  }, [onChanged]);

  useEffect(() => {
    if (!enabled) return;

    const scheduleRefresh = () => {
      if (timeoutRef.current != null) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => {
        onChangedRef.current();
      }, debounceMs);
    };

    const unsubscribe = subscribeRealtime((payload) => {
      const ownSocketId = getRealtimeSocketId();
      if (payload.sourceSocketId && payload.sourceSocketId === ownSocketId) {
        return;
      }
      if (!matchesRealtimeResource(payload, resourceList)) {
        return;
      }
      scheduleRefresh();
    });

    return () => {
      unsubscribe();
      if (timeoutRef.current != null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [enabled, debounceMs, resourceList.join("|")]);
}

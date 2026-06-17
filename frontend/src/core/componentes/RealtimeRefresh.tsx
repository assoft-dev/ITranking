import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { publishRealtime } from "@core/realtimeBus";
import {
  getRealtimeSocket,
  type DataChangedPayload,
} from "@core/socket";

const RELOAD_DEBOUNCE_MS = 800;

function isPosPath(pathname: string): boolean {
  return pathname.startsWith("/pos");
}

function isGranularPath(pathname: string): boolean {
  return (
    pathname.startsWith("/recursos-humanos") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/comercial")
  );
}

function isRealtimePath(pathname: string): boolean {
  return (
    isGranularPath(pathname) ||
    isPosPath(pathname) ||
    pathname.startsWith("/comercial")
  );
}

export function RealtimeRefresh() {
  const location = useLocation();
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRealtimePath(location.pathname)) return;

    const socket = getRealtimeSocket();
    if (!socket) return;

    const onDataChanged = (payload: DataChangedPayload) => {
      if (payload.sourceSocketId && payload.sourceSocketId === socket.id) {
        return;
      }

      if (isGranularPath(location.pathname)) {
        publishRealtime(payload);
        return;
      }

      if (isPosPath(location.pathname)) {
        if (timeoutRef.current != null) {
          window.clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = window.setTimeout(() => {
          window.location.reload();
        }, RELOAD_DEBOUNCE_MS);
      }
    };

    socket.on("data:changed", onDataChanged);

    return () => {
      socket.off("data:changed", onDataChanged);
      if (timeoutRef.current != null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [location.pathname]);

  return null;
}

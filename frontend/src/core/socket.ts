import { io, type Socket } from "socket.io-client";
import { getToken } from "./tokenStorage";

const SOCKET_ID_WAIT_MS = 5000;

export interface DataChangedPayload {
  method: string;
  path: string;
  resource: string;
  timestamp: string;
  sourceSocketId?: string | null;
}

let socket: Socket | null = null;

function socketBaseUrl(): string {
  const apiUrl = MODE() === "production"
    ? import.meta.env.VITE_API_URL_PROD
    : import.meta.env.VITE_API_URL_DEV;

  if (!apiUrl) {
    return import.meta.env.DEV ? "http://localhost:3000" : window.location.origin;
  }

  try {
    const url = new URL(apiUrl, window.location.origin);
    return url.origin;
  } catch {
    return String(apiUrl).replace(/\/api\/?$/, "");
  }
}

function MODE() {
  return import.meta.env.MODE;
}

function getSocketToken(): string | null {
  return getToken();
}

function ensureRealtimeSocket(): Socket | null {
  const token = getSocketToken();
  if (!token) return null;

  if (!socket) {
    socket = io(socketBaseUrl(), {
      autoConnect: false,
      auth: { token },
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socket.on("connect_error", (error) => {
      console.warn("Erro ao ligar socket realtime:", error.message);
    });
  }

  socket.auth = { token };
  return socket;
}

export function getRealtimeSocket(): Socket | null {
  const realtimeSocket = ensureRealtimeSocket();
  if (!realtimeSocket) return null;
  if (!realtimeSocket.connected) realtimeSocket.connect();
  return realtimeSocket;
}

export function getRealtimeSocketId(): string | null {
  return socket?.connected ? socket.id ?? null : null;
}

export function waitForRealtimeSocketId(timeoutMs = SOCKET_ID_WAIT_MS): Promise<string | null> {
  const realtimeSocket = ensureRealtimeSocket();
  if (!realtimeSocket) return Promise.resolve(null);
  if (realtimeSocket.connected && realtimeSocket.id) {
    return Promise.resolve(realtimeSocket.id);
  }

  return new Promise((resolve) => {
    let settled = false;

    const finish = (socketId: string | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      realtimeSocket.off("connect", onConnect);
      realtimeSocket.off("connect_error", onConnectError);
      resolve(socketId);
    };

    const onConnect = () => finish(realtimeSocket.id ?? null);
    const onConnectError = () => finish(null);
    const timeoutId = window.setTimeout(() => finish(realtimeSocket.id ?? null), timeoutMs);

    realtimeSocket.once("connect", onConnect);
    realtimeSocket.once("connect_error", onConnectError);
    if (!realtimeSocket.connected) realtimeSocket.connect();
  });
}

export function disconnectRealtimeSocket(): void {
  socket?.disconnect();
  socket = null;
}

import { API_BASE_URL } from "./api";

function toWebSocketBaseUrl(baseUrl) {
  if (baseUrl.startsWith("https://")) {
    return baseUrl.replace("https://", "wss://");
  }

  return baseUrl.replace("http://", "ws://");
}

export function connectRealtime(token, handlers = {}) {
  if (!token) {
    return null;
  }

  const baseUrl = toWebSocketBaseUrl(API_BASE_URL);
  const socket = new WebSocket(`${baseUrl}/ws?token=${encodeURIComponent(token)}`);

  socket.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload?.type && handlers[payload.type]) {
        handlers[payload.type](payload.payload);
      }
    } catch (error) {
      // Ignore malformed realtime payloads in dev.
    }
  };

  return socket;
}

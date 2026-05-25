import { useEffect, useRef } from "react";
import { connectRealtime } from "../lib/realtime";

export function mergeNotificationList(currentNotifications, incomingNotification) {
  const existingIndex = currentNotifications.findIndex(
    (notification) => notification.id === incomingNotification.id
  );

  if (existingIndex === -1) {
    return [incomingNotification, ...currentNotifications];
  }

  return currentNotifications.map((notification) =>
    notification.id === incomingNotification.id ? incomingNotification : notification
  );
}

export default function useNotificationStream(token, onNotification) {
  const handlerRef = useRef(onNotification);

  useEffect(() => {
    handlerRef.current = onNotification;
  }, [onNotification]);

  useEffect(() => {
    const socket = connectRealtime(token, {
      "notification:new": (payload) => {
        handlerRef.current?.(payload);
      },
    });

    return () => {
      socket?.close();
    };
  }, [token]);
}

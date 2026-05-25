const NOTIFICATION_READ_EVENT = "padel-booking:notification-read";

export function emitNotificationRead(notificationId) {
  if (typeof window === "undefined" || !notificationId) {
    return;
  }

  window.dispatchEvent(
    new CustomEvent(NOTIFICATION_READ_EVENT, {
      detail: { notificationId },
    })
  );
}

export function subscribeToNotificationRead(listener) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleEvent = (event) => {
    listener(event.detail?.notificationId);
  };

  window.addEventListener(NOTIFICATION_READ_EVENT, handleEvent);

  return () => {
    window.removeEventListener(NOTIFICATION_READ_EVENT, handleEvent);
  };
}

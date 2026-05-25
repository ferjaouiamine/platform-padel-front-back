export const SESSION_STORAGE_KEY = "padel-booking-session";
export const AUTH_FLASH_STORAGE_KEY = "padel-booking-auth-flash";

export function getStoredSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

export function saveSession(session) {
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_FLASH_STORAGE_KEY);

  const keysToRemove = [];
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (key && key.startsWith("padel-booking")) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => {
    window.localStorage.removeItem(key);
  });
}

export function saveAuthFlashMessage(message) {
  window.sessionStorage.setItem(AUTH_FLASH_STORAGE_KEY, message);
}

export function consumeAuthFlashMessage() {
  const message = window.sessionStorage.getItem(AUTH_FLASH_STORAGE_KEY);

  if (message) {
    window.sessionStorage.removeItem(AUTH_FLASH_STORAGE_KEY);
  }

  return message || "";
}

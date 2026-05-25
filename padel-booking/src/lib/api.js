import { getStoredSession } from "./session";

const configuredBaseUrl = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

function inferBackendBaseUrl() {
  if (typeof window !== "undefined") {
    const { protocol, hostname } = window.location;
    if (["localhost", "127.0.0.1"].includes(hostname)) {
      return `${protocol}//${hostname}:5000`;
    }
  }

  return "http://localhost:5000";
}

export const API_BASE_URL = configuredBaseUrl || inferBackendBaseUrl();

function listCandidateBaseUrls() {
  const inferredBaseUrl = inferBackendBaseUrl();
  return [...new Set([configuredBaseUrl, inferredBaseUrl, "http://localhost:5000", "http://127.0.0.1:5000"].filter(Boolean))];
}

function describeBackendTarget() {
  if (configuredBaseUrl) {
    return configuredBaseUrl;
  }

  return listCandidateBaseUrls().join(" ou ");
}

function shouldRetryOnAlternateBackend(response, text) {
  if (response.ok) {
    return false;
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/html")) {
    return true;
  }

  return /Cannot (GET|POST|PUT|PATCH|DELETE) \/api\//i.test(text || "");
}

export async function apiRequest(path, options = {}) {
  const session = getStoredSession();
  const headers = new Headers(options.headers || {});

  if (!headers.has("Content-Type") && options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (!headers.has("Authorization") && session?.token) {
    headers.set("Authorization", `Bearer ${session.token}`);
  }

  let lastError = null;
  const candidateBaseUrls = listCandidateBaseUrls();

  for (const baseUrl of candidateBaseUrls) {
    let response;

    try {
      response = await fetch(`${baseUrl}${path}`, {
        method: options.method || "GET",
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
    } catch (error) {
      lastError = error;
      continue;
    }

    const text = await response.text();
    let payload = null;

    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (error) {
        payload = { message: text };
      }
    }

    if (response.ok) {
      return payload;
    }

    if (shouldRetryOnAlternateBackend(response, text) && baseUrl !== candidateBaseUrls.at(-1)) {
      continue;
    }

    throw new Error(payload?.message || "Erreur reseau");
  }

  throw new Error(
    `Impossible de contacter le backend via ${describeBackendTarget()}. Verifiez que l'API est lancee puis redemarrez le frontend si besoin.${lastError?.message ? ` (${lastError.message})` : ""}`
  );
}

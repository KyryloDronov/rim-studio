/** User dismissed the cookie notice (analytics always runs). */
export const COOKIE_NOTICE_STORAGE_KEY = "rim-studio:cookie-notice";

export function hasAcknowledgedCookieNotice(): boolean {
  if (globalThis.window === undefined) return false;
  try {
    return globalThis.localStorage.getItem(COOKIE_NOTICE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function acknowledgeCookieNotice(): void {
  if (globalThis.window === undefined) return;
  try {
    globalThis.localStorage.setItem(COOKIE_NOTICE_STORAGE_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

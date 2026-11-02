/** Unique id shared by browser Pixel and Conversions API (dedup). */
export function createMetaEventId(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  return `meta-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/** Google Tag Manager container ID — set in Vercel / `.env.local`. */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";

export function isGtmConfigured(): boolean {
  return /^GTM-[A-Z0-9]+$/i.test(GTM_ID);
}

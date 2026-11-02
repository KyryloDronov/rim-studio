/** Public Meta Pixel id — safe for the browser. */
export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";

/** Domain verification content for `<meta name="facebook-domain-verification">`. */
export const META_DOMAIN_VERIFICATION =
  process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION?.trim() ?? "";

export function isMetaPixelConfigured(): boolean {
  return META_PIXEL_ID.length > 0;
}

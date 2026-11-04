import {
  STUDIO_EMAIL,
  STUDIO_PHONE_DISPLAY,
} from "@/content/studio-location";

/**
 * Dane prawne administratora (siedziba / NIP).
 * Adres na mapach i w kontakcie klienta = `studio-location.ts` (Pruszków)
 * — to osobny adres studia, nie siedziba KRS.
 */
export const LEGAL_ENTITY = {
  brandName: "Rim Studio",
  companyName: "RIM STUDIO Spółka z ograniczoną odpowiedzialnością",
  email: STUDIO_EMAIL,
  phone: STUDIO_PHONE_DISPLAY,
  city: "Warszawa",
  country: "Polska",
  /** Adres siedziby (KRS) — nie pin na mapie. */
  registeredAddress: "ul. Wolińska 4, 03-699 Warszawa",
  /** NIP (10 cyfr). */
  nip: "5243068549",
  /** NIP w formacie VAT UE. */
  vatUe: "PL5243068549",
  krs: "0001229894",
  /** Uzupełnij, gdy będzie w dokumentach. */
  regon: "",
} as const;

export type LegalPlaceholderKey = keyof typeof LEGAL_PLACEHOLDER_MAP;

const LEGAL_PLACEHOLDER_MAP = {
  brandName: LEGAL_ENTITY.brandName,
  companyName: LEGAL_ENTITY.companyName,
  email: LEGAL_ENTITY.email,
  phone: LEGAL_ENTITY.phone,
  city: LEGAL_ENTITY.city,
  country: LEGAL_ENTITY.country,
  registeredAddress: LEGAL_ENTITY.registeredAddress,
  nip: LEGAL_ENTITY.nip,
  vatUe: LEGAL_ENTITY.vatUe,
  krs: LEGAL_ENTITY.krs,
  regon: LEGAL_ENTITY.regon,
} as const;

/** Podstawia `{{klucz}}` w tekstach polityki / regulaminu. */
export function fillLegalPlaceholders(text: string): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    const value = LEGAL_PLACEHOLDER_MAP[key as LegalPlaceholderKey];
    return value ?? match;
  });
}

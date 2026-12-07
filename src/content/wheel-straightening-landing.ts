import type { Locale } from "@/i18n/types";

export type WheelStraighteningStickyCopy = Readonly<{
  call: string;
  whatsapp: string;
}>;

const stickyByLocale: Record<Locale, WheelStraighteningStickyCopy> = {
  pl: {
    call: "Zadzwoń",
    whatsapp: "WhatsApp",
  },
  ru: {
    call: "Позвонить",
    whatsapp: "WhatsApp",
  },
};

export function getWheelStraighteningLandingCopy(locale: Locale): Readonly<{
  sticky: WheelStraighteningStickyCopy;
}> {
  return { sticky: stickyByLocale[locale] };
}

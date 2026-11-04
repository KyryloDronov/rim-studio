# Big Tech standards plan — Rim Studio

План доведения разметки, Schema.org, SEO и Web A11y до уровня ожиданий Google / Apple / Meta / Microsoft (rich results, Accessibility Tree, social previews, Core Web Vitals).

**Ограничение:** дизайн и визуальный язык **не меняем**. Только семантика, метаданные, JSON-LD, фокус/клавиатура, контраст токенов где это не ломает бренд, performance/headers без UI-редизайна.

**Связанные доки:** `docs/SEO_STRONY.md`, `docs/META_PIXEL.md`, `docs/DANE_PRAWNE.md`.

---

## 0. Краткий вердикт аудита

| Область     | Сейчас                                                         | Цель                                                  |
| ----------- | -------------------------------------------------------------- | ----------------------------------------------------- |
| Schema.org  | `AutoRepair` + `Organization` + `WebSite` + `FAQPage` (услуги) | Полный entity graph + page-level types                |
| Meta / OG   | title/description/hreflang/canonical — ок; **нет `og:image`**  | Social preview + Twitter large image                  |
| A11y        | Сильные dialogs, FAQ, `focus-visible`, reduced-motion          | Skip/`<main>`, trap в Menu/Lightbox, формы ARIA       |
| Семантика   | header/footer/sections; **нет `<main>`**                       | Landmarks + heading levels                            |
| Privacy     | Meta Pixel/CAPI есть; cookie banner — нет                      | Consent layer под RODO (если не «strictly necessary») |
| Security    | Нет CSP / security headers в `next.config`                     | Baseline headers                                      |
| Performance | `next/image`, `optimizePackageImports`, sizes                  | LCP/CLS/INP hardening без смены дизайна               |

Сайт уже сильнее типичного marketing-лендинга (AutoRepair, hreflang, FAQ JSON-LD, native `<dialog>`, reduced-motion). Ниже — максимум, что ещё имеет смысл.

---

## 1. Schema.org / JSON-LD

### 1.1 Уже есть (не трогать без нужды)

| Тип            | Файл                                      | Заметки                                       |
| -------------- | ----------------------------------------- | --------------------------------------------- |
| `AutoRepair`   | `src/components/Seo/SiteJsonLd.tsx`       | Правильный subtype для мастерской дисков      |
| `Organization` | то же                                     | `sameAs` Instagram + Facebook                 |
| `WebSite`      | то же                                     | Без `SearchAction` — корректно (поиска нет)   |
| `FAQPage`      | `src/components/FaqSection/FaqJsonLd.tsx` | Только на service landings — по гайдам Google |

Источники NAP: `src/content/studio-location.ts`. Юр. поля: `src/content/legal-entity.ts` (NIP/KRS — **плейсхолдеры**, в schema **не класть** пока не заполнены).

### 1.2 P0 — LocalBusiness / Organization polish

| Задача                                                                                                 | Зачем                                                         | Где                            |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- | ------------------------------ |
| Заполнить `image` (сейчас `[]`) absolute URL лого/hero                                                 | Google Local / Knowledge — image почти обязателен для полноты | `SiteJsonLd.tsx`               |
| Добавить `logo` на `Organization` (`ImageObject` или URL)                                              | Organization rich / brand                                     | то же + asset в `public/`      |
| `getPublicSiteUrl()` вместо хардкода `STUDIO_PUBLIC_SITE_URL`                                          | Staging/preview не расходятся с `metadataBase` / sitemap      | `SiteJsonLd.tsx`               |
| Переиспользовать `STUDIO_SOCIAL` для `sameAs`                                                          | Один source of truth                                          | `studio-location.ts` → JSON-LD |
| Связать граф: `WebSite.publisher` → `#organization`; `AutoRepair.parentOrganization` → `#organization` | Entity resolution                                             | `SiteJsonLd.tsx`               |
| Опционально: `hasMap`, `currenciesAccepted: "PLN"`, `paymentAccepted`                                  | LocalBusiness completeness                                    | то же                          |
| Опционально: стабильный Booksy / Google Maps place URL в `sameAs`                                      | Сигнал бренда                                                 | только если есть публичный URL |

### 1.3 P1 — Page-level schema

| Тип                                         | Страницы                                                     | Источник данных                                                               |
| ------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `BreadcrumbList`                            | `/services`, `/services/*`, `/about`, `/contact`, `/legal/*` | `PUBLIC_ROUTES` + i18n labels                                                 |
| `Service` (+ `provider` → `#localbusiness`) | 7 service landings                                           | SEO copy + menu titles                                                        |
| `ContactPage`                               | `/contact`                                                   | page + NAP                                                                    |
| `AboutPage`                                 | `/about`                                                     | **сначала** обогатить body (сейчас тонкий `ContentPage`), иначе schema пустая |
| `Offer` / `PriceSpecification` (осторожно)  | service + pricing panels                                     | только чистые числовые PLN; «od …» → `minPrice` или не размечать              |

Реализация: маленькие компоненты рядом с `SiteJsonLd` / `FaqJsonLd` (например `BreadcrumbJsonLd`, `ServiceJsonLd`), без визуальных изменений.

### 1.4 P2 — Reviews / AggregateRating — **осознанно не спешить**

Тестымониалы + скрины Google Reviews уже на сайте (`testimonials`, `public/img/reviews/`).

- Google **не любит** self-serving star markup ради rich stars в SERP.
- Звёзды лучше тянуть через **Google Business Profile**.
- Если когда-нибудь добавлять `Review`: только цитаты, видимые на странице, с автором; **не** выдумывать `AggregateRating`.

### 1.5 Чего не делать

- Не добавлять `SearchAction` без реального search endpoint.
- Не публиковать `vatID` / `taxID` с `0000000000`.
- Не дублировать FAQ JSON-LD на home, если FAQ UI там нет.
- Не менять `AutoRepair` на generic `LocalBusiness`.

---

## 2. SEO metadata & social (Big Tech previews)

Сборка: `src/lib/seo-metadata.ts`. Копия: `src/i18n/seo/{pl,ru}.ts`. Документ факта: `docs/SEO_STRONY.md`.

### 2.1 Уже хорошо

- Уникальные title/description/keywords на все публичные URL
- Canonical + hreflang `pl-PL` / `ru-RU` / `x-default`
- Open Graph locale + alternateLocale
- Sitemap из `PUBLIC_ROUTES` × locales (`src/app/sitemap.ts`)
- `robots.ts`, PWA/icons, `html lang` из `x-locale`

### 2.2 P0

| Задача                                        | Детали                                                                                                                                                                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`og:image` + Twitter image**                | Дефолтный absolute image в `buildPageMetadata`; позже per-service stills                                                                                                                                               |
| Twitter `summary` → **`summary_large_image`** | После появления image                                                                                                                                                                                                  |
| **Двойной бренд в `<title>`**                 | Layout template `` `%s · Rim Studio` `` + SEO titles уже с `\| Rim Studio` → риск `… \| Rim Studio · Rim Studio`. Фикс: либо убрать бренд из SEO strings, либо `title: { absolute: seo.title }` для уже брендированных |

### 2.3 P1

| Задача                                        | Детали                                                        |
| --------------------------------------------- | ------------------------------------------------------------- |
| Sitemap: `x-default` в `alternates.languages` | Сейчас есть в metadata, нет в sitemap                         |
| Sitemap priority / changeFrequency            | Legal ↓, key services ↑; не всегда `lastModified: new Date()` |
| Google Search Console verification meta       | Опционально рядом с Facebook domain verify                    |
| Per-page OG images                            | Hero/service stills 1200×630                                  |

### 2.4 P2

- About page: контент под SEO ambition, затем `AboutPage` JSON-LD
- Keywords meta оставить (Bing); Google игнорирует — не приоритет

---

## 3. Web Accessibility (WCAG 2.2 AA, без смены дизайна)

### 3.1 Уже сильно

- Native `<dialog>` + `showModal()` в `Modal`, `ContactSheet`
- FAQ accordion: `aria-expanded` / `aria-controls`
- Широкий `:focus-visible` и `prefers-reduced-motion`
- Decorative video в `aria-hidden`; иконки чаще с labels
- Consultation form: `autoComplete`, `aria-invalid`, `aria-describedby`
- Testimonials quote: `aria-live="polite"`
- `html lang` SSR + client sync (`SiteShell`)

### 3.2 P0 — landmarks & focus

| Задача                                                                                                   | Файл(ы)                                                                                           |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Обернуть page content в **`<main id="main-content">`**                                                   | `SiteShell.tsx` (сейчас plain `div`)                                                              |
| **Skip link** первым focusable → `#main-content`                                                         | `SiteShell` / `Header` (визуально можно off-screen до focus — стандартный паттерн, не «редизайн») |
| **Menu:** focus trap + initial focus + restore to menu button; `inert` на фоне **или** native `<dialog>` | `Menu/index.tsx`                                                                                  |
| **GalleryLightbox:** native dialog / trap + restore opener                                               | `WorkGallery/GalleryLightbox.tsx`                                                                 |
| Не держать closed Menu как `role="dialog"` в AT                                                          | `Menu/index.tsx`                                                                                  |

### 3.3 P1 — forms, headings, APG

| Задача                                                                                                   | Файл(ы)                             |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `aria-invalid` + `aria-describedby` + `autoComplete` на ContactSheet / ContactPage / VisitMap            | forms + pages                       |
| `TextInput`: прокидывать `invalid` → `aria-invalid`                                                      | `forms/TextInput.tsx`               |
| Testimonials: реальный **`h2`** (eyebrow оставить стилем)                                                | `TestimonialsSection`               |
| FAQ section: родительский **`h2`**, items остаются `h3`                                                  | `FaqSection`                        |
| Tabs / MediaThumbStrip / lightbox thumbs: полные arrow keys **или** downgrade с ложного `role="tablist"` | `Tabs`, `MediaThumbStrip`, lightbox |
| Footer columns → `<nav aria-label={title}>`                                                              | `Footer`                            |
| Локализовать a11y strings Header / LocaleSwitcher (сейчас EN)                                            | dictionaries + components           |
| CardSlider / testimonials: ArrowLeft/Right на focused region                                             | optional keyboard parity            |

### 3.4 P2 — contrast & polish

| Задача                                                                  | Заметки                                                                                                                  |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Измерить `--foreground-muted` (`#5d7183`) на `--background` (`#333e48`) | Высокий риск < 4.5:1; поднять muted **минимально** в токене или ограничить large text — без смены палитры бренда целиком |
| FAQ answer `white / 0.62`                                               | Проверить на живом фоне                                                                                                  |
| ContactSheet: focus close/first field; `aria-hidden` на decorative X    | parity с Modal                                                                                                           |
| Booksy third-party: задокументировать residual a11y risk                | уже Escape + labeled FAB                                                                                                 |
| Live announce route/preloader completion                                | только если жалуются SR-пользователи                                                                                     |

### 3.5 Modern a11y checklist

| Паттерн                  | Статус → цель                           |
| ------------------------ | --------------------------------------- |
| Native `<dialog>`        | Modal/ContactSheet ✅ → Menu + Lightbox |
| `inert`                  | ❌ → на фон оверлеев                    |
| `:focus-visible`         | ✅                                      |
| `prefers-reduced-motion` | ✅                                      |
| Skip + `<main>`          | ❌ → P0                                 |

---

## 4. Semantic HTML & i18n chrome

| Задача                                                                                         | Приоритет |
| ---------------------------------------------------------------------------------------------- | --------- |
| `<main>` + skip                                                                                | P0        |
| Header: при желании `<nav aria-label>` вокруг primary actions (menu/contact) — не ломая layout | P2        |
| Footer nav labels                                                                              | P1        |
| BCP-47 consistency (`pl-PL` / `ru-RU`) везде                                                   | уже ок    |
| Не хардкодить EN aria на PL/RU UI                                                              | P1        |

---

## 5. Performance / Core Web Vitals (тренды без редизайна)

Не трогаем композицию секций. Улучшаем доставку.

### 5.1 Уже есть

- Next 16 + `next/image` + `sizes` на ключевых карточках
- `experimental.optimizePackageImports` для lucide/motion
- Dynamic Footer, preloader session skip
- Card video `preload="none"` где уместно

### 5.2 P1

| Задача                                                                                         | Зачем                                 |
| ---------------------------------------------------------------------------------------------- | ------------------------------------- |
| Аудит LCP: hero video vs poster/LCP image                                                      | Video LCP часто хуже static poster    |
| Не грузить `preload="auto"` на всех bg video сразу (Footer/Menu/Hero)                          | Bandwidth / TBT на mobile             |
| Явный `fetchPriority="high"` только на LCP candidate                                           | Next Image priority уже частично есть |
| Fonts: если остаются system stack — ок; если подключат web fonts — `next/font` + `size-adjust` | CLS                                   |
| Mapbox / Booksy: lazy init до первого взаимодействия или viewport                              | INP / JS weight                       |

### 5.3 P2

- CLS: резерв размеров под phone mockup / gallery (уже частично через aspect)
- INP: длинные GSAP/Lenis handlers — `requestAnimationFrame` / reduce work on low-end (без визуальных изменений)
- Optional: `Report-To` / web-vitals logging в аналитику (после consent)

---

## 6. Privacy, consent, tracking (PL / RODO)

Meta Pixel + CAPI уже подключены (`docs/META_PIXEL.md`). Privacy copy намекает на будущий cookie banner.

| Задача                                           | Приоритет                                             | Заметки                                                          |
| ------------------------------------------------ | ----------------------------------------------------- | ---------------------------------------------------------------- |
| Cookie / consent banner (necessary vs marketing) | P0 **юридически**, если Pixel не «strictly necessary» | Не меняет дизайн секций — отдельный chrome layer                 |
| Gate Pixel/CAPI до consent                       | P0 вместе с баннером                                  | Согласовать с `MetaPixel`                                        |
| Обновить privacy cookies section в dictionaries  | P0 с баннером                                         | PL + RU                                                          |
| Заполнить реальные NIP/KRS/REGON                 | P1 legal                                              | `legal-entity.ts` + `DANE_PRAWNE.md` — **до** schema identifiers |

---

## 7. Security & platform headers

`next.config.ts` сейчас без security headers.

| Header                                | Приоритет | Цель                                                                          |
| ------------------------------------- | --------- | ----------------------------------------------------------------------------- |
| `Strict-Transport-Security`           | P1        | HTTPS enforce                                                                 |
| `X-Content-Type-Options: nosniff`     | P1        | MIME sniff                                                                    |
| `Referrer-Policy`                     | P1        | `strict-origin-when-cross-origin` типично                                     |
| `Permissions-Policy`                  | P1        | camera/mic/geo off где не нужны                                               |
| `Content-Security-Policy`             | P2        | Аккуратно: Mapbox, Meta, Booksy, Vercel — нужен allowlist; начать report-only |
| `X-Frame-Options` / `frame-ancestors` | P1/P2     | Clickjacking                                                                  |

---

## 8. Quality gates (как Big Tech держит планку)

| Инструмент                                                           | Когда                           |
| -------------------------------------------------------------------- | ------------------------------- |
| Google Rich Results Test + Schema Validator                          | После каждого JSON-LD P0/P1     |
| Lighthouse Accessibility + Best Practices                            | После landmarks/focus P0        |
| axe / `@axe-core/react` в CI (smoke)                                 | P2                              |
| PageSpeed Insights mobile (LCP/INP/CLS)                              | После media preload audit       |
| Facebook Sharing Debugger / Twitter Card Validator                   | После og:image                  |
| Manual keyboard pass: Tab, Esc, arrows на Menu/Lightbox/Tabs/sliders | Обязательно перед merge P0 a11y |
| Screen reader spot-check (VoiceOver) home + contact + one service    | P1                              |

---

## 9. Roadmap (порядок внедрения)

### Phase A — P0 (1–2 спринта, максимальный ROI)

1. ~~Fix title absolute/template double brand~~ ✅
2. ~~Default `og:image` + Twitter large image~~ ✅
3. ~~LocalBusiness `image` + Organization `logo` + URL helpers в JSON-LD~~ ✅
4. ~~`<main>` + skip link~~ ✅
5. ~~Menu focus trap / restore~~ ✅
6. ~~GalleryLightbox focus trap / restore~~ ✅
7. ~~Consent strategy для Meta (баннер + gate)~~ ✅ (`CookieConsent` + Pixel gate)

### Phase B — P1

8. ~~`BreadcrumbList` + `Service` JSON-LD~~ ✅
9. ~~Sitemap x-default + priorities~~ ✅
10. ~~Form ARIA parity на всех лидах~~ ✅
11. ~~Heading hierarchy Testimonials + FAQ~~ ✅
12. ~~Tabs semantics fix~~ ✅ (arrows + Home/End; lightbox thumbs → `role=group`)
13. ~~Security headers baseline~~ ✅ (`next.config.ts`)
14. Real legal IDs when ready — **ждём данные от владельца** (не класть `000…` в schema)
15. ~~Hero/video LCP & preload audit~~ ✅ (hero `auto`; footer lazy IO; menu on-open; pricing `metadata`)

### Phase C — P2 / trends

16. ~~`ContactPage` / `AboutPage` / `CollectionPage` schema~~ ✅ (About body всё ещё тонкий)
17. Cautious `Offer` from pricing
18. ~~Contrast token nudge for muted text~~ ✅ (`--brand-ink-350` → `--foreground-muted`, FAQ answer 0.78)
19. ~~CSP report-only~~ ✅ (`Content-Security-Policy-Report-Only` в `next.config.ts`) → enforce later
20. Optional axe CI + web-vitals
21. Reviews markup — только если продукт/юрист ок и GBP не закрывает need

---

## 10. Definition of Done (максимум «как надо»)

- [ ] Rich Results Test: LocalBusiness/AutoRepair без critical warnings; FAQ валиден на услугах
- [ ] Sharing Debugger показывает корректный preview image PL/RU
- [ ] Titles без дубля бренда
- [ ] Keyboard: весь primary path без ловушек Tab; Esc закрывает все overlays и возвращает фокус
- [ ] Skip link → main работает
- [ ] Landmark list: banner, main, contentinfo (+ nav)
- [ ] Формы ошибок связаны с полями (`aria-describedby`)
- [ ] Pixel не стреляет до consent (если баннер в scope)
- [ ] Security headers на production
- [ ] Дизайн пиксель-в-пиксель как сейчас (допустимы: skip link on focus, focus rings уже есть)

---

## 11. Out of scope (намеренно)

- Редизайн секций, новая визуальная система, смена шрифтов «ради тренда»
- Выдуманный `AggregateRating` ради звёзд в SERP
- Site search + `SearchAction`
- Замена Embla/GSAP/Lenis ради a11y (улучшаем wrappers, не стек)
- Полный WCAG AAA

---

_Аудит по коду: Schema/SEO (`SiteJsonLd`, `seo-metadata`, sitemap, `SEO_STRONY.md`), A11y (`SiteShell`, Menu, Modal, ContactSheet, GalleryLightbox, forms, sections), platform (`next.config.ts`, Meta, legal placeholders). Дата плана: 2026-11-04._

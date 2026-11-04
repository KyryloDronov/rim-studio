# ТЗ: GA4 + Google Tag Manager + Data Layer + Google Ads

## Rim Studio (Next.js App Router, PL/RU)

Документ — полное техническое задание на интеграцию аналитики Google «как в бигтех».  
Опирается на уже существующую карту событий Meta Pixel (`docs/META_PIXEL.md`) и текущий сайт: формы консультации, услуги, контакт, Booksy, cookie-notice.

**Статус:** ТЗ (к реализации). Код GA4/GTM пока не подключён.

---

## 0. Цели

1. **GA4** — поведение пользователей, воронки, конверсии (лиды, контакты, просмотр услуг/цен).
2. **GTM + Data Layer** — единая шина событий с сайта → GA4, Google Ads и при необходимости другие теги (без правок кода при каждом новом пикселе).
3. **Google Ads** — корректный учёт конверсий (лиды / звонки / клики контакта) для оптимизации кампаний; remarketing-аудитории по услугам.
4. Согласованность с **Meta Pixel**: одни и те же бизнес-события, одни имена/ID контента, без двойной «магии» в разрозненных скриптах.
5. Учёт **Next.js SPA**: виртуальные page_view при смене `pathname` (в т.ч. `/` ↔ `/ru`).
6. Учёт **cookie-notice**: аналитика уже включена по умолчанию (баннер только уведомляет) — теги GA4/Ads можно грузить вместе с сайтом; при смене политики на opt-in — gate через тот же `cookie-consent`.

---

## 1. Архитектура (рекомендация Big Tech)

### 1.1. Принцип

| Слой               | Ответственность                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Сайт (Next.js)** | Только `dataLayer.push` + загрузка контейнера GTM. **Не** вызывать `gtag('event', …)` напрямую из компонентов (кроме аварийного fallback). |
| **GTM**            | Триггеры по событиям Data Layer → теги GA4 Configuration / GA4 Event / Google Ads Conversion / Remarketing.                                |
| **GA4**            | Отчёты, воронки, Audiences, экспорт в BigQuery (опционально).                                                                              |
| **Google Ads**     | Конверсии и аудитории, привязанные к тем же событиям через GTM.                                                                            |

```
UI / формы / клики
        │
        ▼
  src/lib/analytics/data-layer.ts   ← единый API сайта
        │  dataLayer.push({ event, ... })
        ▼
   Google Tag Manager (GTM-XXXX)
        ├─► GA4 Configuration + Events
        ├─► Google Ads Conversion tags
        └─► (опционально) другие пиксели
```

**Почему не «голый gtag на сайте»:** при росте рекламы (Ads + ещё сети) правки идут в GTM без деплоя. Сайт остаётся источником правды по _именованию_ событий.

### 1.2. Связь с Meta

|                | Meta (уже есть)                         | Google (это ТЗ)                                                                          |
| -------------- | --------------------------------------- | ---------------------------------------------------------------------------------------- |
| Транспорт      | `fbq` + CAPI Lead                       | Data Layer → GTM → GA4 / Ads                                                             |
| Имена контента | `leadContentName`, `viewContentForPath` | **те же** `content_name` / `content_ids`                                                 |
| Lead           | browser + server CAPI                   | GA4 `generate_lead` + Ads conversion (клиент; server-side Measurement Protocol — фаза 2) |

Рекомендация: общий модуль `src/lib/analytics/events.ts` (или расширение `content-names.ts`), из которого и Meta, и Data Layer берут payload. Сейчас можно начать с тонкого `dataLayer` рядом с Meta, без большого рефактора.

---

## 2. Аккаунты и доступы (со стороны заказчика)

Перед разработкой нужны:

| Что                                                                                                             | Зачем            |
| --------------------------------------------------------------------------------------------------------------- | ---------------- |
| Аккаунт **Google Analytics 4** + property «Rim Studio»                                                          | Отчёты           |
| **Measurement ID** вида `G-XXXXXXXX`                                                                            | Конфиг GA4 в GTM |
| Контейнер **GTM** (Web) → ID `GTM-XXXXXXX`                                                                      | Загрузка на сайт |
| Аккаунт **Google Ads** (если кампании уже есть / планируются)                                                   | Конверсии        |
| В Ads: создать действия конверсии (см. §6) → получить Conversion ID / Label **или** подключить через GA4 import | Теги в GTM       |
| Доступы разработчику: Edit в GTM, Viewer/Edit в GA4, Standard в Ads                                             | Настройка        |

**Env на сайте (Vercel):**

| Переменная                       | Публичная?                                 | Пример                            |
| -------------------------------- | ------------------------------------------ | --------------------------------- |
| `NEXT_PUBLIC_GTM_ID`             | да                                         | `GTM-XXXXXXX`                     |
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` | да (опционально, если дублировать вне GTM) | `G-XXXXXXXX`                      |
| `GA4_API_SECRET`                 | **нет**, только сервер                     | для Measurement Protocol (фаза 2) |

На старте достаточно **только GTM_ID**: GA4 Measurement ID хранится внутри GTM-тега Configuration, не обязательно в env сайта.

---

## 3. Установка GTM на Next.js

### 3.1. Контейнер

1. В корневом layout / `SiteShell` (после согласия-политики — у нас аналитика всегда on):
   - snippet GTM в `<head>` через `next/script` `beforeInteractive` **или** официальный паттерн Next + partytown (не обязательно на старте);
   - noscript iframe сразу после `<body>`.
2. Инициализация `window.dataLayer = window.dataLayer \|\| [];` **до** загрузки GTM.
3. Не дублировать контейнер при locale-навигации (shell уже persistent — как MetaPixel).

### 3.2. Consent Mode v2 (рекомендация Google 2024+)

Даже при «notice-only» баннере Big Tech обычно выставляет **Consent Mode**:

| Сигнал               | Стартовое значение (текущая политика сайта) |
| -------------------- | ------------------------------------------- |
| `analytics_storage`  | `granted`                                   |
| `ad_storage`         | `granted`                                   |
| `ad_user_data`       | `granted`                                   |
| `ad_personalization` | `granted`                                   |

Реализация: `gtag('consent', 'default', { … })` **до** GTM **или** Consent Initialization tag в GTM.  
Если позже сделаете opt-in — default `denied`, после кнопки «Принять» → `update` + `granted`.

---

## 4. Data Layer — контракт событий

### 4.1. Общие правила

- Каждое событие: `dataLayer.push({ event: '<имя>', ...params })`.
- Имена `event` — **snake_case**, стабильные, без локали в ключе.
- Всегда по возможности: `page_location`, `page_path`, `page_title`, `language` (`pl` / `ru`).
- Для конверсий: `event_id` (UUID) — тот же паттерн, что у Meta (дедуп / отладка / будущий MP).
- Не пушить PII в открытом виде (телефон, email). Для Ads Enhanced Conversions — отдельный согласованный хеш (фаза 2) или User-Provided Data в GTM по гайду Google.

### 4.2. Словарь событий (обязательный минимум)

Совпадает по смыслу с Meta.

| `event` (Data Layer)                | Когда                                                   | Ключевые параметры                                                          | GA4 event                                                        | Google Ads                              |
| ----------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------- |
| `page_view`                         | Первая загрузка + каждый client navigation              | `page_path`, `page_location`, `language`                                    | `page_view` (или GA4 Config с History Change — лучше явный push) | — / remarketing page                    |
| `view_item`                         | Открытие услуги / hub услуг                             | `item_id`, `item_name`, `content_ids`, `content_name`                       | `view_item`                                                      | Remarketing (dyn. remarketing optional) |
| `view_item_list` / `view_promotion` | Опционально: хаб услуг как список                       | `item_list_id: services-hub`                                                | `view_item_list`                                                 | —                                       |
| `view_pricing`                      | Секция цен (как Meta ViewContent pricing)               | `content_name: pricing-{tab}`                                               | custom `view_pricing` **или** `view_item` с category pricing     | —                                       |
| `generate_lead`                     | Успешная отправка **любой** формы заявки                | `lead_source`, `content_name`, `event_id`, `currency: PLN` (value optional) | `generate_lead`                                                  | **Primary conversion**                  |
| `contact`                           | Клик tel / WhatsApp / mailto / IG DM                    | `method`: `phone` \| `whatsapp` \| `email` \| `instagram`                   | custom `contact` или `click`                                     | Secondary conversion (опционально)      |
| `find_location`                     | Клик «маршрут» / Maps                                   | `method`: `google_directions`                                               | custom `find_location`                                           | Secondary (опционально)                 |
| `booksy_open`                       | Клик FAB / открытие виджета Booksy                      | —                                                                           | custom `booksy_open`                                             | Secondary / micro-conversion            |
| `booksy_book`                       | Если удастся детектить успешную запись (сложно, iframe) | —                                                                           | custom / фаза 2                                                  | —                                       |

### 4.3. Маппинг `lead_source` / `content_name`

Использовать те же ключи, что Meta (`src/lib/meta/content-names.ts`):

| Источник формы                            | `lead_source` / `content_name` |
| ----------------------------------------- | ------------------------------ |
| Hero consultation                         | `consultation-hero`            |
| Услуга wheel painting                     | `service-wheel-painting`       |
| … остальные услуги                        | `service-{pageKey}`            |
| Benefits / Process / About / Before-After | `section-*`                    |
| First visit promo                         | `first-visit-promo`            |
| Visit map callback                        | `visit-map-callback`           |
| Contact sheet                             | `contact-sheet-callback`       |
| Contact page                              | `contact-page-form`            |

### 4.4. Пример payload

```js
dataLayer.push({
  event: "generate_lead",
  event_id: "550e8400-e29b-41d4-a716-446655440000",
  lead_source: "contact-page-form",
  content_name: "contact-page-form",
  language: "pl",
  page_path: "/contact",
  page_location: "https://rim-studio.pl/contact",
  currency: "PLN",
  // value: 1  — только если бизнес задаст условную ценность лида
});
```

```js
dataLayer.push({
  event: "view_item",
  item_id: "wheelPainting",
  item_name: "service-wheel-painting",
  content_ids: ["wheelPainting"],
  content_name: "service-wheel-painting",
  language: "ru",
  page_path: "/ru/services/wheel-painting",
});
```

### 4.5. API в коде (целевой интерфейс)

```
src/lib/analytics/
  data-layer.ts     — push(), ensureDataLayer()
  track.ts          — trackPageView, trackViewItem, trackLead, trackContact, …
  gtm.tsx           — компонент GtmScript (layout)
```

Точки вызова — рядом с текущими `trackMeta*`:

| Место                                                | Событие                             |
| ---------------------------------------------------- | ----------------------------------- |
| `MetaPixel` / аналог `AnalyticsRouter` по `pathname` | `page_view` + `view_item` для услуг |
| `MetaViewContent` / pricing                          | `view_pricing`                      |
| После `submitConsultationRequest` ok                 | `generate_lead` (+ уже Meta Lead)   |
| Делегирование кликов tel/wa/mail/maps                | `contact` / `find_location`         |
| `BooksyWidget` open                                  | `booksy_open`                       |

---

## 5. Настройка GA4 (через GTM)

### 5.1. Теги

1. **GA4 Configuration**
   - Measurement ID `G-…`
   - Trigger: All Pages **или** Custom Event `page_view` (предпочтительно один явный page_view из Data Layer, чтобы не двоить с History Change).
   - Send page view: **false**, если page_view пушит сайт сам.

2. **GA4 Event** — по одному тегу (или один тег с Lookup) на:
   - `view_item`
   - `view_pricing` (если custom)
   - `generate_lead`
   - `contact`
   - `find_location`
   - `booksy_open`

### 5.2. Параметры события → GA4

Зарегистрировать Custom dimensions (Event-scoped), минимум:

| Параметр DL    | Dimension в GA4  |
| -------------- | ---------------- |
| `lead_source`  | Lead source      |
| `content_name` | Content name     |
| `language`     | Language         |
| `method`       | Contact method   |
| `event_id`     | Event ID (debug) |

### 5.3. Конверсии в GA4

Отметить как **Key events / Conversions**:

| Приоритет | Event                          |
| --------- | ------------------------------ |
| P0        | `generate_lead`                |
| P1        | `contact` (phone / whatsapp)   |
| P2        | `booksy_open`, `find_location` |

### 5.4. Аудитории GA4 (для Ads / remarketing)

| Audience           | Условие                                              |
| ------------------ | ---------------------------------------------------- |
| All visitors 30d   | sessions                                             |
| Viewed any service | `view_item`                                          |
| Viewed pricing     | `view_pricing`                                       |
| Lead submitters    | `generate_lead` (exclude from prospecting if needed) |
| High intent        | `view_item` + `contact` without lead                 |

---

## 6. Google Ads — что нужно именно «на сайте»

Краткий ответ: **отдельный hardcode `gtag.js` Ads на сайте не обязателен**, если всё идёт через GTM. На сайте достаточно Data Layer + GTM. В Ads/GTM настраиваются теги конверсий.

### 6.1. Обязательно для рекламы

1. **Conversion tracking**
   - Создать в Google Ads действие: «Отправка заявки» (Lead) → тип Submit lead form / Other.
   - Способ: **GTM** (Conversion ID + Conversion Label) **или** импорт key event из GA4 (`generate_lead`).
   - Импорт из GA4 проще на старте; прямой Ads tag в GTM — точнее для атрибуции Ads (рекомендуется **оба**: GA4 key event + primary Ads conversion на тот же `generate_lead` DL event, с аккуратной дедуп-настройкой в Ads).

2. **Remarketing / Audience tag**
   - Google Ads Remarketing tag **или** GA4 audiences → linked to Ads.
   - Достаточно GA4 Config в GTM + link GA4↔Ads.

3. **Enhanced Conversions** (рекомендуется Big Tech, фаза 2)
   - Передача хешированных email/phone при Lead.
   - На сайте: не логировать сырой телефон в DL; передавать в GTM User-Provided Data по инструкции Google **после** согласия/политики.
   - С текущим notice-only баннером — согласовать с юристом формулировку в privacy.

### 6.2. Не обязательно на первом релизе

| Фича                                      | Зачем                                | Когда                                 |
| ----------------------------------------- | ------------------------------------ | ------------------------------------- |
| Google Ads Call conversion (website call) | Учёт кликов `tel:` как конверсий Ads | Если крутите Call ads / много звонков |
| Offline conversions / CRM upload          | Статусы из Telegram → Ads            | Фаза 3                                |
| Dynamic remarketing feed                  | Карточки услуг в объявлениях         | Когда будет фид услуг                 |
| Floodlight / другие сети                  | —                                    | Нет                                   |

### 6.3. Конверсии Ads — целевая схема

| Conversion action     | Источник                       | Primary?            |
| --------------------- | ------------------------------ | ------------------- |
| Lead – form submit    | DL `generate_lead`             | **Да**              |
| Contact – phone click | DL `contact` + method=phone    | Нет (observational) |
| Contact – WhatsApp    | DL `contact` + method=whatsapp | Нет                 |
| Booksy open           | DL `booksy_open`               | Нет                 |

Ценность (`value`): по умолчанию без value или `1` PLN условно — зафиксировать с бизнесом.

---

## 7. SPA / Next.js — page_view

Как у Meta PageView:

1. Компонент `AnalyticsRouteListener` (client): `usePathname` → при смене пути:
   - `trackPageView({ page_path, language })`
   - если путь услуги → `trackViewItem(...)`
2. Не слать дубль на первом mount, если GTM Config уже шлёт page_view — **выбрать одну схему** (рекомендация: Config **без** automatic page view + только DL `page_view`).

Locale: `pl` без префикса, `ru` с `/ru` — в параметре `language` и в `page_path` уже отражено.

---

## 8. Cookie / privacy

Текущее состояние сайта:

- Баннер-уведомление, аналитика **всегда**.
- В privacy упомянуты аналитические/маркетинговые cookies (Meta Pixel).

**Дописка в ТЗ на контент (обязательно при внедрении):**

1. Обновить раздел cookies в `pl.ts` / `ru.ts`: добавить **Google Analytics 4**, **Google Tag Manager**, при Ads — **Google Ads** (cookies рекламы Google).
2. Указать цели: статистика, улучшение сайта, показ/измерение рекламы.
3. Ссылки: [Google Privacy](https://policies.google.com/privacy), при необходимости ads settings.

---

## 9. Отладка и приёмка

### 9.1. Инструменты

| Инструмент                                             | Проверка                        |
| ------------------------------------------------------ | ------------------------------- |
| GTM Preview                                            | Триггеры/теги на каждом событии |
| GA4 DebugView                                          | Параметры + key events          |
| Google Ads → Conversions → Diagnostics / Tag Assistant | Срабатывание conversion tag     |
| Chrome Tag Assistant / dataLayer console               | `window.dataLayer`              |

### 9.2. Чеклист приёмки (DoD)

- [ ] GTM грузится один раз, ID из env.
- [ ] Consent Mode default выставлен до тегов.
- [ ] `page_view` на hard load и на soft navigation PL↔RU и услуга↔услуга.
- [ ] `view_item` на всех 7 услугах + hub.
- [ ] `view_pricing` при показе блока цен (как Meta).
- [ ] `generate_lead` после **успешного** ответа `/api/consultation` со всех источников.
- [ ] `contact` / `find_location` на кликах (не на hover).
- [ ] `booksy_open` на открытии виджета.
- [ ] В GA4 key event `generate_lead` виден в DebugView < 60 с.
- [ ] В GTM Preview тег Ads Lead Conversion firing на `generate_lead` (если Ads подключён).
- [ ] Нет утечки сырого телефона/email в `dataLayer`.
- [ ] Privacy обновлена (Google).
- [ ] Не ломает Meta Pixel / CAPI.

### 9.3. Регрессии

- Preloader / RouteTransition не должны блокировать GTM.
- Booksy iframe — события только с нашей обёртки (open), не изнутри iframe.
- AdBlock: часть событий пропадёт; фаза 2 — GA4 Measurement Protocol для Lead с сервера (как Meta CAPI).

---

## 10. Фазы внедрения

### Фаза 1 — MVP (обязательная)

1. Env `NEXT_PUBLIC_GTM_ID` + компонент GTM.
2. `dataLayer` helper + события: `page_view`, `view_item`, `view_pricing`, `generate_lead`, `contact`, `find_location`, `booksy_open`.
3. GTM: GA4 Config + Event tags + key events.
4. Consent Mode default granted.
5. Обновить privacy.
6. Связка GA4 ↔ Google Ads (link) + импорт `generate_lead` **или** Ads conversion tag в GTM.

**Оценка:** ~1–2 дня разработки сайта + 0.5–1 день настройки GTM/GA4/Ads.

### Фаза 2 — усиление

1. Enhanced Conversions (хеш PII).
2. GA4 Measurement Protocol для `generate_lead` с сервера (`/api/consultation`) + тот же `event_id`.
3. Call conversion / отдельный Ads tag на `tel:`.
4. Аудитории + remarketing кампании.
5. BigQuery export (опционально).

### Фаза 3 — CRM / offline

1. Статусы лидов из Telegram → Offline conversion / GA4 Measurement Protocol.
2. Booksy booking success (если появится webhook/API).

---

## 11. Структура работ по файлам (ориентир для разработки)

| Задача         | Файлы                                                              |
| -------------- | ------------------------------------------------------------------ |
| GTM snippet    | `src/components/Analytics/Gtm.tsx`, `SiteShell` / `app/layout.tsx` |
| Data Layer API | `src/lib/analytics/data-layer.ts`, `track.ts`                      |
| Route listener | `src/components/Analytics/AnalyticsRouteListener.tsx`              |
| Lead           | рядом с Meta в `consultation-request` / success handlers           |
| Contact clicks | рядом с Meta click capture или общий `trackOutbound`               |
| Booksy         | `BooksyWidget`                                                     |
| Env example    | `.env.example`                                                     |
| Документация   | этот файл + краткая ссылка из `META_PIXEL.md`                      |

Переиспользовать: `leadContentName`, `viewContentForPath`, `pricingViewContent`, `createEventId` (из Meta).

---

## 12. Что не входит в ТЗ

- Дизайн баннера cookies (уже есть notice).
- Настройка самих рекламных кампаний / бюджетов Ads.
- Замена Meta Pixel.
- Сбор REGON / прочие юр. поля.
- Полный CSP enforce под все домены Google (в report-only уже можно расширить allowlist при внедрении: `www.googletagmanager.com`, `www.google-analytics.com`, `googleads.g.doubleclick.net`, `www.google.com` и т.д.).

---

## 13. CSP — дополнение при внедрении

В `next.config.ts` (Report-Only / потом enforce) добавить в allowlist:

- `script-src`: `https://www.googletagmanager.com`, `https://www.google-analytics.com`, `https://googleads.g.doubleclick.net`, `https://www.googleadservices.com`
- `connect-src`: `https://www.google-analytics.com`, `https://analytics.google.com`, `https://region1.google-analytics.com`, `https://www.google.com`, `https://googleads.g.doubleclick.net`, `https://stats.g.doubleclick.net`
- `img-src`: уже `https:` — достаточно
- `frame-src`: `https://www.googletagmanager.com` (noscript)

---

## 14. Резюме для стейкхолдера

| Вопрос                               | Ответ                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------- |
| Нужен ли отдельный код Ads на сайте? | **Нет**, если есть GTM + Data Layer. Конверсии настраиваются в GTM/Ads. |
| Что обязательно на сайте?            | GTM-контейнер + стабильный Data Layer по таблице §4.                    |
| Главная конверсия?                   | Успешная заявка = `generate_lead` (= Meta Lead).                        |
| Как не разъехаться с Meta?           | Общие `content_name` / `event_id` / точки вызова.                       |
| С чего начать?                       | Фаза 1: GTM + GA4 + DL events + link Ads.                               |

---

_Проект: Rim Studio (`rim-studio.pl`). Стек: Next.js 16 App Router, PL/RU, Meta Pixel+CAPI уже в проде. Дата ТЗ: 2026-11-04._

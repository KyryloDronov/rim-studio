# Meta Pixel + Conversions API — план интеграции (Rim Studio)

Документ описывает Meta Pixel + Conversions API «как в бигтех»: события, env, дедуп и чеклист в Events Manager.

**Статус: реализовано в коде** (клиентский Pixel + Lead CAPI с `event_id`). Осталось с вашей стороны: Verify domain, положить `META_CAPI_ACCESS_TOKEN` в Vercel, прогнать Test Events.

---

## 1. Цель

1. Корректный **Meta Pixel** на всём сайте (SPA/Next.js, смена языка без лишних PageView).
2. Стандартные события рекламы:
   - **PageView** — каждый просмотр страницы;
   - **ViewContent** — страницы услуг и блок/страница цен;
   - **Lead** — успешная отправка любой формы заявки;
   - **Contact** — клик по телефону / WhatsApp / email;
   - **FindLocation** — клик по адресу / «проложить маршрут».
3. **Conversions API (CAPI)** с сервера + **дедупликация** с браузером через общий `event_id`.
4. Domain verification:  
   `<meta name="facebook-domain-verification" content="0a83gchp9a2qu3svqzwuq051g1zjcy" />`
5. Pixel ID: **`2584985958680676`**.

---

## 2. Архитектура «как в бигтех» (коротко)

| Слой                                      | Что делает                                                                      | Где                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------ |
| **Browser Pixel** (`fbevents.js` + `fbq`) | PageView, ViewContent, Contact, FindLocation, Lead (клиент)                     | браузер                              |
| **Conversions API**                       | Lead (и при желании Contact/FindLocation) с сервера; устойчивее к AdBlock / iOS | Vercel API / server                  |
| **Дедуп**                                 | Один и тот же `event_id` в `fbq(..., {eventID})` и в CAPI `event_id`            | клиент генерирует → сервер повторяет |

**Почему так:** только браузерный пиксель теряет 20–50% событий (блокировщики, ATT). Только CAPI хуже атрибутирует cookie/`fbp`/`fbc`. Вместе + один `event_id` Meta склеивает дубли в одно событие.

```
Форма OK
   ├─ browser: fbq('track', 'Lead', params, { eventID })
   └─ API /api/consultation (уже есть)
         └─ CAPI POST graph.facebook.com/.../events
              (тот же event_id + hashed phone + fbp/fbc)
```

---

## 3. Библиотека или свой код?

### Рекомендация для этого проекта

**Не ставить** случайные npm-пакеты вроде `react-facebook-pixel` / устаревших обёрток — они плохо живут с App Router, часто дублируют PageView и слабо поддерживают CAPI.

**Использовать:**

1. **Клиент:** официальный сниппет Meta через `next/script` (`afterInteractive`) + тонкий модуль `src/lib/meta/pixel.ts` (`fbq`, типы, `track`).
2. **Сервер (CAPI):** прямой `fetch` на  
   `https://graph.facebook.com/v21.0/{PIXEL_ID}/events`  
   **или** официальный `facebook-nodejs-business-sdk` (тяжелее). Для одного endpoint’а достаточно **своего fetch** — так делают большинство продакшен Next-сайтов.

Опционально позже: `facebook-nodejs-business-sdk` — только если появится много типов событий / batch / offline uploads. На старте **не нужен**.

### Env (секреты не в репозиторий)

| Переменная                                                            | Где              | Зачем                               |
| --------------------------------------------------------------------- | ---------------- | ----------------------------------- |
| `NEXT_PUBLIC_META_PIXEL_ID=2584985958680676`                          | клиент           | init пикселя                        |
| `META_CAPI_ACCESS_TOKEN=...`                                          | только сервер    | Conversions API                     |
| `META_CAPI_TEST_EVENT_CODE=TEST…`                                     | сервер, временно | тест в Events Manager → Test Events |
| `NEXT_PUBLIC_META_DOMAIN_VERIFICATION=0a83gchp9a2qu3svqzwuq051g1zjcy` | metadata         | domain verify                       |

---

## 4. Карта событий → точки на сайте

### 4.1. PageView

- При первой загрузке: `fbq('init', PIXEL_ID)` + `fbq('track', 'PageView', {}, { eventID })`.
- При клиентской навигации Next (смена `/pl/...` ↔ `/ru/...`, услуги): **ещё один** `PageView` с новым `event_id` (слушатель `pathname`).
- `noscript` `<img … ev=PageView>` — в root layout для без-JS.

### 4.2. ViewContent

| Где                                            | `content_name` / `content_ids` (примерно) |
| ---------------------------------------------- | ----------------------------------------- |
| `/[lang]/services/wheel-painting` и др. услуги | slug / ключ услуги (`wheelPainting`, …)   |
| Хаб `/[lang]/services`                         | `services-hub`                            |
| Секция цен на лендинге услуги / pricing        | `pricing-{service}` или `pricing`         |

Параметры стандартные Meta: `content_name`, `content_ids`, `content_type: 'product'` (или `service`), при желании `currency: 'PLN'`.

**Когда слать:** mount страницы услуги / при появлении pricing в viewport **или** сразу при заходе на URL услуги (проще и надёжнее — **на загрузке page**).

### 4.3. Lead (главное)

Уже есть единый поток: `submitConsultationRequest` → `POST /api/consultation`, источники в `ConsultationSourceId`:

`home`, услуги (`wheelPainting`, …), `benefits`, `process`, `about`, `beforeAfter`, `firstVisitPromo`, `visitMap`, `contactSheet`, `contactPage`.

**После успешного ответа API (`ok`):**

1. Клиент: `fbq('track', 'Lead', { content_name, content_category }, { eventID })`.
2. Сервер (в том же handler’е consultation): CAPI `Lead` с тем же `event_id`.

`content_name` = человекочитаемое имя формы/источника, например:

| source            | content_name (пример)    |
| ----------------- | ------------------------ |
| `home`            | `consultation-hero`      |
| `firstVisitPromo` | `first-visit-promo-20`   |
| `visitMap`        | `visit-map-callback`     |
| `contactPage`     | `contact-page-form`      |
| `wheelPainting`   | `service-wheel-painting` |
| …                 | по аналогии              |

В CAPI для качества матчинга (при согласии / политике):

- `ph` — SHA-256 нормализованного телефона (E.164 без `+`);
- `client_ip_address`, `client_user_agent` с запроса;
- `_fbp` / `_fbc` cookies, если есть (клиент передаёт в body API).

**Телефон в открытом виде в Pixel не кладём** — только хэш на сервере для CAPI.

### 4.4. Contact

Клики по:

- `tel:` (Hero «Позвонить», VisitMap, ContactSheet, ContactPage, StudioPhoneRow);
- WhatsApp (`wa.me` / `STUDIO_WHATSAPP_HREF`);
- `mailto:` (`STUDIO_EMAIL`).

Параметры: `content_name`: `phone` | `whatsapp` | `email`.

Реализация: один делегированный listener / обёртка ссылок (`trackContact`), без копипасты в 10 местах.

CAPI для Contact — **опционально** (можно только browser; для Lead CAPI обязателен).

### 4.5. FindLocation

- Клик по адресу в «Запись и контакты» (модалка маршрута);
- CTA «Проложить маршрут» / открытие Google Maps;
- кнопка маршрута на ContactPage / ContactSheet.

`content_name`: `address-click` | `google-directions`.

### 4.6. Что пиксель ещё умеет (пока не делаем)

| Событие                  | Зачем бывает         | Наш кейс                             |
| ------------------------ | -------------------- | ------------------------------------ |
| `CompleteRegistration`   | регистрация аккаунта | нет                                  |
| `Schedule`               | запись на слот       | можно позже, если появится календарь |
| `Purchase` / `AddToCart` | e‑com                | нет магазина                         |
| `Search`                 | поиск                | нет                                  |
| Custom events            | свои воронки         | при необходимости в Ads              |

Воронка на старте:

```
PageView → ViewContent (услуга/цены) → Lead
                ↘ Contact / FindLocation (микроконверсии)
```

---

## 5. Дедупликация `event_id`

1. Клиент генерирует UUID (например `crypto.randomUUID()`).
2. Для **Lead**: UUID уходит в `fbq(..., { eventID: id })` **и** в body `/api/consultation` как `metaEventId`.
3. CAPI шлёт `event_name: "Lead"`, `event_id: id`, `event_time` (unix).
4. Окно дедупа Meta — до ~48 часов; имя события должно совпасть.

Для PageView/ViewContent/Contact/FindLocation достаточно browser + свой `eventID` (CAPI не обязателен на v1).

---

## 6. Domain verification + что сделать в интерфейсе Meta

### С вашей стороны (обязательно)

1. **Events Manager** → пиксель `2584985958680676` → подтвердить, что это тот Pixel Dataset, который в рекламном кабинете.
2. **Domain verification**
   - В Business Settings → Brand Safety / Domains → `rim-studio.pl`.
   - Метод meta-tag: мы добавим  
     `facebook-domain-verification = 0a83gchp9a2qu3svqzwuq051g1zjcy`  
     в `metadata` Next.
   - Нажать «Verify» у себя в кабинете после деплоя.
3. **Conversions API**
   - Events Manager → Settings → Generate access token (система пользователя с правами на пиксель).
   - Прислать токен **только** в Vercel env `META_CAPI_ACCESS_TOKEN` (не в чат/git).
   - Опционально: Test Event Code → `META_CAPI_TEST_EVENT_CODE` на время отладки.
4. **Events Manager → Test Events**
   - Проверить PageView, ViewContent, Lead, Contact, FindLocation с телефона/ПК.
   - Убедиться, что Lead приходит **один раз** (Browser + Server склеены), а не два отдельных.
5. **Aggregated Event Measurement (iOS)**
   - Выбрать приоритет событий (обычно Lead > Contact > ViewContent > PageView).
   - Нужен verified domain.
6. **Реклама**
   - Оптимизация кампаний на **Lead** (и/или Contact), не только на PageView.

### С нашей стороны (в коде)

1. Meta в root layout: Script + noscript + domain verification meta.
2. Модуль трекинга + хук на смену `pathname`.
3. ViewContent на услугах / pricing.
4. Lead в клиенте после success + CAPI в `/api/consultation`.
5. Contact / FindLocation на кликах.
6. Обновить блок cookies/аналитики в политике (`pages.privacy`) — у вас это уже отмечено в `docs/DANE_PRAWNE.md`.
7. (Желательно) cookie `_fbp`/`_fbc` прокидывать в consultation API.

---

## 7. Consent / RODO (Польша)

Сайт в PL — маркетинговые cookies (Meta Pixel) формально требуют основания (согласие или обоснованный интерес + прозрачность; на практике для рекламы Meta обычно **consent banner**).

Варианты внедрения:

| Вариант                                                     | Плюсы            | Минусы                                            |
| ----------------------------------------------------------- | ---------------- | ------------------------------------------------- |
| **A. Пиксель сразу после load** (как сейчас просят сниппет) | быстро           | риск претензий по ePrivacy/RODO                   |
| **B. Пиксель после согласия** (recommended)                 | правильно для EU | нужен баннер + `fbq('consent', 'grant'/'revoke')` |

В плане реализации заложить:

- загрузку скрипта;
- `fbq('consent', 'revoke')` до согласия (если делаем баннер) **или** документируем решение «пока без баннера, обновить privacy»;
- обновить тексты privacy (раздел про cookies / Meta).

**Решение нужно от вас:** баннер согласия сейчас или только обновление политики + пиксель сразу.

---

## 8. Структура файлов (предложение)

```
src/lib/meta/
  pixel.ts              # fbq wrappers, PageView, ViewContent, Lead, Contact, FindLocation
  event-id.ts           # randomUUID
  capi.ts               # server: hash + POST to Graph API
  content-names.ts      # source → content_name map
src/components/Meta/
  MetaPixel.tsx         # next/script + noscript + route PageView
src/app/layout.tsx      # Script + verification meta (или через metadata)
src/app/api/consultation/route.ts  # + CAPI Lead
```

Никакого сырого HTML-скрипта в markdown в проде — только через `next/script` и env.

---

## 9. Проверка «получится ли установить события?»

**Да.** Все целевые события закрываются текущим UX сайта:

| Событие            | Точка в продукте                | Сложность        |
| ------------------ | ------------------------------- | ---------------- |
| PageView           | layout + pathname               | низкая           |
| ViewContent        | страницы услуг / pricing        | низкая           |
| Lead               | уже единый success path форм    | средняя (+ CAPI) |
| Contact            | tel / WhatsApp / mailto         | низкая           |
| FindLocation       | адрес + Google Directions modal | низкая           |
| CAPI + event_id    | consultation API                | средняя          |
| Domain verify meta | metadata                        | тривиально       |

Блокеры только с вашей стороны: **токен CAPI**, **Verify domain** после деплоя, решение по **consent**.

---

## 10. Порядок работ (после «ок»)

1. Env + domain verification meta + базовый Pixel (PageView).
2. ViewContent на услугах.
3. Contact + FindLocation.
4. Lead browser + CAPI + дедуп.
5. Test Events вместе с вами.
6. Обновление privacy / (опционально) consent.
7. Вы выставляете приоритеты AEM и оптимизацию рекламы на Lead.

---

## 11. Чеклист от вас перед стартом кода

- [ ] Подтвердить Pixel ID `2584985958680676`.
- [ ] После первого деплоя с meta-tag — **Verify** домен `rim-studio.pl`.
- [ ] Создать **Conversions API access token** и положить в Vercel `META_CAPI_ACCESS_TOKEN`.
- [ ] (Опционально) прислать Test Event Code на период отладки.
- [ ] Решение: **consent-баннер сейчас** или пиксель сразу + только текст в privacy.
- [ ] Кто смотрит Test Events в кабинете (вы / агентство) — чтобы вместе пройти чеклист событий.

Когда ответите по consent и положите токен в Vercel (или скажете «делай Pixel без CAPI сначала») — можно переходить к реализации в коде.

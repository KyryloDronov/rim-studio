# Что сделать в GA4 и Google Tag Manager

Код на сайте уже пушит события в **Data Layer**. Тебе нужно создать аккаунты, вставить ID контейнера и настроить теги. Подробное ТЗ: `docs/GA4_GTM_ADS_TZ.md`.

---

## 1. Один раз — доступы и ID

1. Создай property **GA4** → скопируй **Measurement ID** (`G-XXXXXXXX`).
2. Создай контейнер **GTM** (Web) → скопируй **Container ID** (`GTM-XXXXXXX`).
3. В Vercel (и локально в `.env.local`) добавь:
   ```
   NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX
   ```
4. Задеплой сайт. Без этой переменной GTM на сайте не грузится.

---

## 2. Google Tag Manager — теги

Открой GTM → Workspace.

### 2.1. GA4 Configuration

1. Tags → New → **Google Analytics: GA4 Configuration**
2. Measurement ID = твой `G-…`
3. **Send a page view** = **False** (page_view шлёт сайт сам)
4. Trigger: **Consent Initialization — All Pages** или **All Pages**
5. Save

### 2.2. GA4 Event — по одному тегу (или копиями)

Для каждого события ниже: Tags → New → **GA4 Event**  
Configuration tag = тег из §2.1  
Event name = как в таблице  
Trigger = **Custom Event** с тем же именем.

| Event name (триггер = Custom Event) | Зачем                                   |
| ----------------------------------- | --------------------------------------- |
| `page_view`                         | Просмотр страниц (в т.ч. SPA)           |
| `view_item`                         | Страницы услуг                          |
| `view_pricing`                      | Блок цен                                |
| `generate_lead`                     | Успешная заявка (**главная конверсия**) |
| `contact`                           | Клик телефон / WhatsApp / email         |
| `find_location`                     | Клик маршрут / Maps                     |
| `booksy_open`                       | Клик «Записаться» Booksy                |

**Параметры события** (Event Parameters → добавить из Data Layer):

- `event_id`, `language`, `page_path`, `content_name`, `lead_source`, `method`, `item_id`, `item_name`

(В GTM: Variables → New → Data Layer Variable с теми же именами.)

### 2.3. Publish

Preview → проверь на сайте → **Submit / Publish** контейнер.

---

## 3. Google Analytics 4

1. Admin → Data display → **Events** — дождись появления событий (или DebugView).
2. Отметь **Key event / Conversion**:
   - обязательно: `generate_lead`
   - желательно: `contact`, `booksy_open`
3. Admin → Custom definitions → создай **Custom dimensions** (Event-scoped) для:  
   `lead_source`, `content_name`, `language`, `method` (если хочешь в отчётах).
4. Admin → Product links → **Google Ads links** — привяжи аккаунт Ads (если есть).

**Проверка:** расширение GA Debugger / GA4 → **DebugView** — отправь тестовую заявку, должно быть `generate_lead`.

---

## 4. Google Ads (если крутишь рекламу)

Вариант A (проще):  
Ads → Goals → Conversions → **Import** → GA4 → импорт `generate_lead`.

Вариант B (точнее для Ads):  
В GTM добавь тег **Google Ads Conversion Tracking**  
Trigger = Custom Event `generate_lead`  
Conversion ID / Label — из Ads при создании конверсии «Website».

Опционально secondary conversions на `contact` и `booksy_open`.

---

## 5. Быстрый чеклист

- [ ] `NEXT_PUBLIC_GTM_ID` в Vercel
- [ ] GTM: GA4 Config (без auto page view)
- [ ] GTM: Event-теги на все 7 событий
- [ ] GTM контейнер **опубликован**
- [ ] GA4: `generate_lead` = key event
- [ ] GA4 ↔ Ads linked (если Ads есть)
- [ ] Preview/DebugView: заявка и клик по телефону видны

---

События с сайта уже названы так, как в таблицах выше — в GTM/GA4 **не переименовывай** `event`, только мапь в теги.

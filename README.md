# WorkFlow — данные, поиск и загрузка (Уровень 2)

Развитие UI-прототипа системы заявок **WorkFlow** на **Nuxt 4**: список и карточка заявки получают данные с API, состояние поиска и фильтрации синхронизировано с URL, интерфейс корректно работает при загрузке, пустом ответе и временной ошибке сервера.

## Что реализовано

- **API (Nitro, `server/api/`)**:
  - `GET /api/requests` — список заявок с поиском, фильтрами, сортировкой и пагинацией;
  - `GET /api/requests/:id` — карточка заявки (описание, комментарии, история, параметры);
  - `GET /api/users`, `GET /api/customers`, `GET /api/categories` — справочники.
- **Nuxt 4 data fetching**: список, карточка и справочники переведены на `useAsyncData` / `useFetch`.
- **Query-параметры URL** (прямая ссылка полностью восстанавливает состояние):
  - `q` — поиск по номеру/названию/описанию;
  - `status` — `new | assigned | waiting | in_progress | escalated | resolved | closed`;
  - `priority` — `low | normal | high | critical`;
  - `assignee` — `none` (без исполнителя) или имя исполнителя;
  - `sort` — `new | old | priority | title`;
  - `page` — номер страницы (по 12 заявок).
- **Debounce поиска** (`useDebounce`, 400 мс): запрос уходит только после паузы в вводе, а не на каждый символ.
- **Состояния интерфейса**:
  - skeleton loading (`RequestSkeleton`, скелетон карточки);
  - empty state «Заявок пока нет»;
  - отдельный empty state «Ничего не найдено» при пустом результате фильтров/поиска;
  - error state с понятным сообщением для **HTTP 429** («Слишком много запросов») и **HTTP 500** («Ошибка сервера») и кнопкой **«Повторить загрузку»**.
- **Устойчивость к неполным данным**: запись без названия показывается как «Без названия», без клиента — «Клиент не указан», без исполнителя — «Не назначен»; при наличии таких записей выводится предупреждение «Часть данных заявки недоступна. Остальные обращения отображаются.».
- **Типизация**: модели API описаны TypeScript-типами в `app/types/api.ts`, без `any` в ответах API.
- **Единая трансформация данных** из API в UI-модели — `app/utils/api-transform.ts` (компоненты не дублируют маппинг).

## Демонстрация ошибок 429/500

- На странице «Заявки» и в карточке заявки есть мини-кнопки **«Проверка ошибок: 429 / 500»** — первый запрос вернёт соответствующую ошибку, кнопка «Повторить загрузку» повторит запрос и получит успешный ответ.
- Через API: `GET /api/requests?simulate=429` (аналогично `simulate=500`) — ошибка воспроизводится один раз, повторный запрос с тем же параметром проходит успешно.

Примеры прямых ссылок:

- `/requests?q=CRM`
- `/requests?status=new&priority=high&sort=priority`
- `/requests?assignee=none&page=2`
- `/requests/1042`

## Скрипты

```bash
npm install      # установка зависимостей
npm run dev      # локальная разработка (http://localhost:3000)
npm run typecheck
npm run build    # production-сборка (Node-сервер)
npm run preview  # предпросмотр собранной версии
```

> Для работы API нужен Node-сервер Nuxt (`npm run dev` или `npm run build` + `npm run preview`). Статическая генерация `npm run generate` не включает серверные эндпоинты `server/api`.

## Структура

```
app/
├── app.vue
├── components/
│   ├── app/                   # AppHeader, MobileMenu, KpiGrid, ...
│   ├── requests/              # RequestFilters, RequestList/Table/Row, RequestCard, ...
│   └── ui/                    # UiButton, UiField, UiSelect, UiStatePanel, ...
├── composables/
│   ├── useRequests.ts         # useRequests (список+URL), useRequestDetail, useRequestOverview, useRequestDictionaries
│   ├── useDebounce.ts         # debounce для поиска
│   ├── useAuth.ts
│   └── useDensity.ts
├── layouts/
├── pages/
│   ├── index.vue, login.vue, dashboard.vue, profile.vue
│   └── requests/
│       ├── index.vue          # список заявок (URL-состояние, skeleton/empty/error)
│       └── [id].vue           # карточка заявки (loading/error/404)
├── types/
│   ├── api.ts                 # TypeScript-модели API
│   └── request.ts             # UI-модели
└── utils/
    ├── api-transform.ts       # единая трансформация API → UI
    ├── request-meta.ts
    └── format.ts
server/
├── api/
│   ├── requests/index.ts      # GET /api/requests
│   ├── requests/[id].ts       # GET /api/requests/:id
│   ├── users/index.ts
│   ├── customers/index.ts
│   └── categories/index.ts
└── utils/data.ts              # mock-данные API, симулятор 429/500
```

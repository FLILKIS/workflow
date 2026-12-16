# WorkFlow — заявки на Nuxt 4 (Задания №1–2)

UI-прототип системы управления заявками **WorkFlow** на **Nuxt 4**: интерфейс по макету Figma «Уровень 1–2» (тёмная тема, шрифт Montserrat, градиентный акцент `#635bff → #c548ab`), данные — через собственный API на Nitro (`server/api/**`) с локальной in-memory базой.

## Что реализовано

**Задание №1 — UI и компоненты**
- Nuxt 4 (`app/`-структура), TypeScript, `<script setup lang="ts">` во всех `.vue`.
- Layout'ы `default` (рабочая шапка) и `public` (лендинг, вход); страницы `/`, `/login`, `/dashboard`, `/requests`, `/requests/:id`, `/profile`, `error.vue` (404/403).
- 14 заявок (статусы: Новая, Назначена, В работе, Ожидание, Эскалирована, Решена, Закрыта; приоритеты: Критический, Высокий, Обычный, Низкий).
- Переиспользуемые компоненты (`UiButton`, `UiField`, `UiSelect`, `UiModal`, `UiStatePanel`, `RequestTable`, `RequestRow`, `RequestCard`, `RequestFilters`, `RequestTimeline`, `RequestComments` и др.), состояния hover/focus/disabled, клавиатурная навигация (меню, селекты, модалки, skip-link), адаптив 360/768/1280.

**Задание №2 — API, URL-состояние, загрузка и ошибки**
- API на Nitro: `GET /api/requests`, `GET /api/requests/:id`, `POST /api/requests`, `PATCH /api/requests/:id`, `POST /api/requests/:id/comments`, `GET /api/users`, `GET /api/customers`, `GET /api/categories`.
- Список, карточка и обзор переведены на `useFetch`/`useAsyncData` (`useRequests`, `useRequestDetail`, `useDashboard`, `useReferenceData`).
- Поиск, фильтры (статус, приоритет, назначение), сортировка и пагинация передаются query-параметрами в `GET /api/requests` и синхронизированы с URL: `?search=…&status=…&priority=…&assignee=…&sort=…&page=…`.
- Debounce поиска 350 мс (`useDebounce`): запрос уходит один раз после паузы в наборе. Селекты применяются сразу.
- Прямая ссылка восстанавливает состояние: значения валидируются, неизвестные параметры отбрасываются и URL приводится к каноническому виду; `page` вне диапазона нормализуется API (`?page=99` → последняя страница).
- Skeleton loading: список — 6 строк-заглушек, карточка заявки — построчный skeleton по макету «Карточка заявки · Загрузка».
- Empty state: «Заявок пока нет» (пустой ответ API) и «Ничего не найдено» + «Сбросить фильтры» (пустой результат при активных фильтрах).
- Ошибки: HTTP 429 («Слишком много запросов», с `Retry-After`), 500/5xx («Не удалось загрузить заявки/заявку»), сеть, 404 («Заявка не найдена») — с кнопкой «Повторить загрузку» и повторным запросом.
- Модели API описаны TypeScript-типами в `shared/types/api.ts` (без `any`); необязательные поля (`title`, `customerId`, `categoryId`, `priority`, `dueDate`, `updatedAt`, `description`) могут отсутствовать в отдельных записях.
- Всё преобразование DTO → view-модель вынесено в `app/utils/api-mappers.ts` (подстановка «Без названия», «Клиент не указан», «Без категории», «Описание не указано.» и т. д.), парсинг ошибок — в `app/utils/api-errors.ts`, парсинг/сериализация query — в `app/utils/request-query.ts`.

## Демо-сценарии

- **Поиск с debounce:** введите `CRM` на `/requests` — после паузы один запрос, URL `?search=CRM`, баннер «По запросу «CRM» найдено: 1».
- **Пустой результат:** введите `zzzz` — состояние «Ничего не найдено» с кнопкой «Сбросить фильтры».
- **Прямая ссылка:** `/requests?status=assigned&priority=high&assignee=u2&sort=title` — фильтры и список восстанавливаются; мусорные параметры отбрасываются.
- **Ошибка 500 / 429:** на `/requests` блок «Проверка ошибок API» → «Сбой 500» или «Лимит 429». Следующий запрос списка завершается ошибкой (заголовок `X-Mock-Fail`), показывается сообщение и кнопка «Повторить загрузку» — повтор проходит успешно.
- **Ошибка карточки:** `/requests/1042?fail=500` (или `?fail=429`) — однократный сбой первого запроса, затем «Повторить загрузку».
- **Неполные данные:** заявка `#1038` (нет названия и клиента), `#1029` (нет категории и срока), `#1036` (нет описания и срока), `#1030` (нет приоритета) — список и карточка отображаются корректно, на странице списка появляется баннер «Часть данных заявки недоступна…».
- **Демо-доступ:** `/login`, почта `0000@mail.demo`, пароль от 6 символов (поля уже заполнены).

## API

| Метод и путь | Назначение |
| --- | --- |
| `GET /api/requests` | Список заявок. Query: `search`, `status`, `priority`, `assignee` (`none` или id пользователя), `customer`, `category`, `sort` (`new`/`old`/`priority`/`title`), `page`, `limit`. Ответ: `{ items, meta: { page, limit, total, totalPages, stats, incompleteCount } }` |
| `GET /api/requests/:id` | Карточка: `{ item }` с описанием, комментариями и историей; `404`, если не найдено |
| `POST /api/requests` | Создание заявки (`201`), валидация `422` |
| `PATCH /api/requests/:id` | Назначение исполнителя (`assigneeId`, `null` — снять) и смена приоритета (`priority`) |
| `POST /api/requests/:id/comments` | Добавление комментария |
| `GET /api/users`, `/api/customers`, `/api/categories` | Справочники `{ items }` для имён исполнителей, клиентов и категорий |

Ошибки API: `{ statusCode, code, message, retryAfterSeconds? }`. Для демонстрации заголовок `X-Mock-Fail: 429` или `500` заставляет ближайший GET-запрос вернуть соответствующую ошибку (429 сопровождается `Retry-After: 5`). Небольшая искусственная задержка (260 мс на чтение) делает состояния загрузки заметными.

## Запуск

```bash
npm install
npm run dev        # разработка с Nitro-сервером и реальными /api/*: http://localhost:3000
npm run typecheck  # проверка типов
npm run build      # production-сборка с Nitro-сервером (.output)
npm run preview    # предпросмотр production-сборки
npm run generate   # статическая сборка в dist/ и .output/public
```

### GitHub Pages (статическая сборка)

На GitHub Pages Nitro-сервера нет, поэтому при сборке с `NUXT_STATIC_API=1` включается клиентский fallback (`app/plugins/api-fallback.client.ts`): запросы к `${baseURL}api/**` обслуживает тот же самый обработчик `shared/api/handlers.ts`, что и серверные роуты, — список, фильтры, карточка, мутации, 429/500 и повтор работают и на статическом хостинге (данные живут в памяти вкладки).

Workflow `.github/workflows/deploy.yml` при push в `main` сам собирает сайт с `NUXT_APP_BASE_URL=/<репозиторий>/` и `NUXT_STATIC_API=1` и публикует `dist/` (Settings → Pages → Source: GitHub Actions).

## Структура

```
app/
├── app.vue, error.vue
├── assets/ (css, fonts, images, favicon.svg)
├── components/
│   ├── app/        AppHeader, AppPublicHeader, AppLogo, MobileMenu, AppFooter, KpiCard, KpiGrid
│   ├── requests/   RequestList, RequestTable, RequestRow, RequestCard, RequestFilters, RequestPagination,
│   │               RequestNotice, RequestFailureSwitch, RequestSkeleton, RequestDetailSkeleton,
│   │               RequestTimeline, RequestComments, AssignExecutorModal, CreateRequestModal, ...
│   └── ui/         UiButton, UiField, UiSelect, UiModal, UiStatePanel, UiAvatar, UiIcon
├── composables/    useRequests, useRequestDetail, useDashboard, useReferenceData, useDebounce, useAuth, useDensity
├── layouts/        default.vue, public.vue
├── pages/          index, login, dashboard, profile, requests/index, requests/[id]
├── plugins/        api-fallback.client.ts
├── types/request.ts
└── utils/          api-mappers.ts, api-errors.ts, request-query.ts, request-meta.ts, format.ts
server/
├── api/            requests/ (index.get, index.post, [id].get, [id].patch, [id]/comments.post),
│                   users/, customers/, categories/
└── utils/api-proxy.ts
shared/
├── types/api.ts    DTO и контракты API
└── api/            db.ts (seed + in-memory база), query.ts (фильтры/сортировка/пагинация/статистика), handlers.ts
```

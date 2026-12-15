# WorkFlow — UI и компонентное мышление (Задание №1)

UI-прототип системы управления заявками **WorkFlow** на **Nuxt 4** без backend: все данные локальные (mock), интерфейс свёрстан по макету Figma «Уровень 1» (тёмная тема, шрифт Montserrat, градиентный акцент `#635bff → #c548ab`).

## Что реализовано

- Nuxt 4 (`app/`-структура), TypeScript, `<script setup lang="ts">` во всех `.vue`.
- Два layout'а: общий `default` (шапка приложения) и публичный `public` (лендинг, вход).
- Страницы: `/`, `/login`, `/dashboard`, `/requests`, `/requests/:id`, `/profile`, плюс страница 404/403 (`app/error.vue`).
- 14 mock-заявок (статусы: Новая, Назначена, В работе, Ожидание, Эскалирована, Решена, Закрыта; приоритеты: Критический, Высокий, Обычный, Низкий).
- Карточка заявки: описание, комментарии с отправкой, timeline («История заявки»), параметры с назначением исполнителя (модальное окно) и сменой приоритета.
- Фильтрация по статусу, приоритету, назначению, поиск по номеру/названию/клиенту, сортировка, пагинация по 12 заявок.
- Переиспользуемые компоненты: `UiButton`, `UiField`, `UiSelect`, `UiModal`, `UiStatePanel`, `UiAvatar`, `UiIcon`, `RequestTable`, `RequestRow`, `RequestCard`, `RequestList`, `RequestFilters`, `RequestPagination`, `RequestTimeline`, `RequestComments`, `RequestStatusBadge`, `RequestPriorityBadge` и др.
- Состояния **loading / empty / error** для списка заявок (и loading/error/«не найдена» для карточки).
- Клавиатурная навигация: меню (стрелки, Home/End, Esc), фильтры-select (стрелки, Enter/Space, Esc), модальные окна (focus trap, Esc, стрелки в radiogroup), видимый `focus-visible`, skip-link.
- Адаптивность под ширины **360px / 768px / 1280px** (на планшете скрываются колонки «Клиент» и «Исполнитель», на мобильных таблица превращается в карточки, меню — в бургер).
- Состояния `hover`, `focus`, `disabled` у кнопок, полей, селектов и строк списка.

## Скрипты

```bash
npm install      # установка зависимостей
npm run dev      # локальная разработка (http://localhost:3000)
npm run typecheck
npm run generate # статическая сборка в dist/ и .output/public
npm run preview  # предпросмотр собранной версии
```

## Демо-сценарии состояний

На странице «Заявки» есть переключатель **«Сценарий данных»**: Обычный / Загрузка / Пустой / Ошибка. Сценарий также задаётся query-параметром:

- `/requests?state=loading` — бесконечная загрузка со skeleton-строками;
- `/requests?state=empty` — пустой список;
- `/requests?state=error` — ошибка загрузки с кнопкой «Повторить загрузку».

Демо-доступ на `/login`: почта `0000@mail.demo`, пароль от 6 символов (поля уже заполнены).

## Структура

```
app/
├── app.vue
├── error.vue                  # 404 / 403
├── assets/
│   ├── css/ (fonts.css, main.css)
│   ├── fonts/                 # Montserrat, Nunito Sans (локально)
│   └── images/hero-ring.png   # графика из макета
├── components/
│   ├── app/                   # AppHeader, AppPublicHeader, AppLogo, MobileMenu, AppFooter, KpiCard, KpiGrid
│   ├── requests/              # RequestList, RequestTable, RequestRow, RequestCard, RequestFilters, ...
│   └── ui/                    # UiButton, UiField, UiSelect, UiModal, UiStatePanel, UiAvatar, UiIcon
├── composables/               # useRequests, useAuth, useDensity
├── data/requests.ts           # mock-данные (14 заявок)
├── layouts/                   # default.vue, public.vue
├── pages/                     # index, login, dashboard, profile, requests/index, requests/[id]
├── types/request.ts
└── utils/                     # request-meta.ts, format.ts
```

## Публикация на GitHub Pages

В репозитории уже есть workflow `.github/workflows/deploy.yml`: при push в `main` он ставит зависимости, выполняет `npm run generate` с правильным `NUXT_APP_BASE_URL` (учитывает имя репозитория) и публикует `dist/` через GitHub Pages.

1. Создайте репозиторий на GitHub и загрузите в него проект (ветка `main`).
2. В настройках репозитория: **Settings → Pages → Source: GitHub Actions**.
3. Сделайте push в `main` — сайт будет доступен по адресу `https://<логин>.github.io/<репозиторий>/`.

Для локальной проверки сборки под подпапку: задайте `NUXT_APP_BASE_URL=/<репозиторий>/` перед `npm run generate`.

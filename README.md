# Админ-панель ФБТ (tbf-admin)

Административная панель для **Федерации баскетбола Туркменистана** (Türkmenistanyň Basketbol Federasiýasy).

**Язык интерфейса — русский.** Контент (названия команд, расположение и т.д.) хранится мультиязычно: туркменский (tk), русский (ru), английский (en).

## Стек

- **Vue 3** (`<script setup>`) + **TypeScript** + **Vite**
- **PrimeVue 4** (тема Aura) — UI-компоненты, **Toast** для уведомлений
- **Vue Router** — маршрутизация (модули подключаются автоматически)
- **Pinia** — управление состоянием
- **Axios** — глобальный HTTP-слой (`src/shared/api`)
- **SCSS** — глобальные переменные/миксины + стили по модулям

## Архитектура (модульная)

Каждая функция — отдельный модуль в `src/modules/<feature>/` со своими страницами,
компонентами, стилями, маршрутом, store и API. Подробности и правила добавления
нового модуля — в [`src/modules/README.md`](src/modules/README.md).

```
src/
├─ assets/styles/      # глобальные SCSS (_variables, _mixins, main)
├─ router/             # авто-сбор маршрутов модулей (import.meta.glob)
├─ stores/             # экземпляр Pinia
├─ layouts/            # DefaultLayout (админ-оболочка) + BlankLayout
├─ shared/             # общий код: api (axios), composables (useNotify), типы
├─ plugins/            # настройка PrimeVue + ToastService
└─ modules/
   ├─ auth/            # страница входа, guard, токен в localStorage
   ├─ dashboard/       # сводка (демо)
   └─ teams/           # список команд (DataTable) + форма добавления команды
```

## Настройка

API адрес задаётся в `.env`:

```
VITE_API_BASE_URL=https://tkm.basketball/api/tbf
```

## Запуск

```bash
pnpm install
pnpm dev       # дев-сервер
pnpm build     # проверка типов (vue-tsc) + сборка
pnpm preview   # предпросмотр сборки
```

> Примечание: часть модулей (например, `teams`) пока работает на мок-данных —
> бэкенд-эндпоинты подключатся позже через `modules/<feature>/api`.

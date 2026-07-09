👉 ВАЖНО: При написании любого нового кода, добавлении фич или рефакторинге ТЫ ОБЯЗАН сначала прочитать файл POST_MORTEM_REFACTOR.md и строго соблюдать зафиксированные там архитектурные правила и Production Guardrails.

# digital-products-shop

Магазин цифровых товаров: Next.js 13 (App Router, `src/app/[locale]`) — витрина, Keystone 6 — админка/GraphQL/Prisma, Postgres. Каталог синхронизируется с B2B API поставщика (вручную через `POST /api/sync-supplier`; поставщик в исходниках не именуется — всё через `SUPPLIER_*` env). Стейт на клиенте — zustand (`src/stores`); серверные данные попадают на клиент через per-request `ProductsStoreProvider` (initState) или обычные props.

## Запуск (dev, основной способ)

```bash
docker compose -f docker-compose.dev.yml up -d
# next:      http://localhost:3000
# keystone:  http://localhost:4000
# postgres:  localhost:5432 (host: postgres-digital-products-shop внутри сети)
```

- Конфиг окружения: `.env.local` (шаблон — `.env.example`). Внутри docker `DB_HOST=postgres-digital-products-shop`, при запуске на хосте — `localhost`.
- `./src` примонтирован в контейнер next — правки фронта хот-релоадятся. Keystone монтирует только `./public`: серверные правки Keystone требуют пересборки/рестарта контейнера.
- Seed (21 товар, 4 категории) выполняется при старте Keystone, только если `SEED_ON_STARTUP=true` (dev-compose ставит его сам; в production флаг не задаётся).

## Запуск на хосте (альтернатива)

```bash
make run-front    # npm run next:dev  (порт 3000)
make run-server   # npm run keystone:dev (порт 4000)
```

## Проверки

```bash
npx keystone postinstall  # один раз: генерирует типы Keystone (node_modules/.keystone) — без БД
npm run typecheck         # tsc --noEmit — должен быть полностью чистым
npm run lint              # next lint + stylelint (есть pre-existing стилистический долг — техдолг №10)
npm run test:smoke        # smoke-тест витрины (нужен запущенный dev-стек и chromium для playwright-core)
```

Стейт-менеджмент: серверные данные — через `ProductsStoreProvider` (per-request store) или props; глобальный zustand — только для клиентского UI (search-store, cart-store). Детали и запреты — в POST_MORTEM_REFACTOR.md.

## Деплой (production)

Vercel (Next.js, статика + ISR 24ч) + Google Cloud Run (Keystone admin/GraphQL) + Neon (Postgres). Архитектура, env-переменные и runbook — в `DEPLOYMENT.md`. Обновление кэша страниц после правок в админке: `POST /api/revalidate?secret=...`; синк с поставщиком — вручную через `POST /api/sync-supplier` (не на render path).

## Диагностика

- Серверные ошибки НЕ попадают в консоль браузера — они летят в error boundary (`src/app/[locale]/error.tsx`), клиент видит только `ErrorPlaceholder`. Стектрейс искать в логах:
  ```bash
  docker logs --since 5m nextjs-front-digital-products-shop
  ```
- Проверка API поставщика руками и типовые баги («Something went wrong», пустой каталог, невалидная подпись sig) — разобраны в POST_MORTEM_REFACTOR.md, раздел Pitfalls.

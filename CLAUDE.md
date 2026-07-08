👉 ВАЖНО: При написании любого нового кода, добавлении фич или рефакторинге ТЫ ОБЯЗАН сначала прочитать файл POST_MORTEM_REFACTOR.md и строго соблюдать зафиксированные там архитектурные правила и Production Guardrails.

# digital-products-shop

Магазин цифровых товаров: Next.js 13 (App Router, `src/app/[locale]`) — витрина, Keystone 6 — админка/GraphQL/Prisma, Postgres. Каталог синхронизируется с Giftery B2B API (best-effort, с fallback на локальную БД). Стейт на клиенте — zustand (`src/stores`), синк сервер→клиент через `SyncedClientStore`.

## Запуск (dev, основной способ)

```bash
docker compose -f docker-compose.dev.yml up -d
# next:      http://localhost:3000
# keystone:  http://localhost:4000
# postgres:  localhost:5432 (host: postgres-digital-products-shop внутри сети)
```

- Конфиг окружения: `.env.local` (шаблон — `.env.example`). Внутри docker `DB_HOST=postgres-digital-products-shop`, при запуске на хосте — `localhost`.
- `./src` примонтирован в контейнер next — правки фронта хот-релоадятся. Keystone монтирует только `./public`: серверные правки Keystone требуют пересборки/рестарта контейнера.
- Seed (21 товар, 4 категории) выполняется автоматически при старте Keystone.

## Запуск на хосте (альтернатива)

```bash
make run-front    # npm run next:dev  (порт 3000)
make run-server   # npm run keystone:dev (порт 4000)
```

## Проверки

```bash
npm run typecheck   # tsc --noEmit (есть pre-existing ошибки — см. POST_MORTEM_REFACTOR.md, техдолг №6)
npm run lint        # next lint + stylelint
```

## Диагностика

- Серверные ошибки НЕ попадают в консоль браузера — страницы перехватывают их в zustand `store.error`. Смотреть:
  ```bash
  docker logs --since 5m nextjs-front-digital-products-shop
  ```
- Проверка Giftery API руками и типовые баги («Something went wrong», пустой каталог, невалидная подпись sig) — разобраны в POST_MORTEM_REFACTOR.md, раздел Pitfalls.

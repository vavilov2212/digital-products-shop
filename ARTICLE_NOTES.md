# Заметки для статьи (dev.to) и поста (LinkedIn)

Сырьё для написания. Тема: «Full-stack магазин (Next.js + Keystone GraphQL + Postgres) в production за $0/мес». Инженерная фактура — в `POST_MORTEM.md` (сессии 2026-07-09) и `DEPLOYMENT.md`; здесь — то, что нужно именно для текста.

## РЕШЕНИЕ ПО ФОКУСУ (принято 2026-07-09, обсуждено с автором)

**Цель статьи — поддержка джоб-серча** (автор #opentowork, профиль: «Full-Stack & AI Application Engineer — Engineering Lead», dev.to/vavilov2212). Статья = публичный пруф компетенций под JD-ключи. КРИТИЧНО: **GraphQL в CV автора сейчас не упоминается вообще** — статья закрывает эту дыру, поэтому GraphQL должен быть в заголовке и в первых абзацах.

**Выбранный акцент: архитектура приложения — хребет; инфраструктура — драматургия.** Фрейминг: «ограничения бесплатной инфраструктуры продиктовали архитектурные решения» (cost-driven architecture). НЕ «как сэкономить на хостинге» (кодируется как хобби-уровень), а «какие trade-offs я принял и как их верифицировал» (кодируется как lead-уровень).

Сюжетная логика: constraint → decision → proof:
- Cold start scale-to-zero → витрина не должна зависеть от Keystone в рантайме → embedded GraphQL-контекст + ISR («одна схема — два деплоя»).
- Serverless-клиенты + миграции → pooled vs direct подключения Neon.
- Рестарт контейнера на каждый cold start → идемпотентный seed за env-флагом, стабильный SESSION_SECRET.
- Кэширование на сутки → ошибки обязаны лететь (error boundary), иначе кэшируется страница-ошибка.

**JD-ключи, которые статья должна «прозвучать» естественно:** GraphQL (schema, resolvers, playground, introspection), Next.js App Router (SSR/ISR/SSG, revalidation), Prisma + PostgreSQL, TypeScript, Docker (multi-stage), CI/CD (GitHub Actions), GCP Cloud Run, serverless trade-offs.

**Варианты заголовка (порядок = предпочтение):**
1. «One GraphQL schema, two deployments: a Keystone + Next.js store in production for $0/month»
2. «GraphQL without the HTTP: embedding Keystone in Next.js and shipping it for $0»
3. «The $0 production deploy: how free-tier constraints shaped my GraphQL architecture»

**Формат:** engineering case study (решения, trade-offs, верификация curl'ом), НЕ туториал-листикл. Runbook-детали — ссылкой на DEPLOYMENT.md в репо, в тексте только решения и грабли.

**LinkedIn-пост:** повторить проверенный формат автора (RAG-пост «Full stack cost: $0» + список constraints собрал 160 impressions на 79 фолловеров — лучший его формат). Скелет: хук «I put a full-stack GraphQL e-commerce app in production. Monthly bill: $0.» → 4–5 буллетов constraints/решений (по одному предложению) → «5 pitfalls tutorials don't mention» тизером → ссылка на статью. Пост продолжает серию build-in-public (Worklog Studio → RAG assistant → этот магазин) — сослаться на серию одной строкой.

## РЕШЕНИЕ: СЕРИЯ ИЗ 3 СТАТЕЙ (принято 2026-07-09, №2; ревизия по фидбеку автора)

Материала на серию хватает с запасом (POST_MORTEM — 5 сессий фактуры). Формат: dev.to series «A GraphQL store in production for $0/month» (frontmatter `series:` связывает части). Каждая статья самодостаточна: открывается 2–3 предложениями контекста проекта и стека, читается без остальных. Драфты — в `articles/`.

**Фидбек автора (2026-07-09), определяет структуру:** (1) серию открывает статья про AI-assisted workflow (Run→Log→Distill) — «прям очень круто», идеально под позиционирование «Full-Stack & AI Application Engineer»; включить промпт дистилляции (автор дал полный текст, переведён в драфте) и плагин Superpowers (планировщик) как «плановую» половину workflow. (2) «Анатомия» была слишком обширной: облачный деплой — отдельная статья; в анатомии остаются big picture + development (docker-compose). (3) Дебаг-история OpenSSL/SIGSEGV — не статья, а вставка (ушла в деплой-статью). (4) ISR + живой поставщик и стейт-детектив — в серию. (5) Платёжная статья — «забить, неинтересно», вычеркнута.

1. **«Run → Log → Distill: a self-improving memory for AI-assisted development»** — открытие серии. **Ревизия плана 2026-07-10: автор дал ещё 2 промпта (итеративный + финальный, из Flutter-рефакторинга; оригиналы — `articles/00-materials-prompts.md`) — статья описывает ПОЛНЫЙ жизненный цикл, а не один промпт.** Структура: амнезия-хук → инсайт о **двух уровнях памяти** (append-only рабочий журнал = эпизодическая / дистиллированный свод правил = семантическая; метафора WAL → compaction) → полный цикл: Plan (Superpowers, граф зависимостей) → per-item цикл Maker→Verifier→Distill с журналом по 5 критериям (Verified Facts / What Worked / Distilled Rules / Pitfalls / What's Next) и аппрув-гейтами → финальная переплавка журнала в POST_MORTEM + очистка CLAUDE.md → отдельный режим для спонтанных сессий (end-of-session промпт). Секция best practices (см. ниже). Реальные артефакты: guardrails 1/4, pitfall 3.12 с repair guide, комментарий агента «Guardrail 4, tech-debt #9» в getProducts.ts (пруф закрытия петли). Честные лимиты: рост файла, over-fit правил, дисциплина, человек-редактор. Цифры: 5 сессий → 19 guardrails, 15 pitfalls. «Steal it»: все 3 промпта generic EN-версией (без fvm/Flutter — `<verify command>`). JD: AI-assisted development, Claude Code, agentic workflow, prompt engineering. Драфт: `articles/00-run-log-distill-ai-workflow-v3.md` (актуальная версия 2026-07-11: + секция Prior art со ссылками (CoALA/Reflexion/ExpeL, Cline Memory Bank, compounding engineering Every, Addy Osmani, нативные memory-фичи), честный фрейминг «я это не изобретал» в интро, стилистическая правка «под человека», без длинных тире вообще). Предыдущие версии сохранены для сравнения: `...-v2.md` (lifecycle-структура, термины WAL/compaction/post-mortem, кейсы из проекта) и `...workflow.md` (первый драфт). Файл проекта переименован POST_MORTEM_REFACTOR.md → POST_MORTEM.md, добавлены теги типа сессии. TODO: cover image, видимость репо.
   **Best practices для секции (решение):** рабочий журнал НЕ в CLAUDE.md — тот автозагружается в контекст каждой сессии, сырой лог жрёт токены и разбавляет entry point (шаг «очисти CLAUDE.md» в финальном промпте — симптом того, что журнал жил не там); журнал — отдельный append-only файл на план/сессию (напр. `docs/worklog/<дата>-<план>.md`), после переплавки удалять/архивировать (git хранит историю); CLAUDE.md — только команды + указатели; в журнал попадают только verified facts (тесты зелёные) — это отличает журнал от стенограммы чата; дистилляция на границах: микро-лог после item (контекст горячий), переплавка в конце плана/сессии.
2. **«Anatomy of a full-stack GraphQL store…»** — big picture (два server side, одна GraphQL-схема, один Postgres) → schema-first Keystone → embedded getContext с честными costs → development через docker-compose (асимметричные volume-маунты, seed, логи контейнера). БЕЗ облачного деплоя (→ статья 3). JD: GraphQL, App Router, Prisma+Postgres, Docker. Драфт: `articles/01-one-graphql-schema-two-deployments.md` — ⚠️ TODO: вырезать деплой-секции (топология/free-tier/сегфолт/скоркард частично) в статью 3, будет два драфта.
3. **Облачный деплой за $0** (рабочее название: «One store, three platforms: deploying Next.js + Keystone + Postgres for $0/month») — как раскидать по платформам: Vercel/Cloud Run/Neon, почему такой split безопасен благодаря архитектуре (ISR + embedded context), free-tier ресёрч 2026, pooled vs direct, идемпотентный boot/SESSION_SECRET, CI/CD GitHub Actions; врезка Alpine/OpenSSL SIGSEGV (3.12) + guardrail 18; плюсы/минусы/баги. JD: GCP Cloud Run, Docker multi-stage, CI/CD, serverless trade-offs.
4. **ISR + живой поставщик** (рабочее название: «Incremental Static Regeneration with a real supplier API behind it») — механика интеграции с B2B API поставщика: подпись запросов `sha256(cmd+data+secret)`, diff-синк create/update/delete, синк вне render path (`POST /api/sync-supplier`, guardrail 4/техдолг №9), best-effort деградация на seed-каталог, реальная продажа через makeOrder (честно: оплата пока вне скоупа, код выдаёт поставщик); плюс кэш-семантика: guardrail 16 (try/catch кэширует страницу-ошибку на сутки), 3.11 (revalidatePath — блокирующий ре-рендер, не SWR), guardrail 15 (setStaticParamsLocale, проверка ●/λ). JD: Next.js ISR/revalidation, API integration.
5. **Стейт-детектив** (рабочее название: «The store that shared one user's error with everyone: server state in Next.js App Router») — module-level синглтон между запросами (3.3), zustand 4.5 + useSyncExternalStore: setState не влияет на серверный HTML (3.4, доказательство логами), per-request store через ProductsStoreProvider, селекторы, SSR-флеш и smoke по сырому HTML. JD: React, zustand, RSC/SSR.

Вычеркнуто: платёжный флоу (автор: неинтересно); i18n (3.8/3.9) — секция в №4 при желании, не статья. LinkedIn-пост под №1 (AI workflow) — переделать хук: не «$0», а «my agent kept repeating its mistakes»; формат тот же (хук + буллеты + ссылка).

Каденс: ~1 статья в неделю; после каждой — LinkedIn-выжимка в формате «$0 hook + constraints bullets». ⚠️ Блокер публикации: репозиторий сейчас **private** — либо открыть перед статьёй 1 (ссылки на DEPLOYMENT.md/код), либо убрать ссылки на репо из текста. В драфте №1 TODO: cover image, реальный Vercel-домен.

## Итоговая архитектура (одной строкой)
Vercel Hobby (Next.js, статика+ISR 24ч) + Google Cloud Run us-central1 (Keystone: админка + публичный GraphQL playground, scale-to-zero) + Neon (Postgres free). CI: GitHub Actions (typecheck на PR; deploy образа на push в master). Контент обновляется: правка в админке → `curl POST /api/revalidate?secret=...`.

## Ключевой поворот сюжета №1 (главная «фишка» статьи)
Витрина **не ходит в GraphQL по HTTP** — Keystone встроен в Next.js процесс (`getContext`), страницы читают Postgres напрямую через Prisma. Из этого следует вся экономика: Keystone-серверу можно спать (cold start ~15 сек никому не мешает), витрина полностью статическая, БД просыпается за ~1 сек. «Один GraphQL-схема — два деплоя»: embedded data layer на Vercel + standalone админка на Cloud Run.

## Поворот №2: победа над cold start без keep-alive
Классическая проблема free tier — сервис засыпает (Render: 15 мин → 30–60 сек cold start). Обычный совет — пинговать кроном. Наш ответ: сделать так, чтобы cold start вообще ни на что не влиял (ISR + on-demand revalidate + прямое подключение к БД). Никаких пингов, никакого бюджета instance-hours.

## Ресёрч бесплатных тарифов (июль 2026, с источниками)
- **Render**: free tier жив, но урезан в апреле 2026 (bandwidth 100→5 GB); 750 instance-hours/мес; 15-мин сон, 30–60s cold start; **бесплатный Postgres удаляется через 30 дней**. Источники: https://render.com/docs/free , https://deploybase.app/blog/render-free-tier-complete-guide-2026 , https://kuberns.com/blogs/render-pricing/
- **Railway**: бесплатного тарифа больше нет — одноразовые $5 trial-кредита на 30 дней, потом $1/мес кредита или Hobby $5/мес. https://docs.railway.com/reference/pricing/free-trial
- **Fly.io**: free tier для новых аккаунтов отменён (trial 7 дней). https://snapdeploy.dev/blog/free-docker-hosting-2026-platforms-compared
- **Vercel Hobby**: functions с Fluid compute — до **60 сек** (не 10, как многие помнят). https://vercel.com/docs/functions/limitations , https://vercel.com/changelog/higher-defaults-and-limits-for-vercel-functions-running-fluid-compute
- **Google Cloud Run always-free**: 2M requests + 180k vCPU-s + 360k GiB-s/мес, только us-west1/us-east1/us-central1, не истекает, шарится на billing-аккаунт; с фев 2026 обязателен привязанный billing (карта ≠ списания). https://docs.cloud.google.com/free/docs/free-cloud-features , https://cloud.google.com/run/pricing
- **Neon vs Supabase free**: Neon — 100 CU-hours + 0.5 GB/проект, scale-to-zero с мгновенным резюмом; Supabase — паузит проект после **1 недели** неактивности с ручным анпаузом (ужесточено фев 2026). Для демо, которое читатели откроют «когда-нибудь», Neon очевидно лучше. https://agentdeals.dev/neon-vs-supabase , https://www.bytebase.com/blog/neon-vs-supabase/
- **Koyeb**: запасной вариант без карты — 1 сервис, 0.1 vCPU/512MB, сон через 1 час. https://www.srvrlss.io/provider/koyeb/

## Драматургия отладки (лучшие секции для статьи)
1. **«Container failed to start on PORT=8080» — а это сегфолт.** Alpine-движок Prisma (OpenSSL 1.1) внутри Node 20 (OpenSSL 3) падает ровно на TLS-хендшейке с Neon. Миграции при этом работают (отдельный процесс!), локально всё зелёное (локальный postgres без TLS!). Диагноз поставлен запуском того же образа локально с прод-DATABASE_URL → `signal SIGSEGV`. Фикс: `node:20-slim`. Мораль: «works on my machine» должен включать прод-режим TLS. (POST_MORTEM 3.12)
2. **Pooled vs direct у Neon**: `prisma migrate deploy` через pgbouncer не работает; `channel_binding=require` из дашборда Neon Prisma не нужен. (3.13)
3. **ISR-ловушка с кэшированием ошибок**: try/catch → рендер ErrorPlaceholder кэшируется на сутки как «нормальная» страница. Ошибки должны лететь в error.tsx. (guardrail 16)
4. **next-international молча ломает статику**: без `setStaticParamsLocale()` страница остаётся dynamic, хотя `revalidate` выставлен. Проверять по `●`/`λ` в выводе next build. (guardrail 15)
5. **On-demand revalidate ≠ stale-while-revalidate**: revalidatePath — блокирующий ре-рендер; при лежащей БД это 500, а time-based ревалидация тихо отдаёт stale. (3.11)
6. Мелкие GCP-грабли для раздела «если что-то пошло не так»: Cloud Shell как выход для «я всё делаю из браузера», `gcloud builds submit` вместо флакающего docker push, PERMISSION_DENIED до привязки биллинга, «ревизии не конфликтуют». (3.14)

## Цифры для поста
- Итоговый счёт: **$0/мес** (+ карта для GCP billing, бюджет-алерт на $1).
- ~65 статических страниц (2 локали × 21 товар, 4 категории, легальные), билд Vercel ходит в Neon на этапе generateStaticParams.
- Cold start Keystone-админки ~15 сек — не влияет на посетителей вообще.
- Стек: Next.js 13 App Router, Keystone 6, Prisma 4, zustand, next-international, Docker, GitHub Actions.

## Замечания по подаче
- Поставщик цифровых товаров в статье не называется (в коде — `SUPPLIER_*` env); писать «B2B API поставщика гифт-карт».
- Публичный GraphQL playground — осознанный выбор для демо; упомянуть trade-off (Order access — см. DEPLOYMENT.md Security notes) как честный disclaimer.
- Живые URL: витрина — Vercel-домен, админка/playground — Cloud Run URL (не публиковать конкретный хост: содержит номер GCP-проекта).
- LinkedIn-пост — выжимка: «задеплоил full-stack GraphQL-магазин за $0 — вот 5 граблей, о которых молчат туториалы», ссылка на dev.to.

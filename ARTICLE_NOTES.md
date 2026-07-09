# Заметки для статьи (dev.to) и поста (LinkedIn)

Сырьё для написания. Тема: «Full-stack магазин (Next.js + Keystone GraphQL + Postgres) в production за $0/мес». Инженерная фактура — в `POST_MORTEM_REFACTOR.md` (сессии 2026-07-09) и `DEPLOYMENT.md`; здесь — то, что нужно именно для текста.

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
- Живые URL: витрина — Vercel-домен, админка/playground — https://keystone-admin-1081696062835.us-central1.run.app
- LinkedIn-пост — выжимка: «задеплоил full-stack GraphQL-магазин за $0 — вот 5 граблей, о которых молчат туториалы», ссылка на dev.to.

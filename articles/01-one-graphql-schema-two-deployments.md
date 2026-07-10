---
title: "Anatomy of a full-stack GraphQL store: Next.js + Keystone 6 + PostgreSQL, from docker-compose to a $0 production"
published: false
description: "The architecture of a real e-commerce app: two server sides, one GraphQL schema, one Postgres — how it's developed with docker-compose, how it's deployed across three platforms, and what broke on the way."
tags: graphql, nextjs, postgres, docker
series: "A GraphQL store in production for $0/month"
# TODO before publishing: cover image; insert real storefront URL (Vercel domain);
# decide on repo links — the repo is currently PRIVATE (make public or drop links).
---

I recently put a full-stack e-commerce app into production: a digital-goods storefront selling gift cards and software licenses. It runs on **Next.js 13**, **Keystone 6** as a GraphQL backend, and **PostgreSQL** under **Prisma** — TypeScript end to end — and its monthly hosting bill is **$0**.

The $0 is a nice proof point, but it's not the story. The story is the architecture: **two applications with their own server sides — a Next.js storefront and a Keystone CMS — sharing one GraphQL schema and one Postgres database**, developed locally as a three-container docker-compose stack and deployed across three platforms in production. This article walks through that anatomy: what each part does, how they talk to each other, what this buys you, what it costs you, and a couple of bugs that only showed up in production.

## The big picture

```
                        DEVELOPMENT (docker-compose)
┌─────────────────────┐      ┌─────────────────────┐      ┌────────────┐
│  Next.js  :3000     │      │  Keystone  :4000    │      │  Postgres  │
│  storefront         │      │  admin UI +         │      │  :5432     │
│  (SSR/ISR, its own  │      │  GraphQL API        │      │            │
│   server side)      │      │  (its own server)   │      │            │
│         │           │      │         │           │      │            │
│   GraphQL schema ───┼──────┼── same schema       │      │            │
│   executed          │      │   served over HTTP  │      │            │
│   in-process        │      │         │           │      │            │
│         └── Prisma ─┼──┐   │         └── Prisma ─┼──┬──▶│            │
└─────────────────────┘  └───┼─────────────────────┼──┘   └────────────┘
                             └─────────────────────┘
```

Three pieces:

- **The Next.js storefront** — App Router, server components, statically generated pages with ISR. It has its own server side: pages fetch data on the server and ship rendered HTML.
- **The Keystone server** — a schema-first headless CMS. From one set of TypeScript list definitions it generates the Prisma schema, migrations, a full GraphQL API with resolvers, and an admin UI for content editors.
- **PostgreSQL** — the single source of truth both of them read.

The interesting part is the arrow in the middle: the storefront consumes the **same GraphQL schema** that Keystone serves — but not over HTTP. More on that in a minute.

## The GraphQL layer: schema-first with Keystone

Everything starts from list definitions. Here's the actual `Product`:

```ts
// schema/Product.ts
const Product = list({
  access: {
    operation: {
      query: allowAll,        // public catalog
      create: isAdmin,        // mutations require an admin session
      update: isAdmin,
      delete: isAdmin,
    },
  },
  fields: {
    label: text({ validation: { isRequired: true } }),
    description: text({ validation: { isRequired: true } }),
    price: text({ validation: { isRequired: true } }),
    imageUrl: text({ validation: { isRequired: true } }),
    category: relationship({ ref: 'Category.products', many: true }),
    currency: relationship({ ref: 'Currency', many: false }),
    productId: text({ validation: { isRequired: true }, isIndexed: 'unique' }),
    createdAt: timestamp({ defaultValue: { kind: 'now' } }),
  },
})
```

From this one file Keystone derives:

- the **Prisma model** and its migrations,
- **GraphQL types, queries and mutations** (`product`, `products`, `productsCount`, `createProduct`, …) with resolvers and access control baked in,
- an **admin UI** page with forms, relationships and filtering,
- **TypeScript types** for every query result (`npx keystone postinstall` generates them without even needing a database).

That last point is underrated: the schema is the contract, and `tsc --noEmit` checks both applications against it. When I once queried a field wrong in the seed script, it was the *generated types* that caught it, not runtime.

## Two server sides, one schema

Here's the decision that shapes everything else. The storefront could call Keystone's GraphQL endpoint over HTTP — that's the default mental model, and it means your storefront is only as available as your CMS server.

Instead, Keystone can be **embedded**. You import the same config and get an executable, fully-typed GraphQL context inside the Next.js process:

```ts
// context.ts
import { getContext } from '@keystone-6/core/context'
import config from './keystone'
import { type Context } from '.keystone/types'
import * as PrismaModule from '.prisma/client'

export const keystoneContext: Context =
  (globalThis as any).keystoneContext || getContext(config, PrismaModule)
```

Pages then run GraphQL queries in-process — same schema, same access rules, same resolvers, zero network hops — and under the hood it's Prisma talking straight to Postgres:

```ts
// src/app/actions/getProducts.ts
export async function getProducts() {
  return await keystoneContext.sudo().query.Product.findMany({
    orderBy: { productId: 'asc' },
    query: `
      id productId label description price imageUrl
      currency { id code name }
    `,
  }) as IProduct[]
}
```

So there's **one GraphQL schema and two deployments of it**: embedded as the storefront's data layer, and standalone as the admin/API server. What that buys you:

- The storefront **does not depend on the Keystone server at runtime**. The CMS can be down, asleep, or redeploying — visitors never notice.
- No client/server API drift: there is no hand-written REST layer between the storefront and the data, and no GraphQL client boilerplate either.
- Access control still applies. Embedded queries go through the same rule engine; `sudo()` is an explicit, greppable escape hatch for trusted server-side reads.

And the honest costs, because every architecture note that lists only pros is marketing:

- The storefront is **coupled to the database schema** — a Keystone schema change means rebuilding and redeploying both apps. Acceptable for one team, one repo; painful across teams.
- Both apps must run **the same Keystone/Prisma versions** in lockstep.
- You can't put the storefront on an edge runtime — the embedded context needs a full Node process and a direct database connection.

## Developing it: three containers and one `up`

Local development is a docker-compose stack that mirrors the production topology:

```yaml
# docker-compose.dev.yml (abridged)
services:
  nextjs-front:        # :3000
    volumes:
      - "./src:/app/src"        # hot reload
      - "./public:/app/public"
  keystone-server:     # :4000
    environment:
      SEED_ON_STARTUP: "true"   # 21 products / 4 categories on first boot
    volumes:
      - "./public:/app/public"  # note: NOT ./src
  db:                  # postgres :5432
```

`docker compose -f docker-compose.dev.yml up -d` and you have the storefront on `:3000`, the Keystone admin + GraphQL playground on `:4000`, and Postgres seeded with demo data. A few things that make this pleasant to live with — and a few that bit me:

- **Asymmetric volume mounts.** The Next.js container mounts `./src`, so storefront edits hot-reload. The Keystone container deliberately mounts only `./public`: schema changes trigger Prisma regeneration and migrations, and you *want* that to be an explicit container restart, not a half-applied hot reload.
- **The seed is idempotent and gated.** `SEED_ON_STARTUP=true` plus a `Product.count() > 0` guard means containers can restart freely without duplicating data — and production simply doesn't set the flag.
- **Server errors don't reach the browser console.** With App Router, a throwing server component surfaces as an error boundary; the stack trace is in `docker logs nextjs-front-...`, not DevTools. The first debugging reflex on "page shows an error" has to become *check the container logs* — this cost me an embarrassing half hour the first time.
- One `.env.local` feeds all three containers; inside the compose network the DB host is the service name, on the host it's `localhost` — the config reads `DB_HOST` so both work.

## Deploying it: one app per platform

In production the three containers map onto three managed platforms:

| Piece | Platform | Why there |
|---|---|---|
| Next.js storefront | **Vercel** (Hobby) | Static + ISR pages on a CDN; builds prerender 75 pages |
| Keystone server | **Google Cloud Run** (always-free, scale-to-zero) | It's a Docker image; only admins use it, so cold starts are fine |
| PostgreSQL | **Neon** (free) | Serverless Postgres, ~1 s resume, doesn't get deleted or paused* |

\* This mattered in 2026: Railway's free tier is gone, Fly.io's is gone for new accounts, Render [deletes free Postgres after 30 days](https://render.com/docs/free), and Supabase pauses free projects after a week of inactivity. Cloud Run's [always-free tier](https://cloud.google.com/run/pricing) and Neon are the survivors that fit this shape.

The split works *because* of the architecture. The storefront is fully static (ISR, 24-hour revalidation, with an on-demand `POST /api/revalidate` hook for after admin edits) — so the Keystone server can scale to zero and take its ~15-second cold start with no user-facing consequence, and the database can suspend between builds. No keep-alive cron pings. The deployment scheme isn't fighting the app; the app was designed so this deployment scheme is safe.

Deployment-topology details that weren't obvious until they broke:

- **Neon hands you two connection strings and the difference is load-bearing.** The *pooled* one (pgbouncer) goes to Vercel, where every serverless invocation may open a fresh connection — with `?pgbouncer=true&connect_timeout=15` for Prisma. The *direct* one goes to Cloud Run, because **`prisma migrate deploy` does not work through pgbouncer**. I learned this from a container that wouldn't boot.
- **Migrations run on container start** (`--max-instances 1` guarantees they never run concurrently), so a deploy is just "push new image".
- **Everything must survive a restart**, because with scale-to-zero, restarting is a lifestyle: seed gated and idempotent, `SESSION_SECRET` mandatory from the environment (the dev fallback of `randomBytes(32)` per boot silently logs out every admin on every cold start).
- CI/CD is GitHub Actions: typecheck on every PR; push to `master` builds the multi-stage Docker image and deploys it to Cloud Run. Vercel deploys itself on push.

## The bug that only existed in production

One war story, because it captures why "works on my machine" is a weak claim. The first Cloud Run deploy failed with the most generic error the platform has: *"Container failed to start and listen on PORT=8080"*.

The actual cause, three layers down: the image was based on `node:20-alpine`. Prisma's musl query engine is linked against **OpenSSL 1.1**, Alpine ships **OpenSSL 3**, and the incompatibility stays invisible right up until the engine performs a **TLS handshake** — which a local dev Postgres never asks for, and Neon's `sslmode=require` always does. The result is a silent **SIGSEGV** at "Connecting to the database". Migrations worked (separate engine process), local runs worked (no TLS), typecheck was green. Every green signal was real, and none of them covered the one production-only condition.

Diagnosis was running the exact same image locally against the production `DATABASE_URL` — it reproduced instantly (`npm error signal SIGSEGV`). Fix: base the production image on `node:20-slim` (Debian), where Prisma picks its OpenSSL 3 engines. The durable lesson: **an image that will talk TLS to a database in production must be tested against a TLS database before deploy.** A local no-TLS Postgres structurally cannot catch this class of bug.

## Was it worth it? Scorecard

**What this architecture does well:**

- One schema definition drives the database, the API, the admin UI, and the TypeScript types — there is no layer to keep in sync by hand.
- The storefront's availability is decoupled from the CMS's: static pages + in-process data layer means the only runtime dependency is the CDN.
- The whole thing fits free tiers *by design*, not by squeezing: scale-to-zero and DB suspension are harmless because nothing user-facing waits on them. Hence the $0/month (with a $1 GCP budget alert as a tripwire).
- The dev environment is one `docker compose up` and mirrors production topology closely enough that most issues reproduce locally.

**What I'd flag before copying it:**

- Schema changes redeploy both apps; the embedded context couples them at the version level.
- Keystone's admin UI is generated — great until you want a deeply custom editorial workflow.
- The public GraphQL playground and introspection are on **intentionally** (it's a demo — poke the schema); a real product would gate both, and order data would be session-gated before any real traffic.
- Admin uploads land on an ephemeral filesystem; persistent media needs S3-compatible storage (a `STORAGE_KIND` env var away).

## What's next in this series

Two parts of this system deserve their own write-ups:

- **Part 2 — ISR with a real supplier behind it.** The catalog isn't hand-typed: it syncs from a B2B gift-card supplier's signed API, and orders are fulfilled through it. How Incremental Static Regeneration, on-demand revalidation, and a third-party API coexist without the API ever being able to take the storefront down — including the trap where a caught error gets cached as a page for 24 hours.
- **Part 3 — server state without the flash.** How a module-level store singleton shared one user's error with *every* user, why zustand's `setState` does nothing during SSR (`useSyncExternalStore` server snapshots), and the per-request store pattern that fixed both.

If you want to poke the live thing: the GraphQL playground is at `https://keystone-admin-1081696062835.us-central1.run.app` — give it ~15 seconds if it's asleep. Now you know why that's fine.

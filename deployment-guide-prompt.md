# Prompt: write the deployment guide for digital-products-shop

Paste this whole file into a new Claude Code session opened in this repo. It
carries the context you need. Read the repo files it points to before writing.

## What I want you to do

Write a guide about how this project is deployed and how the moving parts are
tied together. Save the draft to `docs/deployment-guide.md` (ask me first if you
think another place is better). We will iterate on it together.

The guide has two jobs, and both matter equally:

1. A reference for me. I set this up once and I will forget the details. When I
   come back in six months I want to reread this and get the whole picture back
   quickly, including the small traps that cost me time.
2. A guide for someone else who has never deployed anything like this. They
   should be able to follow it top to bottom without getting lost, even if the
   words ISR, cold start, connection pooler, or build step are new to them.

## How it has to sound (please read this part twice)

- Write like a person explaining things to another person. Calm, direct, a
  little warm. Plain and honest, not polished marketing tone.
- Do not use the long dash characters. No em dash and no en dash anywhere. Use a
  plain hyphen, a comma, or start a new sentence. Same for any symbol that is not
  on a normal keyboard. Keep the punctuation to plain ASCII.
- Do not use the "not just X, it's Y" pattern. Do not use "whether you are X or
  Y". Do not use "this, but not that" balancing phrases. Do not open with "In
  today's world" or anything like it. Do not add three item lists that exist only
  for rhythm. Do not use the word "seamless".
- Short paragraphs. Concrete nouns. When you give a command, say in one plain
  sentence what it does and what I should see after it runs.
- Explain each new term the first time it appears, in one short sentence, the way
  you would to a friend who is smart but new to this.
- It is fine to admit when something is fiddly or surprising. For a beginner that
  is more useful than pretending everything is smooth.

## Read these files in the repo before you write

- `DEPLOYMENT.md` - the architecture and the one time setup for all three hosts.
- `README.md` - the "Deploy and catalog reseed" section near the bottom has the
  day to day commands, the environment variable table, and the redeploy variants.
- `docs/regenerate-catalog-runbook.md` - the step by step catalog reseed runbook.
- `scripts/reseed.mjs` - the helper that wipes the catalog tables safely.
- `scripts/remix-images.mjs` - how the product images are generated.
- `seed.ts` and `keystone.ts` - the catalog data and the `onConnect` hook that
  seeds it. Note the guard `Product.count() > 0` and the `SEED_ON_STARTUP` flag.
- `.github/workflows/ci.yml` and `.github/workflows/deploy-keystone.yml`.
- The recent git history on `master` and `dev` shows the real changes.

## The system in one picture (verify against the files, then explain it well)

Three managed free tiers, wired together:

- Storefront: Next.js 13 (App Router) on Vercel. Pages are static with ISR, they
  refresh themselves at most once a day (`revalidate: 86400`). The storefront
  reads the database directly through an embedded Keystone/Prisma context. It
  does not call the Keystone server. That is why the admin can be asleep and the
  shop still loads fast.
- Admin and GraphQL: Keystone 6 on Google Cloud Run, service name
  `keystone-admin`, region `us-central1`. It scales to zero, so it sleeps when
  nobody uses it and takes a couple of seconds to wake. On boot it runs the
  Prisma migrations and, if the seed flag is set, seeds the demo catalog.
- Database: Postgres on Neon. Vercel uses the pooled connection string, Cloud Run
  uses the direct one (migrations do not work through the pooler). Neon also
  sleeps after a few minutes idle and wakes on the next query.

How a deploy happens: production lives on the `master` branch. A push to `master`
does two things at once. Vercel rebuilds the storefront, and a GitHub Action
(`deploy-keystone.yml`) rebuilds and redeploys the Keystone container to Cloud
Run. Work is developed on `dev`; `dev` is not production.

## The real deployment we did, use this as the backbone

We replaced the whole product catalog (new items, new prices in USD, new images)
and pushed it live. Here is exactly what happened, including the parts that
tripped us up. This is the most valuable material, so give it a proper
walkthrough and a "things that surprised us" section.

1. The work was committed on `dev`. Production is `master`, so nothing was live
   yet. We moved the work onto `master` by fast forwarding it to `dev`
   (`git push origin dev:master`), after checking it was a clean fast forward.
2. That single push started both the Vercel build and the Cloud Run deploy
   action. Important detail: the Vercel build ran while the database still held
   the old catalog, so it baked the old data into the pages.
3. We waited for the Cloud Run deploy action to finish (with `gh run watch`) so
   Cloud Run was running the new code before we touched the data.
4. We wiped the catalog tables in Neon with a small script (delete cart rows,
   products, categories, keep the currency rows). We had to wipe because the seed
   refuses to run when products already exist (the `Product.count() > 0` guard).
5. We set `SEED_ON_STARTUP=true` on Cloud Run and redeployed it. Because Cloud
   Run scales to zero, the seed did not run until a request woke the service and
   triggered the `onConnect` hook. After that we checked the database directly and
   saw the 21 new products with the new image paths and USD prices.
6. We called the revalidate endpoint to refresh the storefront. It returned
   success, and the site still showed the old catalog. The reason: the live
   Vercel build had been produced back in step 2, before the data changed, and
   the revalidate call did not re-render it. The product query reads the database
   directly with no extra caching, so this was the page and CDN cache, not a data
   cache.
7. The fix that worked: push an empty commit to `master` to force a brand new
   Vercel build. A fresh build prerenders every page from the current database,
   so it picked up the new catalog and the new images. The site was correct about
   a minute later. We confirmed the images and a product page return 200.
8. Cleanup: remove `SEED_ON_STARTUP` from Cloud Run afterwards, and rotate any
   secrets that got shared during the work.

Two smaller snags worth a sentence each: an SSH `git push` hung once, and pushing
over HTTPS with a GitHub CLI token (`gh auth token`) was the reliable fallback.
And Cloud Run sleeping means "I redeployed it" does not always mean "it ran the
seed yet"; something has to wake it.

## What the guide should cover, roughly in this order

1. A short plain intro: what this project is and what the deployment looks like
   from a distance.
2. The three hosts, one section each, with the reason each one was chosen and the
   beginner friendly definitions.
3. How the pieces are connected: the data flow for a normal visitor, and the
   deploy flow when you push to `master`.
4. The environment variables, grouped by where they live. Point at the table in
   `README.md` and explain the ones that matter most (pooled vs direct database
   URL, the session secret, the revalidate secret, the seed flag).
5. How to redeploy the app, with the fast forward push as the main path and the
   empty commit rebuild as the "force it" path.
6. How to change the catalog: the wipe then seed sequence, and why the guard
   makes it two steps. Include the local docker option and the Cloud Run option.
7. A troubleshooting section built from the real snags above: the stale build
   after revalidate, the cold start seed timing, the SSH push hang, the short
   window where images can 404 during a migration.
8. A short closing checklist someone can follow end to end.

Use fenced code blocks for commands. A simple diagram is welcome if it helps (a
plain text box diagram or a mermaid block is fine). Keep the reader oriented:
after each big step, one line on how to tell it worked.

## Process

Read the files first. If two or three things about my setup are unclear, ask me
before drafting. Then write a first pass of `docs/deployment-guide.md` and tell
me what you were unsure about, so we can tighten it together.

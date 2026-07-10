---
title: "Run → Log → Distill: a self-improving memory for AI-assisted development"
published: false
description: "My AI coding agent kept repeating its own mistakes between sessions. So I gave it a post-mortem culture: one prompt that distills every session into architectural rules the next session must obey."
tags: ai, llm, productivity, webdev
series: "A GraphQL store in production for $0/month"
# TODO before publishing: cover image; decide repo visibility (links to POST_MORTEM_REFACTOR.md
# assume a public repo). This is part 1 of the series — the store it references is built
# in the following parts.
---

Every AI coding session starts with amnesia.

The agent that spent two hours yesterday tracking down a nasty state-sharing bug will happily reintroduce the same bug today, in the same codebase, with the same confidence. The context window ends, the session closes, and everything it *learned* — as opposed to everything it *wrote* — evaporates. The code survives; the reasons don't.

I've been building a full-stack GraphQL store (Next.js + Keystone 6 + PostgreSQL — the rest of this series) almost entirely through AI-assisted sessions with Claude Code. Five intense working sessions in, I stopped treating the amnesia as inevitable and made the workflow **self-improving**: every session ends by distilling its experience into a set of files that every future session is required to read before writing code.

I call the loop **Run → Log → Distill**. It's one prompt and two markdown files. After five sessions it has accumulated **19 hard architectural rules and 15 documented pitfalls with repair guides** — and I can watch the agent cite them back to me in code comments.

## The problem: chat history is not knowledge

Most AI coding setups already have *some* persistent context — Claude Code reads `CLAUDE.md`, Cursor has rules files, and so on. But in practice these files hold static facts: how to run the dev server, where the tests live, what the folder structure means.

The valuable stuff is different in kind. It's things like:

- *why* a refactor was done, so the next session doesn't undo it;
- which innocent-looking pattern caused a production bug, and the exact command that diagnoses it;
- which corners were deliberately cut, so they're revisited instead of rediscovered.

That knowledge is generated during sessions — in the debugging back-and-forth, in the failed attempts, in the "oh, THAT's why" moments. And it lives exactly where it dies: in the transcript. Nobody (human or agent) rereads transcripts.

The fix is the same one engineering teams invented for themselves long ago: **post-mortems and runbooks**. The twist is making the agent write them — about its own work, at the end of every session, while the context is still in the window.

## The system: two files and one prompt

### File 1: `CLAUDE.md` — a thin entry point with one hard pointer

The agent's auto-loaded context file stays deliberately small: how to run the stack, how to verify changes. Its real job is the first line:

> 👉 **IMPORTANT: Before writing any new code, adding features, or refactoring, you MUST first read `POST_MORTEM_REFACTOR.md` and strictly follow the architectural rules and Production Guardrails recorded there.**

That pointer is what turns a passive knowledge file into an active one. Without it, the accumulated experience is documentation the agent *may* stumble upon. With it, reading the project's memory becomes a precondition for writing code.

### File 2: `POST_MORTEM_REFACTOR.md` — the accumulator

One file, four kinds of records, appended to after every session:

1. **Architectural changes** — what was restructured and *why*. This is what prevents a future session from "simplifying" your code back into the bug it was rewritten to fix.
2. **Production Guardrails** — rules distilled from actual incidents, phrased as hard standards, numbered so they can be cited. Not "prefer avoiding X" but "X is FORBIDDEN; do Y."
3. **Pitfalls** — non-obvious bugs with three parts each: symptom, root cause, and a *repair guide* (the exact commands that diagnose it), so a recurrence is a lookup, not a fresh two-hour hunt.
4. **Residual tech debt** — a numbered ledger of consciously cut corners, so they stay visible across sessions instead of being re-discovered by surprise.

### The prompt: distill before you close

At the end of a working session — especially a messy, unplanned one — I run the distillation prompt. Here it is in full (translated from the Russian I actually use; adapt freely):

```text
We've finished a working session in which we completed a number of varied
tasks and ad-hoc code fixes without rigid upfront planning. Now we need to
distill and capitalize this spontaneous experience following the
"Run -> Log -> Distill" principle (a self-improving system).

Your task: analyze the entire current session, the history of changed files,
and the context of the bugs we solved — then record that experience in our
architectural memory. Don't limit yourself on length; dump every important
engineering insight.

Perform two actions:

### ACTION 1: Extend/update the file `POST_MORTEM_REFACTOR.md`
Find or create `POST_MORTEM_REFACTOR.md` in the project root. Carefully
integrate this session's experience into it, organized into these blocks:
1. [Architectural changes]: What exactly did we change in the structure of
   the codebase and why (which files we split, which dependencies we
   rewrote, which patterns we applied).
2. [Production Guardrails]: Which new rules for writing code, imports,
   state management, or the design system crystallized out of today's
   changes. Phrase them as hard standards that must not be violated.
3. [Lessons & Pitfalls]: Which non-obvious bugs, compilation errors, or
   library conflicts did we hit today? Why did they happen and how did we
   solve them? Write a detailed repair guide in case they recur.
4. [Residual tech debt]: What loose ends did we leave? What from today's
   work needs to be finished, refactored, or covered with tests in future
   sessions.

### ACTION 2: Refresh the entry point `CLAUDE.md`
Make sure `CLAUDE.md` in the project root is clean of process logs,
contains only current build/test commands, and has this hard pointer on
its first line:
"👉 IMPORTANT: Before writing any new code, adding features, or
refactoring, you MUST first read POST_MORTEM_REFACTOR.md and strictly
follow the architectural rules and Production Guardrails recorded there."

Do the analysis, update the files, and give me a short summary: which key
rules and pitfalls from this session did you just commit to memory.
```

Note the closing ask: the summary forces the agent to *rank* what it learned, and gives me a 30-second review of what just entered long-term memory — the human stays editor-in-chief of the rulebook.

## What distilled knowledge actually looks like

Abstract descriptions undersell this, so here are real entries from the project, born from real incidents.

**A guardrail** (from the session where one user's error appeared for *every* user, because a module-level object was shared across requests):

> **1. It is FORBIDDEN to declare a mutable module-level object in server components / server actions.** A module in Next.js initializes once per process: such an object is shared between ALL requests and ALL users. Any per-request state must be created inside the component function.

**Another** (from the session where a flaky third-party API took the whole storefront down):

> **4. External APIs (the B2B supplier and any future ones) — best-effort only.** Synchronization with an external source must never sit on the render path. The rule: `try { sync } catch { log }` → serve data from our own DB. A user must never see "Something went wrong" because of someone else's API.

**A pitfall, with its repair guide** (from the deploy that failed with the most generic error a platform can produce):

> **3.12 "Container failed to start on PORT=8080" — it was a segfault.** Prisma's musl engines are linked against OpenSSL 1.1; `node:20-alpine` ships OpenSSL 3; the query engine SIGSEGVs exactly at the TLS handshake with the production database. Migrations still work (separate process!), local runs are green (local Postgres has no TLS!). **Diagnosis:** run the same image locally with the production `DATABASE_URL` and read the full stderr. **Fix:** `node:20-slim`. **Lesson:** "works on my machine" must include production-mode TLS.

Two sessions later, that lesson had been generalized into guardrail 18: *any image that will talk TLS to a database in production must be tested against a TLS database before deploy.* That's the compounding step — incidents become rules, not just war stories.

And here's my favorite evidence that the loop closes. This comment was written by the agent, unprompted, in a later session:

```ts
// Pure DB read: the supplier sync is NOT called here — pages are statically
// cached (ISR), so external APIs must stay off the render path (Guardrail 4,
// tech-debt #9). Sync runs on demand via POST /api/sync-supplier.
export async function getProducts() {
```

The agent is **citing the project's own case law** while writing new code. That's the moment this stopped feeling like note-taking and started feeling like a system.

## Why it works (and where it doesn't)

A few mechanics I believe are load-bearing, having watched them across sessions:

- **Distill at session end, not later.** The prompt runs while the full debugging context — including the dead ends — is still in the window. Reconstructing insights next morning from a diff loses exactly the part that matters: *why*.
- **Rules are imperative and numbered.** Agents follow "FORBIDDEN / MUST" far more reliably than "prefer / consider". Numbers make rules citable — by the agent in comments and by me in reviews ("this violates guardrail 3").
- **Pitfalls carry commands, not just prose.** "Check the middleware locale resolution" is a suggestion; `curl -s -D - -H "Accept-Language: ru" <url> | grep x-next-locale` is a tool the next session can run in ten seconds.
- **The human reviews the distillate.** I read every summary and occasionally veto a rule that over-generalizes a one-off. A self-improving system with no editor drifts into superstition.

Honest limitations, same spirit:

- **The file grows.** Mine is ~300 lines after five sessions. At some point old sessions need compaction (keep the guardrails and pitfalls, collapse the narrative). The guardrails and pitfalls sections are *global*; session logs are the raw material they're distilled from.
- **Rules can over-fit.** A workaround for one library version can calcify into false doctrine. The numbered format helps — rules are easy to find and repeal.
- **It's discipline-dependent.** Skip the distill step twice and the knowledge from those sessions is gone. The cost is real: a good distillation pass takes a few minutes of review.

## Planned work vs. spontaneous work

Run → Log → Distill deliberately targets the *messy* sessions — the "quick fix" that turns into a refactor, the deploy that turns into a debugging saga. That's where the unplanned (and therefore unrecorded) knowledge is generated.

For the opposite kind of session — greenfield features where planning up front pays — I add the [Superpowers](https://github.com/obra/superpowers) plugin for Claude Code: a community skill library that gives the agent a structured brainstorm → plan → implement workflow, so bigger features start from an explicit design instead of vibes. The two are complementary halves of one loop: **Superpowers structures the work before it happens; Run → Log → Distill capitalizes whatever actually happened** — including everything the plan didn't predict. In my experience the plan never predicts the OpenSSL segfault.

## Steal it

The whole system is: the prompt above, run at the end of each session, plus the pointer line in your agent's entry-point file. It's tool-agnostic — nothing here is specific to Claude Code except the `CLAUDE.md` filename; Cursor rules, Windsurf rules, or a plain `AGENTS.md` work the same way.

Start it on an existing project today: run the prompt at the end of your next session, and you'll have your first guardrails by tonight. Five sessions from now, your agent will be citing them back to you.

---

*This is part 1 of a build-in-public series. The project this memory system grew on — a full-stack GraphQL store (Next.js 13 + Keystone 6 + PostgreSQL) running in production for $0/month — is what the next parts dissect: the architecture, the deployment, the ISR + live supplier API mechanics, and a state-management detective story. Every guardrail quoted above was earned building it.*

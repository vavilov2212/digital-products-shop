---
title: "Run → Log → Distill: a self-improving memory for AI-assisted development"
published: false
description: "My AI coding agent kept repeating its own mistakes between sessions. So I borrowed two ideas from database engineering: the agent keeps a WAL while it works, and compaction turns it into a post-mortem every future session must read."
tags: ai, llm, productivity, webdev
series: "A GraphQL store in production for $0/month"
# TODO before publishing: cover image; decide repo visibility (links to POST_MORTEM.md
# assume a public repo). This is part 1 of the series - the store it references is built
# in the following parts.
---

Every AI coding session starts with amnesia.

The agent that spent two hours yesterday tracking down a nasty state-sharing bug will happily reintroduce the same bug today, in the same codebase, with the same confidence. The context window ends, the session closes, and everything it *learned* (as opposed to everything it *wrote*) evaporates. The code survives; the reasons don't.

I've been building a full-stack GraphQL store (Next.js + Keystone 6 + PostgreSQL, the rest of this series) almost entirely through AI-assisted sessions with Claude Code. Somewhere along the way I stopped treating the amnesia as inevitable and made the workflow **self-improving**, borrowing two ideas straight from database engineering:

- while the agent works, it appends to a **WAL** (a write-ahead log: the work journal);
- at the end of a plan or session, a **compaction** step melts that log into a **post-mortem**: a compact document of rules that every future session is required to read before writing code.

I call the loop **Run → Log → Distill**. It's three prompts (all included below, copy-paste ready) and two kinds of markdown files. Five intense sessions on this store produced **19 hard architectural rules and 15 documented pitfalls with repair guides**, and I can watch the agent cite them back to me in code comments.

## The problem: chat history is not knowledge

Most AI coding setups already have *some* persistent context. Claude Code reads `CLAUDE.md`, Cursor has rules files, and so on. But in practice these files hold static facts: how to run the dev server, where the tests live, what the folder structure means.

The valuable stuff is different in kind. It's things like:

- *why* a refactor was done, so the next session doesn't undo it;
- which innocent-looking pattern caused a production bug, and the exact command that diagnoses it;
- which corners were deliberately cut, so they're revisited instead of rediscovered.

That knowledge is generated during sessions: in the debugging back-and-forth, in the failed attempts, in the "oh, THAT's why" moments. And it lives exactly where it dies: in the transcript. Nobody (human or agent) rereads transcripts.

The fix is the same one engineering teams invented for themselves long ago: work logs, post-mortems, runbooks. The twist is making the agent write them, about its own work, while the context is still in the window.

## Two kinds of memory: a WAL and a post-mortem

Cognitive science distinguishes **episodic** memory (what happened to me: "I burned my hand on that kettle") from **semantic** memory (what I know: "kettles are hot"). A brain continuously converts the first into the second. Our workflow needs the same two containers, and it turns out databases already invented both.

**The WAL.** Before a database touches its real data structures, it appends a record of the intended change to a write-ahead log. Appending to the end of a file is the fastest, safest thing a disk can do; if the process crashes mid-write, the log replays and nothing is lost. PostgreSQL calls it WAL literally (`pg_wal`), MySQL calls it the redo log, SQLite has a WAL mode. The trade-off: a WAL is write-optimized and read-terrible. It's a chronological dump; to learn the current state of anything you'd have to replay history. Our **work journal** is exactly a WAL: an append-only file the agent writes *during* execution, cheap and raw, full of detail nobody will ever reread in full.

**Compaction.** Log-structured storage engines (RocksDB, Cassandra) periodically merge their accumulated raw files: overwritten values are dropped, duplicates collapse, what remains is small, deduplicated, and fast to read. Kafka even calls its version "log compaction": keep only the latest value for each key. Our **distillation step** is exactly compaction: the raw journal (or the raw session) is melted down into the current rules, and the journal is archived.

**The compacted store.** In this workflow it's a file named `POST_MORTEM.md`, in honor of the SRE practice of blameless incident post-mortems. (Purists will note a classic post-mortem covers one incident; this file is cumulative, closer to the project's case law. The spirit is the same: root causes, repair guides, action items, no blame.) It holds four kinds of records: architectural decisions with their *why*, numbered **Production Guardrails**, **pitfalls** with repair guides, and a ledger of consciously deferred **tech debt**.

| Databases | This workflow |
| --- | --- |
| WAL: fast append during work, raw, chronological | `docs/worklog/<date>-<plan>.md`, written as the agent works |
| Compaction: merge the log into a compact, read-optimized store | Distillation prompt at the end of a plan or session |
| The compacted store, what readers actually query | `POST_MORTEM.md`: guardrails, pitfalls, tech debt |
| Old log segments deleted after compaction | Journal archived; git keeps the history |

One more file makes the memory *active* instead of passive. The agent's auto-loaded entry point (`CLAUDE.md` for Claude Code) stays thin: project description, commands, and one hard pointer as its first line:

> 👉 **IMPORTANT: Before writing any new code, adding features, or refactoring, you MUST first read `POST_MORTEM.md` and strictly follow the architectural rules and Production Guardrails recorded there.**

Without that line, the accumulated experience is documentation the agent *may* stumble upon. With it, reading the project's memory becomes a precondition for writing code.

## The lifecycle at a glance

The system has two modes, three prompts total:

| | Planned work | Spontaneous work |
| --- | --- | --- |
| Phase 0 | Plan with a task dependency graph | (no plan; work just happens) |
| Phase 1: Run → Log | **Prompt 1**: one item at a time, WAL entry after each | the session context itself plays the role of the log |
| Phase 2: Distill | **Prompt 2**: compact the WAL into `POST_MORTEM.md` | **Prompt 3**: distill straight from session context |

The rest of this article walks both modes through real tasks from the store, prompts included in full where they're used.

## Case 1: a planned refactor, start to finish

The task that best shows the planned mode was born from the ugliest bug in this project's history. Every page stored its server-fetched data in a **module-level store object**. A module in Next.js initializes once per process, so that object was silently **shared between all requests and all users**: when one visitor hit an error, the error state stuck, and *every* visitor got the error page until restart. (The full detective story is a later part of this series.)

The fix couldn't be a one-liner. It meant introducing a per-request store provider, migrating every page and component to it, splitting client-only UI state into its own store, and deleting two dead abstractions along the way. A dozen-plus interdependent items across the codebase: exactly the shape of work that needs a plan.

### Phase 0: a plan with a dependency graph

For planned work I don't start from a prompt at all. I use the [Superpowers](https://github.com/obra/superpowers) plugin for Claude Code, a community skill library that forces a structured brainstorm → design → implementation-plan pipeline before any code is written. Any planning approach works; the output that matters for this workflow is a plan whose appendix contains a **task dependency graph**: which items block which, and which are independent quick wins.

That graph is not bureaucracy. It's what makes strictly iterative execution possible: at any moment the agent knows what one atomic, unblocked item looks like (for the refactor above: "the store factory must exist before any page migrates to it; pages migrate independently of each other").

### Phase 1: Run → Log, one item at a time

With the plan in hand, I start the run with **Prompt 1**:

```text
You are an autonomous AI coding agent. Your task is to execute the
attached implementation plan step by step.

So that the codebase and your memory evolve together, we will use the
practice "Run -> Log -> Distill -> Repeat". Your goal is not just to
write code, but to log the process and accumulate experience in the
work journal file `docs/worklog/<date>-<plan-name>.md`.

### RULES AND ALGORITHM:
1. Study the Appendix (the task dependency graph) at the end of the
   plan. You may not start a child task until its parents are done.
2. Work strictly iteratively: ONE specific item per ONE step. Do not
   attempt several tasks at once.
3. The algorithm for each item:
   a) [Maker] Write or change the code for the current isolated task.
   b) [Verifier] Run <verify command> and confirm nothing is broken.
   c) [Distill] Pause and append an entry to the work journal.
   d) The step is complete. Send me a short report and wait for my
      approval before moving to the next item.

### JOURNAL FORMAT:
After each completed item, append an entry to the journal, strictly
following these 5 criteria:
1. [Verified Facts] Which item is done, which files changed, which
   checks passed.
2. [What Worked] Successful patterns and approaches worth repeating.
3. [Distilled Rules] Provisional rules the next steps must respect
   (imports, dependency injection, state management).
4. [Pitfalls & What to Avoid] Compilation errors, dependency conflicts
   or bugs you hit on this item, and how you worked around them.
5. [What's Next] The next atomic task from the plan and its
   prerequisites.

Start with the first unblocked item (the quick wins, if the plan marks
them). What is your first concrete task? Describe what exactly you are
about to change in the code.
```

Placeholders to fill in: `<verify command>` (your test/build command: `npm test`, `flutter test`, `cargo check`), `<date>-<plan-name>` in the journal path, and the plan itself, attached or referenced by path.

Three design choices in this prompt carry most of the weight:

**One item per step, with an approval gate.** The agent reports after every item and waits. That keeps the human in the loop at item granularity, which is exactly where an agent quietly going off the rails is still cheap to catch.

**The journal is written immediately after verification**, while the dead ends are still in the context window. Reconstructing insights next morning from a diff loses exactly the part that matters: the *why*.

**Only verified facts get in** (tests green, build passing). This is the line between a work log and a chat transcript: the agent records what it *proved*, not what it *tried*.

Here's what an entry from that refactor's run looks like (lightly reconstructed):

```markdown
### Item 7: migrate category page to the per-request store
1. [Verified Facts] Item 7 done. Changed: category/[id]/page.tsx.
   `npm run typecheck` clean, smoke test green.
2. [What Worked] Same pattern as items 5-6: the page fetches data and
   passes it as initState to ProductsStoreProvider; components read
   via useProductsStore(selector).
3. [Distilled Rules] Selectors must return scalars or stable
   references. An object literal inside a selector caused an infinite
   re-render loop on item 6; don't repeat it here or on item 8.
4. [Pitfalls & What to Avoid] Keystone query results are class
   instances; passing them directly into a client component triggers
   "Only plain objects can be passed to Client Components". Wrap them
   in toPlainObject() before they cross the RSC boundary.
5. [What's Next] Item 8 (product page) was blocked by this item; now
   unblocked. Prerequisite: store factory (item 2, done).
```

Notice entry 3 and 4: these are not status updates, they are *rules and traps discovered mid-run*, written down while hot, already phrased as advice to the very next step. That's the raw material compaction will work with.

### Phase 2: compaction

When the last item is done, I run **Prompt 2**:

```text
We have fully completed the plan! All tests pass. Our final task is a
total distillation of the experience, to capitalize it for the long
term.

Melt the work journal (docs/worklog/<date>-<plan-name>.md) down into
our architectural memory, and make sure `CLAUDE.md` remains a clean
entry point. Do not limit yourself to 5-7 bullet points: lay out every
important technical insight and rule, with no length limit.

Perform two actions, strictly in this order:

### ACTION 1: Create or extend `POST_MORTEM.md`
Record the codebase's Book of Law in the project root. Add a section
for this run, labeled with the work type ([feature] / [refactor] /
[redesign] / [deploy] / [debug] / [mixed]), and integrate its lessons
into the global sections:
1. ARCHITECTURAL CHANGES: what changed in the structure of the
   codebase and why. Justify each decision so a future session doesn't
   undo it.
2. PRODUCTION GUARDRAILS: the rules for writing code that
   crystallized out of this run (imports, state management, where
   mutable state is categorically forbidden, etc.). Phrase them as
   hard, numbered standards; justify every rule.
3. PITFALLS & TROUBLESHOOTING: every trap we hit, with a repair guide
   for each in case it recurs: symptom, root cause, the exact
   diagnostic commands.
4. FUTURE BACKLOG: an honest, numbered ledger of deferred tech debt
   and areas needing further work.

### ACTION 2: Verify the entry point `CLAUDE.md`
Remove any temporary statuses, logs, or plan steps that leaked into
`CLAUDE.md`. It must contain ONLY:
1. A short project description.
2. Basic commands (run, test, build).
3. This hard pointer on the first line:
"👉 IMPORTANT: Before writing any new code, adding features, or
refactoring, you MUST first read POST_MORTEM.md and strictly follow
the architectural rules and Production Guardrails recorded there."

Apply the changes, archive the work journal, and show me the structure
of the resulting POST_MORTEM.md.
```

Out of the refactor's run, compaction produced (among others) these first entries of the project's case law:

> **1. It is FORBIDDEN to declare a mutable module-level object in server components / server actions.** A module in Next.js initializes once per process: such an object is shared between ALL requests and ALL users. Any per-request state must be created inside the component function.

> **3. Server data reaches the client ONLY two ways:** (a) a per-request store created by the page with its data as `initState`; (b) plain props. A global module-level store for server data is FORBIDDEN, as are "hydrator" components calling `setState` during render.

Note the form: numbered, imperative, with the *why* attached. Agents follow "FORBIDDEN / MUST" far more reliably than "prefer / consider", and numbers make rules citable, by the agent in code comments and by me in reviews ("this violates guardrail 3").

## Case 2: a spontaneous session

Run → Log → Distill as described assumes a plan. But a lot of real work is the opposite, and this project's best example is the day of its first production deploy.

The plan was trivial: push the admin-panel image to Google Cloud Run, run migrations against the managed Postgres (Neon), done. Reality: the container died on startup with the most generic error a platform can produce, "Container failed to start and listen on PORT=8080". No stack trace. Locally everything was green. Three hours of debugging later, the real story emerged: the Alpine-based image shipped Prisma engines linked against OpenSSL 1.1, Node 20 links OpenSSL 3, and the query engine **segfaulted** exactly at the TLS handshake with the production database. Local Postgres has no TLS, so local runs could never have caught it. The fix was a one-line base-image change; *finding* it was the work.

No plan predicted this, so there was no plan to execute and no journal being kept. That's not a corner case: the "quick fix" that becomes a refactor, the deploy that becomes a debugging saga, these sessions generate the *most* valuable knowledge precisely because nothing about them was predicted.

For those sessions there is **Prompt 3**, run once at the end, before closing:

```text
We've finished a working session in which we completed a number of
varied tasks and ad-hoc code fixes without rigid upfront planning. Now
we need to distill and capitalize this spontaneous experience following
the "Run -> Log -> Distill" principle (a self-improving system).

Your task: analyze the entire current session, the history of changed
files, and the context of the bugs we solved, then record that
experience in our architectural memory. Don't limit yourself on length;
dump every important engineering insight.

Perform two actions:

### ACTION 1: Extend/update the file `POST_MORTEM.md`
Find or create `POST_MORTEM.md` in the project root. Carefully
integrate this session's experience into it. Add a section for this
session, labeled with the work type ([feature] / [refactor] /
[redesign] / [deploy] / [debug] / [mixed]), organized into these
blocks:
1. [Architectural changes]: What exactly did we change in the
   structure of the codebase and why (which files we split, which
   dependencies we rewrote, which patterns we applied).
2. [Production Guardrails]: Which new rules for writing code, imports,
   state management, or the design system crystallized out of today's
   changes. Phrase them as hard, numbered standards that must not be
   violated.
3. [Lessons & Pitfalls]: Which non-obvious bugs, compilation errors,
   or library conflicts did we hit today? Why did they happen and how
   did we solve them? Write a detailed repair guide in case they
   recur.
4. [Residual tech debt]: What loose ends did we leave? What from
   today's work needs to be finished, refactored, or covered with
   tests in future sessions.

### ACTION 2: Refresh the entry point `CLAUDE.md`
Make sure `CLAUDE.md` in the project root is clean of process logs,
contains only current build/test commands, and has this hard pointer
on its first line:
"👉 IMPORTANT: Before writing any new code, adding features, or
refactoring, you MUST first read POST_MORTEM.md and strictly follow
the architectural rules and Production Guardrails recorded there."

Do the analysis, update the files, and give me a short summary: which
key rules and pitfalls from this session did you just commit to
memory.
```

Structurally this is Prompt 2's sibling, with three deliberate differences:

- **The source is the session context, not a journal.** There is no WAL to compact, so the agent works from what's still in the window: the conversation, the diffs, the bugs solved. (Which is also why this prompt must run *before* the session closes; next morning the context is gone.)
- **It integrates instead of creating.** Prompt 2 assumes a completed plan and writes a definitive section; Prompt 3 says "find or create" and carefully merges into whatever case law already exists.
- **It ends with a ranked summary.** "Tell me which rules you just committed to memory" forces the agent to prioritize what it learned, and gives me a 30-second review of what just entered long-term memory. The human stays editor-in-chief; I occasionally veto a rule that over-generalizes a one-off. A self-improving system with no editor drifts into superstition.

Run at the end of the deploy saga, this prompt produced the project's most valuable pitfall entry:

> **3.12 "Container failed to start on PORT=8080", which was actually a segfault.** Prisma's musl engines are linked against OpenSSL 1.1; `node:20-alpine` ships OpenSSL 3; the query engine SIGSEGVs exactly at the TLS handshake with the production database. Migrations still work (separate process!), local runs are green (local Postgres has no TLS!). **Diagnosis:** run the same image locally with the production `DATABASE_URL` and read the full stderr. **Fix:** `node:20-slim`. **Lesson:** "works on my machine" must include production-mode TLS.

Note that the repair guide is a *command to run*, not advice to consider. "Check the runtime OpenSSL situation" is a suggestion; "run the same image locally with the production DATABASE_URL and read stderr" is a tool the next session can use in ten seconds.

One session later, the compounding step kicked in: the lesson was generalized into guardrail 18, *any image that will talk TLS to a database in production must be tested against a TLS database before deploy*. Incidents become rules, not just war stories.

## The loop closes

The payoff moment came from a third task. Early in the project, the storefront called the supplier's B2B API during page rendering; one day the supplier API got flaky and took the whole storefront down with it. The distillation of that incident became guardrail 4: *external APIs are best-effort only; sync must never sit on the render path; `try { sync } catch { log }`, then serve data from our own DB.*

Sessions later, the agent was writing a new data-access function. This comment appeared in the diff, unprompted:

```ts
// Pure DB read: the supplier sync is NOT called here — pages are statically
// cached (ISR), so external APIs must stay off the render path (Guardrail 4,
// tech-debt #9). Sync runs on demand via POST /api/sync-supplier.
export async function getProducts() {
```

The agent is **citing the project's own case law** while writing new code: rule number, the tech-debt ledger entry that rule closed, and the alternative it chose because of them. That's the moment this stopped feeling like note-taking and started feeling like a system.

## Where the WAL lives (learn from my mistake)

An early version of Prompt 1 told the agent to keep the work journal **inside `CLAUDE.md`**, the same file the agent auto-loads at the start of every session. That's precisely why Prompt 2 has a "clean up `CLAUDE.md`" action: the cleanup was a symptom of the journal living in the wrong place. The versions above already apply the fix, but the reasoning is worth spelling out:

- **The WAL must not live in the auto-loaded context file.** Every session would pay tokens for old execution logs, and the entry point gets diluted exactly when it should stay sharp. A WAL nobody compacts away is just noise with a storage bill.
- **One journal file per plan or session**, e.g. `docs/worklog/2026-07-08-per-request-store.md`. Not auto-loaded; Prompt 1 names it explicitly.
- **`CLAUDE.md` holds only commands and pointers.** Mine is 48 lines: project description, how to run and verify, the hard pointer to `POST_MORTEM.md`.
- **Archive the journal after compaction.** Its value has been extracted; git keeps the raw material if you ever need it.
- **Tag sessions by work type.** `[feature]`, `[refactor]`, `[redesign]`, `[deploy]`, `[debug]`, `[mixed]` in the section header. The guardrails and pitfalls are type-agnostic (a rule born in a redesign binds a refactor just the same), but tags make future compaction of the post-mortem itself much easier.

## Honest limitations

- **The post-mortem grows.** Mine is ~300 lines after five sessions. At some point old session narratives need compaction of their own: keep the guardrails and pitfalls, collapse the story. Compaction is never finished; it's a maintenance activity, in databases and here.
- **Rules can over-fit.** A workaround for one library version can calcify into false doctrine. The numbered format helps: rules are easy to find and repeal.
- **It's discipline-dependent.** Skip the distill step twice and the knowledge from those sessions is gone. The cost is real: a good distillation pass takes a few minutes of review.

## Steal it

The whole system is the three prompts above plus one pointer line. Nothing is specific to Claude Code except the `CLAUDE.md` filename; Cursor rules, Windsurf rules, or a plain `AGENTS.md` work the same way.

1. Put the hard pointer on the first line of your agent's entry-point file.
2. Planned work: [Prompt 1](#phase-1-run-log-one-item-at-a-time) to start the run, [Prompt 2](#phase-2-compaction) when the plan is done.
3. Everything else: [Prompt 3](#case-2-a-spontaneous-session) at the end of the session, before you close it.

Start on an existing project today: run Prompt 3 at the end of your next session, and you'll have your first guardrails by tonight. Five sessions from now, your agent will be citing them back to you.

---

*This is part 1 of a build-in-public series. The project this memory system grew on, a full-stack GraphQL store (Next.js 13 + Keystone 6 + PostgreSQL) running in production for $0/month, is what the next parts dissect: the architecture, the deployment, the ISR + live supplier API mechanics, and the full detective story behind Case 1's state-sharing bug. Every guardrail quoted above was earned building it.*

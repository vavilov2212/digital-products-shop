---
title: "Run → Log → Distill: a self-improving memory for AI-assisted development"
published: false
description: "My AI coding agent kept repeating its own mistakes between sessions. So I gave it a two-level memory: an append-only work journal plus a distilled rulebook, maintained by three prompts across the full lifecycle of a task."
tags: ai, llm, productivity, webdev
series: "A GraphQL store in production for $0/month"
# TODO before publishing: cover image; decide repo visibility (links to POST_MORTEM_REFACTOR.md
# assume a public repo). This is part 1 of the series - the store it references is built
# in the following parts.
---

Every AI coding session starts with amnesia.

The agent that spent two hours yesterday tracking down a nasty state-sharing bug will happily reintroduce the same bug today, in the same codebase, with the same confidence. The context window ends, the session closes, and everything it *learned* (as opposed to everything it *wrote*) evaporates. The code survives; the reasons don't.

I've been building a full-stack GraphQL store (Next.js + Keystone 6 + PostgreSQL, the rest of this series) almost entirely through AI-assisted sessions with Claude Code. Somewhere along the way I stopped treating the amnesia as inevitable and made the workflow **self-improving**: the agent keeps a journal while it works, and every unit of work ends by distilling that journal into rules the next session is required to read before writing code.

I call the loop **Run → Log → Distill**. It's three prompts and two kinds of markdown files, covering the full lifecycle of a task: planned work, the execution grind, and the messy unplanned sessions. Five intense sessions on this store produced **19 hard architectural rules and 15 documented pitfalls with repair guides**, and I can watch the agent cite them back to me in code comments.

## The problem: chat history is not knowledge

Most AI coding setups already have *some* persistent context. Claude Code reads `CLAUDE.md`, Cursor has rules files, and so on. But in practice these files hold static facts: how to run the dev server, where the tests live, what the folder structure means.

The valuable stuff is different in kind. It's things like:

- *why* a refactor was done, so the next session doesn't undo it;
- which innocent-looking pattern caused a production bug, and the exact command that diagnoses it;
- which corners were deliberately cut, so they're revisited instead of rediscovered.

That knowledge is generated during sessions: in the debugging back-and-forth, in the failed attempts, in the "oh, THAT's why" moments. And it lives exactly where it dies: in the transcript. Nobody (human or agent) rereads transcripts.

The fix is the same one engineering teams invented for themselves long ago: **work logs, post-mortems and runbooks**. The twist is making the agent write them, about its own work, while the context is still in the window.

## Two kinds of memory

The design insight that makes the system work is that "memory" is two different things, and they want different containers:

- **Episodic memory: the work journal.** An append-only log written *during* execution. Cheap to write, ordered, full of raw detail: what was just done, what worked, what broke. High volume, low density, disposable after processing.
- **Semantic memory: the rulebook.** A distilled document written at *boundaries* (end of a plan, end of a session). Small, deduplicated, imperative, optimized for being read at the start of every future session. This is the project's case law.

If you've built storage engines, you already know this shape: the journal is a **write-ahead log**, the rulebook is what **compaction** produces. Databases figured out decades ago that you need both, and that neither can do the other's job. A WAL you never compact grows unbounded and nobody reads it; a compacted store without a WAL loses everything that happened between checkpoints.

Concretely, in my projects:

- The journal is an append-only markdown file per plan or session (more on *where* it lives in the best-practices section, because I got this wrong the first time).
- The rulebook is `POST_MORTEM_REFACTOR.md`: architectural decisions with their *why*, numbered Production Guardrails, pitfalls with repair guides, and a ledger of consciously deferred tech debt.
- `CLAUDE.md` (the file the agent auto-loads every session) stays thin: commands, structure, and one hard pointer as its first line:

> 👉 **IMPORTANT: Before writing any new code, adding features, or refactoring, you MUST first read `POST_MORTEM_REFACTOR.md` and strictly follow the architectural rules and Production Guardrails recorded there.**

That pointer is what turns a passive knowledge file into an active one. Without it, the accumulated experience is documentation the agent *may* stumble upon. With it, reading the project's memory becomes a precondition for writing code.

## The lifecycle: three prompts

The system grew across two projects (a structural refactoring of a Flutter app, then this store), and it settled into three prompts that cover the whole lifecycle. Full generic versions of all three are at the end of the article.

### Phase 0: a plan with a dependency graph

For planned work I don't start from a prompt at all. I use the [Superpowers](https://github.com/obra/superpowers) plugin for Claude Code, a community skill library that forces a structured brainstorm → design → implementation-plan pipeline before any code is written. The output that matters here is a plan whose appendix contains a **task dependency graph**: which items block which, and which are independent "quick wins".

That graph is not bureaucracy. It's what makes strictly iterative execution possible: the agent always knows what one atomic, unblocked item looks like.

### Phase 1: Run → Log, one item at a time

The first prompt turns the plan into an execution loop. For every plan item the agent must:

1. **[Maker]** Write or change the code for that one isolated item. One item per step, no batching.
2. **[Verifier]** Run the verify command (tests, build) and confirm nothing broke.
3. **[Distill]** Pause and append an entry to the work journal.
4. **Report and wait.** A short summary to me, then an explicit approval gate before the next item.

The journal entry follows five fixed criteria:

1. **[Verified Facts]** Which item is done, which files changed.
2. **[What Worked]** Successful patterns worth repeating.
3. **[Distilled Rules]** Provisional rules the *next steps* must respect (imports, DI, state management).
4. **[Pitfalls & What to Avoid]** Errors and conflicts hit on this item, and how they were resolved.
5. **[What's Next]** The next atomic task and its prerequisites.

Two details carry most of the weight. The journal is written **immediately after verification**, while the dead ends are still in the context window; and only *verified* facts get in (tests green, build passing). That second rule is what makes the journal a work log rather than a transcript: the agent records what it *proved*, not what it *tried*.

The approval gates matter too. They keep the human in the loop at item granularity, which is exactly where an agent quietly going off the rails is still cheap to catch.

### Phase 2: Distill, melting the journal into law

When the plan is done, the second prompt runs a total distillation. The agent rereads the whole journal and melts it down into the rulebook:

1. **Final architecture**, described with its reasons, so a future session doesn't "simplify" the code back into the bug it was restructured to fix.
2. **Production Guardrails**: rules phrased as hard standards, numbered so they can be cited. Not "prefer avoiding X" but "X is FORBIDDEN; do Y."
3. **Pitfalls & troubleshooting**: every trap, with symptom, root cause, and the exact commands that diagnose it.
4. **Future backlog**: the honest ledger of what was deferred.

Then it verifies `CLAUDE.md` is still a clean entry point (description, commands, the hard pointer) and archives the journal. The WAL has been compacted; the raw log is no longer needed.

### The spontaneous mode: distilling sessions that had no plan

Run → Log → Distill as described assumes a plan. But a lot of real work is the opposite: the "quick fix" that turns into a refactor, the deploy that turns into a debugging saga. Those sessions generate the *most* valuable knowledge precisely because nothing about them was predicted. In my experience, the plan never predicts the OpenSSL segfault.

For those, the third prompt runs at session end. It differs from Phase 2 in one important way: there is no journal to melt, so it works directly from the session context (the conversation, the diff, the bugs solved) and *integrates* the experience into the existing rulebook instead of creating one from scratch.

It also closes with a deliberate ask: *summarize which rules and pitfalls you just committed to memory.* That forces the agent to rank what it learned and gives me a 30-second review of what just entered long-term memory. The human stays editor-in-chief of the rulebook.

## What distilled knowledge actually looks like

Abstract descriptions undersell this, so here are real entries from the store project, born from real incidents.

**A guardrail** (from the session where one user's error appeared for *every* user, because a module-level object was shared across requests):

> **1. It is FORBIDDEN to declare a mutable module-level object in server components / server actions.** A module in Next.js initializes once per process: such an object is shared between ALL requests and ALL users. Any per-request state must be created inside the component function.

**Another** (from the session where a flaky third-party API took the whole storefront down):

> **4. External APIs (the B2B supplier and any future ones) are best-effort only.** Synchronization with an external source must never sit on the render path. The rule: `try { sync } catch { log }`, then serve data from our own DB. A user must never see "Something went wrong" because of someone else's API.

**A pitfall, with its repair guide** (from the deploy that failed with the most generic error a platform can produce):

> **3.12 "Container failed to start on PORT=8080", which was actually a segfault.** Prisma's musl engines are linked against OpenSSL 1.1; `node:20-alpine` ships OpenSSL 3; the query engine SIGSEGVs exactly at the TLS handshake with the production database. Migrations still work (separate process!), local runs are green (local Postgres has no TLS!). **Diagnosis:** run the same image locally with the production `DATABASE_URL` and read the full stderr. **Fix:** `node:20-slim`. **Lesson:** "works on my machine" must include production-mode TLS.

One session later, that lesson had been generalized into guardrail 18: *any image that will talk TLS to a database in production must be tested against a TLS database before deploy.* That's the compounding step: incidents become rules, not just war stories.

And here's my favorite evidence that the loop closes. This comment was written by the agent, unprompted, in a later session:

```ts
// Pure DB read: the supplier sync is NOT called here — pages are statically
// cached (ISR), so external APIs must stay off the render path (Guardrail 4,
// tech-debt #9). Sync runs on demand via POST /api/sync-supplier.
export async function getProducts() {
```

The agent is **citing the project's own case law** while writing new code. That's the moment this stopped feeling like note-taking and started feeling like a system.

## Best practices: where the journal lives

Confession first: the original version of my iterative prompt told the agent to keep the work journal **inside `CLAUDE.md`**. That's why the final prompt had a "clean up `CLAUDE.md`" step at all. The cleanup step was a symptom of the journal living in the wrong place.

The problem: the agent auto-loads `CLAUDE.md` into context at the start of *every* session. A raw work journal in there means every future session pays tokens for old execution logs, and the entry point gets diluted exactly when it should stay sharp. What I'd recommend (and what the prompts at the end of this article do):

- **The journal is a separate append-only file per plan or session**, e.g. `docs/worklog/2026-07-09-supplier-sync.md`. Not auto-loaded; the iterative prompt names it explicitly.
- **`CLAUDE.md` holds only commands and pointers.** Project description, how to run and verify, the hard pointer to the rulebook. Mine is 48 lines.
- **Only verified facts enter the journal.** Tests green, build passing. This is the line between a work log and a chat transcript.
- **Distill at boundaries.** Micro-log after each item, while the context is hot; full melt at the end of the plan or session. Reconstructing insights next morning from a diff loses exactly the part that matters: the *why*.
- **Archive the journal after distillation.** Its value has been extracted; git keeps the history if you ever need the raw material.

## Why it works (and where it doesn't)

A few mechanics I believe are load-bearing, having watched them across sessions:

- **Rules are imperative and numbered.** Agents follow "FORBIDDEN / MUST" far more reliably than "prefer / consider". Numbers make rules citable, by the agent in comments and by me in reviews ("this violates guardrail 3").
- **Pitfalls carry commands, not just prose.** "Check the middleware locale resolution" is a suggestion; `curl -s -D - -H "Accept-Language: ru" <url> | grep x-next-locale` is a tool the next session can run in ten seconds.
- **The human reviews the distillate.** I read every summary and occasionally veto a rule that over-generalizes a one-off. A self-improving system with no editor drifts into superstition.

Honest limitations, same spirit:

- **The rulebook grows.** Mine is ~300 lines after five sessions. At some point old session narratives need compaction of their own (keep the guardrails and pitfalls, collapse the story). Compaction is never finished; it's a maintenance activity.
- **Rules can over-fit.** A workaround for one library version can calcify into false doctrine. The numbered format helps: rules are easy to find and repeal.
- **It's discipline-dependent.** Skip the distill step twice and the knowledge from those sessions is gone. The cost is real: a good distillation pass takes a few minutes of review.

## Steal it: all three prompts

Everything below is tool-agnostic. Nothing here is specific to Claude Code except the `CLAUDE.md` filename; Cursor rules, Windsurf rules, or a plain `AGENTS.md` work the same way. These are generic English versions of the prompts I actually run (originally in Russian, born in a Flutter refactor; replace `<verify command>` with your own: `npm test`, `flutter test`, `cargo check`, ...).

**Prompt 1: start of a planned run** (assumes a written plan with a task dependency graph):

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
   c) [Distill] Pause and update the work journal, recording status.
   d) The step is complete. Send me a short report and wait for my
      approval before moving to the next item.

### JOURNAL FORMAT:
After each completed item, append an entry to the journal, strictly
following these 5 criteria:
1. [Verified Facts] Which item is done, which files changed.
2. [What Worked] Successful patterns and approaches.
3. [Distilled Rules] Provisional rules the next steps must respect
   (imports, dependency injection, state management).
4. [Pitfalls & What to Avoid] Compilation errors, dependency conflicts
   or bugs you hit, and how you worked around them.
5. [What's Next] The next atomic task from the plan and its
   prerequisites.

Start with the "Quick Wins" items. What is your first concrete task?
Describe what exactly you are about to change in the code.
```

**Prompt 2: end of a planned run** (the full melt):

```text
We have fully completed the plan! All tests pass. Our final task is a
total distillation of the experience, to capitalize it for the long
term.

Melt the work journal (docs/worklog/<date>-<plan-name>.md) down into a
fundamental architecture document, and make sure `CLAUDE.md` remains a
clean entry point. Do not limit yourself to 5-7 bullet points: lay out
every important technical insight and rule, with no length limit.

Perform two actions, strictly in this order:

### ACTION 1: Create or extend `POST_MORTEM_REFACTOR.md`
Record the codebase's Book of Law in the project root:
1. FINAL ARCHITECTURE: describe the resulting structure in detail and
   justify it (module boundaries, dependency injection, state
   management layers, design system usage).
2. PRODUCTION GUARDRAILS: the full set of code-writing rules (imports,
   where mutable state is categorically forbidden, localization rules,
   etc.). Phrase them as hard standards; justify every rule.
3. PITFALLS & TROUBLESHOOTING: a detailed list of every trap we hit,
   with a repair guide for each in case it recurs.
4. FUTURE BACKLOG: an honest description of deferred tech debt and
   areas needing further work (untested zones, future migrations).

### ACTION 2: Verify the entry point `CLAUDE.md`
Remove any temporary statuses, logs, or plan steps that leaked into
`CLAUDE.md`. It must contain ONLY:
1. A short project description.
2. Basic commands (test, codegen, build).
3. This hard pointer on the first line:
"👉 IMPORTANT: Before writing any new code, adding features, or
refactoring, you MUST first read POST_MORTEM_REFACTOR.md and strictly
follow the architectural rules and Production Guardrails recorded
there."

Apply the changes, archive the work journal, and show me the structure
of the resulting POST_MORTEM_REFACTOR.md.
```

**Prompt 3: end of a spontaneous session** (no plan, no journal; works from session context and integrates into the existing rulebook):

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

### ACTION 1: Extend/update the file `POST_MORTEM_REFACTOR.md`
Find or create `POST_MORTEM_REFACTOR.md` in the project root. Carefully
integrate this session's experience into it, organized into these
blocks:
1. [Architectural changes]: What exactly did we change in the structure
   of the codebase and why (which files we split, which dependencies we
   rewrote, which patterns we applied).
2. [Production Guardrails]: Which new rules for writing code, imports,
   state management, or the design system crystallized out of today's
   changes. Phrase them as hard standards that must not be violated.
3. [Lessons & Pitfalls]: Which non-obvious bugs, compilation errors, or
   library conflicts did we hit today? Why did they happen and how did
   we solve them? Write a detailed repair guide in case they recur.
4. [Residual tech debt]: What loose ends did we leave? What from
   today's work needs to be finished, refactored, or covered with tests
   in future sessions.

### ACTION 2: Refresh the entry point `CLAUDE.md`
Make sure `CLAUDE.md` in the project root is clean of process logs,
contains only current build/test commands, and has this hard pointer on
its first line:
"👉 IMPORTANT: Before writing any new code, adding features, or
refactoring, you MUST first read POST_MORTEM_REFACTOR.md and strictly
follow the architectural rules and Production Guardrails recorded
there."

Do the analysis, update the files, and give me a short summary: which
key rules and pitfalls from this session did you just commit to memory.
```

Start on an existing project today: run Prompt 3 at the end of your next session, and you'll have your first guardrails by tonight. Five sessions from now, your agent will be citing them back to you.

---

*This is part 1 of a build-in-public series. The project this memory system grew on, a full-stack GraphQL store (Next.js 13 + Keystone 6 + PostgreSQL) running in production for $0/month, is what the next parts dissect: the architecture, the deployment, the ISR + live supplier API mechanics, and a state-management detective story. Every guardrail quoted above was earned building it.*

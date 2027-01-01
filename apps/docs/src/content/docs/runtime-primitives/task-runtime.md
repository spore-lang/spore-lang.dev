---
title: Task execution and Driver
description: See how pure Task trees and Machine state machines cross into ~> execution via task.run, Driver callbacks, Ticket identity, scoped cancellation, and uninterruptible cleanup.
sidebar:
  order: 5
---

Spore keeps concurrency descriptions completely pure (`->`) and concentrates actual I/O dispatch, polling, waiting, and cancellation at one runtime boundary: `task.run` and `task.Driver`. See the [`task` module reference](/reference/stdlib/task/), [`S-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-task), and [`D-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-task) for full rule details.

## Pure `Task` descriptions vs. `~>` execution

The `task` module splits describing concurrent work from running it:

| Layer | Arrow | Main types and constructors | What happens |
| --- | --- | --- | --- |
| **Pure description** | `->` | `Task[Req, Reply, A]`, `Cleanup[Req, Reply]`, `Machine[S, Event, Cmd]`, `task { ... }`, `await` | Constructs a finite inductive tree of requests and continuations without side effects; can be tested and simulated purely (`Machine.simulate`) |
| **Runtime boundary** | `~>` | `Driver[Req, Reply]`, `Ticket[Req, Reply]`, `task.run`, `task.run_machine` | Allocates tickets, submits requests to a host or test driver, waits for completions, and drives cancellation and cleanup |

`task { ... }` and `await` desugar left to right into `Task.bind` and `Task.done`, checking that `await` never crosses closure boundaries, type annotations, `when` predicates, match guards, or `decreases` clauses. Because `Task[Req, Reply, A]` is strictly well-founded inductive data, unbounded loops in pure code cannot build infinite `Task` trees; instead, long-running programs express state transitions with a pure `Machine` and hand the unbounded loop to `task.run_machine`.

## The `Driver[Req, Reply]` contract

A `Driver[Req, Reply]` supplies five `~>` operations linking the shared Spore executor to a platform event loop or deterministic test harness:

```spore
pub type@<u, v> Driver[Req: Type@<u>, Reply: Req -> Type@<v>] {
    pub field submit: Ticket[Req, Reply] ~> Unit;
    pub field submit_cleanup: Ticket[Req, Reply] ~> Unit;
    pub field poll: () ~> Poll[Req, Reply];
    pub field wait_any: () ~> Poll[Req, Reply];
    pub field cancel: (ticket: Ticket[Req, Reply]) ~> CancelOutcome[Req, Reply, ticket.request];
}
```

Each callback has a narrow runtime contract:

- **`submit` vs. `submit_cleanup`**: both non-blocking submissions retain their issued `Ticket`, while `submit_cleanup` handles `Cleanup.Step` requests that the host must complete without cancellation.
- **`poll` vs. `wait_any`**: `poll()` returns either `Poll.Pending {}` or `Poll.Ready { completed }`. `wait_any()` may suspend execution, and returning `Poll.Pending {}` from `wait_any()` is a driver error.
- **`cancel(ticket)`**: returns `CancelOutcome.Cancelled {}` if cancelled before committing, or `CancelOutcome.AlreadyCompleted { reply }` if the host had already produced `reply: Reply(ticket.request)`.

## `Ticket` identity and single-consumption rights

Before dispatching any normal step, resource acquisition, or cleanup step, the shared executor issues a fresh `Ticket[Req, Reply]` holding `request: Req` and a private submission ID. User code can copy a ticket and compare identities with `ticket.same(other)`, while `Ticket` construction from raw integers is forbidden.

Each ticket carries a single completion right:

- Completions arriving via `poll()`, `wait_any()`, or cancellation must carry a live ticket bound to the active run and a dependent reply typed as `Reply(ticket.request)`.
- Duplicate, stale, or cross-run tickets are rejected as driver errors.
- If a completion arrives for another branch while the executor is running cleanup, the executor consumes that ticket at once and buffers the reply in arrival order until cleanup finishes, ensuring it is neither cancelled twice nor dispatched out of order.

## Scoped ownership, `Bracket`, `Race`, and `All`

At the `~>` boundary, `task.run(driver, entry)` enforces structured concurrency guarantees:

1. **Parent scope responsibility**: a parent scope cannot deliver a result until all child submissions (including child processes started for a submission) have finished or confirmed cancellation and completed cleanup. Cancelling, copying a ticket, or discarding a value never detaches work into the background.
2. **Atomic `Bracket { acquire, use, release, next }`**: the executor submits `acquire` via `driver.submit`. Once acquisition commits—even inside a cancellation race where `cancel` returns `CancelOutcome.AlreadyCompleted { reply }`—the executor registers `release(reply)` immediately, skips `use` and `next` if cancelled, and executes `release(reply)` uninterruptibly via `driver.submit_cleanup` in strict LIFO order across nested brackets.
3. **`Race { left, right, next }`**: the executor steps `left` first; if `left` finishes immediately, `right` is never submitted. Once both are pending, whichever completes its branch (including its own cleanup) wins, the losing branch is cancelled and cleaned up to completion, and only then does `next(winner)` run.
4. **`All { items, next }`**: steps every item in input order to submit initial pending requests before collecting replies, preserves input order in `next(results)`, and cancels all unfinished branches upon outer cancellation before returning.

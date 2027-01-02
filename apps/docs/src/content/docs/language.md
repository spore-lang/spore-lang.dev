---
title: Learn Spore
description: Build a seedling counter with records, pattern matching and lists. Check what each entry means before adding mutable state.
sidebar:
  order: 2
---

In [Getting Started](/getting-started/), `grow(41)` gave us `42`. Suppose a nursery has already counted 41 seedlings. Another seedling arrives, then a full tray with two rows of four. How many seedlings should go on the inventory sheet?

Each Spore block below is a **complete program**. Save the first as `tally.sp` in an empty directory. At each step, replace the whole file and run:

```bash
spore check tally.sp
spore run tally.sp
```

## Name the steps in a calculation

```spore
fn grow(n: Int) -> Int { n + 1 }

fn main() -> Int {
    let after_one = grow(41);
    let in_tray = 2 * 4;
    after_one + in_tray
}
```

The result is `50`. Read `fn grow(n: Int) -> Int` as a function named `grow` that takes an integer `n` and returns an integer. The `->` promises a pure computation that terminates: `grow` uses its input without reading or changing mutable state. `main` takes no arguments. For a standalone file like this, `spore run` displays its result.

`let` gives a value a local name. End each binding with `;` and leave the last expression without one: its value is the result of the block. `after_one` still means `42` after the addition.

## Describe a tray with a record

The numbers in `2 * 4` need labels. A **record** groups the two measurements, and a **refinement** rules out negative measurements.

```spore
static Count = Int when (self >= 0);

type Tray {
    pub field rows: Count;
    pub field per_row: Count;
}

fn size(t: Tray) -> Int { t.rows.value * t.per_row.value }

fn main() -> Int {
    let small = Tray { rows: 2, per_row: 4 };
    42 + size(small)
}
```

`static` gives the refined type a name. In `when (self >= 0)`, `self` stands for the integer being checked. The compiler can verify `2` and `4` directly. `pub` lets code outside `Tray` use its fields. `t.rows` is a `Count`, and `.value` gives us the underlying `Int` for multiplication.

Try `rows: 0` and then `rows: -1`. Zero is allowed, so the first run gives `42`. The second edit fails at check time: there’s no evidence that `-1 >= 0`. The refinement applies to the two fields, not to every `Int` in the program. In particular, `size` still returns `Int`.

## Match a single seedling or a full tray

A tray needs dimensions. A single seedling doesn’t. Use `cases` to define an **enum** whose variants carry just the data they need.

```spore
static Count = Int when (self >= 0);

type Tray {
    pub field rows: Count;
    pub field per_row: Count;
}

fn size(t: Tray) -> Int { t.rows.value * t.per_row.value }

type Entry {
    cases {
        Single;
        Full { pub field tray: Tray; }
    }
}

fn step(n: Int, entry: Entry) -> Int {
    match entry {
        Entry.Single {} => n + 1,
        Entry.Full { tray: let t } => n + size(t),
    }
}

fn single_adds_one(n: Int) -> (step(n, Entry.Single {}) ~= n + 1) {
    refl(n + 1)
}

fn main() -> Int {
    let small = Tray { rows: 2, per_row: 4 };
    let after_one = step(41, Entry.Single {});
    step(after_one, Entry.Full { tray: small })
}
```

The result is still `50`. In `main`, `tray: small` fills a field. In the `match`, `tray: let t` gives that field a name local to the branch. Keep the `let` when introducing a name in a pattern, and keep the `{}` even on a variant with no fields. Both branches must return an `Int`, and the match must cover every variant.

`single_adds_one` brings back the proof from `grow`. Its result type depends on `n`: for **every** starting count, a single entry adds exactly one. The checker unfolds `step` and picks the `Single` branch without knowing `n`. Both sides of `~=` are now `n + 1`, so `refl(n + 1)` proves the equality.

Change only the `Single` branch to `n + 2`. The function still returns an integer, but the proof fails. Restore `n + 1`. Would the proof catch a mistake in the `Full` branch? It never examines a full tray, so we’ll test that case next.

## Process a list of entries

One more seedling arrives after the tray. Instead of writing a third call to `step`, put all three entries in a list and pass `step` itself to `List.fold_left`.

```spore
static Count = Int when (self >= 0);

type Tray {
    pub field rows: Count;
    pub field per_row: Count;
}

fn size(t: Tray) -> Int { t.rows.value * t.per_row.value }

type Entry {
    cases {
        Single;
        Full { pub field tray: Tray; }
    }
}

fn step(n: Int, entry: Entry) -> Int {
    match entry {
        Entry.Single {} => n + 1,
        Entry.Full { tray: let t } => n + size(t),
    }
}

fn single_adds_one(n: Int) -> (step(n, Entry.Single {}) ~= n + 1) {
    refl(n + 1)
}

fn tally(start: Int, entries: List[Entry]) -> Int {
    List.fold_left[Entry, Int](step, start, entries)
}

fn test_empty() -> Bool { tally(41, []) == 41 }

fn test_tray() -> Bool {
    let small = Tray { rows: 2, per_row: 4 };
    tally(0, [Entry.Full { tray: small }]) == 8
}

fn main() -> Int {
    let small = Tray { rows: 2, per_row: 4 };
    tally(41, [Entry.Single {}, Entry.Full { tray: small }, Entry.Single {}])
}
```

`List` is generic: `List[Entry]` holds entries, just as `List[Int]` holds integers. The brackets in `List.fold_left[Entry, Int]` supply two type arguments: the element type and the running total’s type. The parentheses supply values: a function, a starting total and a list. `List` comes from `builtin`, which loads automatically.

Trace `main` from left to right. `step` takes the current total first and the next entry second. The total goes from `41` to `42`, then `50`, then `51`. With `[]` there’s no step to take, so the starting total comes back unchanged.

Run `spore test tally.sp`. Each pure `test_` function takes no arguments and must return `true` to pass. Here `==` compares two integers for a particular input and returns a `Bool`. By contrast, `~=` forms a type that needs a proof. Try changing `*` to `+` in `size`: `check` still succeeds, but `test_tray` fails because two plus four is six. Restore `*` before continuing.

## Keep the running total between deliveries

If you have all the entries, the pure `tally` is enough. Suppose instead that two deliveries arrive separately and must update the same counter. Keep the calculation pure and let a small runtime function read and write the counter.

```spore
static Count = Int when (self >= 0);

type Tray {
    pub field rows: Count;
    pub field per_row: Count;
}

fn size(t: Tray) -> Int { t.rows.value * t.per_row.value }

type Entry {
    cases {
        Single;
        Full { pub field tray: Tray; }
    }
}

fn step(n: Int, entry: Entry) -> Int {
    match entry {
        Entry.Single {} => n + 1,
        Entry.Full { tray: let t } => n + size(t),
    }
}

fn single_adds_one(n: Int) -> (step(n, Entry.Single {}) ~= n + 1) {
    refl(n + 1)
}

fn tally(start: Int, entries: List[Entry]) -> Int {
    List.fold_left[Entry, Int](step, start, entries)
}

fn test_empty() -> Bool { tally(41, []) == 41 }

fn test_tray() -> Bool {
    let small = Tray { rows: 2, per_row: 4 };
    tally(0, [Entry.Full { tray: small }]) == 8
}

fn receive(counter: Ref[Int], entries: List[Entry]) ~> Unit {
    let before = Ref.get(counter);
    Ref.set(counter, tally(before, entries))
}

fn main() ~> Int {
    let counter = Ref.new(41);
    let small = Tray { rows: 2, per_row: 4 };
    receive(counter, [Entry.Single {}, Entry.Full { tray: small }]);
    receive(counter, [Entry.Single {}]);
    Ref.get(counter)
}
```

`Ref.new` creates a mutable cell. The name `counter` always refers to that same cell, but `Ref.set` changes its contents. The first call to `receive` stores `50`. The second reads that value and stores `51`, which `main` returns. The cell lasts only for this run.

`receive` returns `Unit` because its job is to update the cell. The runtime arrow `~>` permits that effect. A runtime function can call a pure one, so `receive` can call `tally`. Try changing only `receive` to `->`: the compiler reports `purity_mismatch` because even reading a mutable cell is a runtime operation.

## Try another delivery

Restore `~>`. Add a third call to `receive` with two full trays of three rows and five seedlings per row. Predict the result, then run the program. You should get `81`. Write a pure `test_two_trays` that starts at zero and checks that `tally` returns `30` for that delivery.

- [Use the tools](/tooling/) to inspect diagnostics and format your file.
- Look up `List.fold_left` and `Ref` in the [standard library](/reference/stdlib/).
- Flatten precondition checks with [guard and return](/reference/control-exit/).
- Try `ByteBuffer` in alpha.6 and send four bytes with `basic-cli` in [Byte buffers, snapshots and binary output](/reference/memory-and-bytes/).
- [Build an application](/applications/) to take input from outside the program.

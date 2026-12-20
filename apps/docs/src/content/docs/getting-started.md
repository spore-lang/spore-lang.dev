---
title: Getting Started
description: Check a Spore proof from source and see why it fails when you change the function body.
sidebar:
  order: 2
---

## Build from source

To check the proof from the [homepage](https://spore-lang.dev/), use the compiler on the main branch. You need Git and Rust 1.95 or later. You don’t need Agda.

```bash
git clone https://github.com/spore-lang/spore.git
cd spore
cargo run --locked -p spore -- check examples/grow.sp
cargo run --locked -p spore -- run examples/grow.sp
```

The program prints `42`. That tells you `grow(41)` worked. Does `grow` add exactly one to *every* integer?

## Read the proof

Open `examples/grow.sp`:

```text
fn grow(n: Int) -> Int { n + 1 }

fn grows_by_one(n: Int)
    -> (grow(n) ~= n + 1) {
    refl(n + 1)
}

fn main() -> Int { grow(41) }
```

The signature of `grow` says only that it takes an integer and returns an integer. The result type of `grows_by_one` states what must hold for every input: `grow(n) ~= n + 1`. Here `~=` means equality.

When the compiler unfolds `grow(n)`, both sides become `n + 1`. Now `refl(n + 1)` proves that this value equals itself.

## Change the implementation, keep the proof

On the first line only, change `n + 1` to `n + 2`. Check the file again:

```bash
cargo run --locked -p spore -- check examples/grow.sp
```

`grow` still returns an integer, but the compiler reports `type_mismatch` at `refl(n + 1)`. The proof would now have to show that `n + 2 ~= n + 1`.

Next, replace `n + 2` with `@{}` on the first line. This leaves a hole for an unfinished expression. The compiler knows it needs an integer here, but reports `unsolved_hole` and won’t run the program. Put `n + 1` back to make the check pass.

## Try two more changes

Suppose `n` counts seeds. A packet can be empty, and its contents can change. Append these lines to `examples/grow.sp` and run `check` again:

```text
static Count = Int when (self >= 0);
static received: Count = 0;

fn count(box: Ref[Int]) ~> Int {
    Ref.get(box)
}
```

Try each edit separately. Predict the result before opening the answer.

<details>
<summary>Can you replace <code>0</code> in <code>received</code> with <code>-1</code>?</summary>

No. `when (self >= 0)` restricts `Count` to nonnegative integers. Zero satisfies that condition, but `-1` does not. The compiler reports `missing_evidence`.

</details>

<details>
<summary>Can you give <code>count</code> the same arrow as <code>grow</code>?</summary>

No. The `->` in `grow` promises a pure computation. The contents of `box` can change between reads, so `Ref.get` needs the runtime arrow `~>`. With `->`, the compiler reports `purity_mismatch`.

</details>

## Install the CLI

To install the same compiler from the checkout, run:

```bash
cargo install --path crates/spore --locked
```

[Version 0.0.3 on PyPI](https://pypi.org/project/spore-lang/0.0.3/) predates this proof syntax. For the older CLI, use:

```bash
uv tool install spore-lang
spore --version
```

You can also use `pipx`:

```bash
pipx install spore-lang
```

## Current entry points

- The public homepage lives at [spore-lang.dev](https://spore-lang.dev).
- The language implementation lives in [spore-lang/spore](https://github.com/spore-lang/spore).
- Proposals, roadmap work, and process documents live in [spore-lang/spore-evolution](https://github.com/spore-lang/spore-evolution).
- The [language specification](https://github.com/spore-lang/spore-spec) includes conformance cases and formal models.

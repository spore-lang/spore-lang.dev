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

`check` verifies the whole file, including the proof in `grows_by_one`. `run` prints `42`. Change only the body of `grow` to `n + 2` and repeat the check. The result is still an integer, but the original equality no longer holds.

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

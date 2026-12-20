---
title: Spore Docs
description: Write programs, specifications, and proofs in Spore. Learn what the compiler checks and what the Agda models establish.
template: splash
hero:
  tagline: Write programs, specifications, and proofs in one language.
  actions:
    - text: Getting Started
      link: /getting-started/
      icon: right-arrow
    - text: Visit spore-lang.dev
      link: https://spore-lang.dev
      icon: external
      variant: minimal
sidebar:
  order: 1
---

Spore is a dependently typed programming language. In [`grow.sp`](https://github.com/spore-lang/spore/blob/main/examples/grow.sp), `grow` adds one to an integer. A second function, `grows_by_one`, states that property in its return type and proves it in its body. The Spore compiler checks both functions. You don’t need Agda.

Follow Getting Started to check the proof from source. Then change `n + 1` to `n + 2` in `grow` to see why the original proof fails.

For the language rules themselves, see the [Spore specification](https://github.com/spore-lang/spore-spec) and its [formal models](https://github.com/spore-lang/spore-spec/tree/main/proofs). Language designers use Agda to prove properties of those models.

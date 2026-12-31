---
title: Implementation and verification
description: Match examples to your Spore version and distinguish program proofs from proofs about the language.
sidebar:
  order: 4
---

## Which version am I using?

Run `spore --version` and choose the corresponding tag in [Spore releases](https://github.com/spore-lang/spore/releases). Use examples and platform dependencies from the same tag. The [development branch](https://github.com/spore-lang/spore) can contain changes that are not in a release.

## What does a successful check establish?

In [Getting Started](/getting-started/), running the program gives one answer: `grow(41)` is `42`. Checking `grows_by_one` establishes the equation for every integer. If someone changes the equation along with the function, the compiler checks the new claim. Review both sides of the change.

You don't need Agda to write or check Spore programs. The [Agda proofs](https://github.com/spore-lang/spore-spec/tree/main/proofs) establish properties of models of the core language and runtime. The [conformance suite](https://github.com/spore-lang/spore/tree/main/tools/conformance) compares selected compiler behavior with the specification. Neither is an end-to-end proof of the Rust compiler or runtime.

See [verification results and assumptions](https://github.com/spore-lang/spore/blob/main/docs/verification.md). To report a discrepancy, include the version, command, smallest reproducer and expected result in a [compiler issue](https://github.com/spore-lang/spore/issues).

---
title: Reference
description: Find the API for your installed compiler, look up language rules and check what Spore verifies.
sidebar:
  label: Overview
  order: 3
---

## Look up a library function

[Browse the standard library](/reference/stdlib/) by module, or look up a declaration in your installed compiler. These commands work offline.

```sh
spore doc List.fold_left_append
spore doc -f html -o stdlib.html
```

The [streaming UTF-8 decoder](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/formats/text/src/utf8.sp) uses this list theorem to show that splitting a byte stream across two reads leaves the decoder in the same state as one read.

## Find the right source

- [Runtime primitives (~>)](/runtime-primitives/): understand the `~>` boundary, `Ref`, `HostHandle`, `extern fn`, and `task.run`.
- [Architecture comparisons with Roc and other languages](/runtime-primitives/design-comparisons/): compare Spore's runtime boundary, stackless tasks, Platforms, and host ABI direction against Roc and peer languages.
- [Implementation and verification](/reference/implementation-status/): distinguish the release, compiler and formal model.
- [Subtype relations](/reference/subtype-relations/): read an inheritance declaration and follow a specialized method.
- [Cyclic types and recursive graphs](/reference/cyclic-types/): declare explicit `cyclic type` data, construct safe graphs with `rec { ... }`, and reclaim cycles via SCC reference counting.
- [Docstrings and translations](/reference/docstrings-i18n/): document a public definition and keep translations current.
- [Early exit with guard and return](/reference/control-exit/): flatten precondition checks, return from control positions, and preserve proofs.
- [Memory model and ByteArray](/reference/memory-and-bytes/): separate `Ref` and `HostHandle` effects from pure copy-on-write `ByteArray` and `bytes` codecs.
- [Language specification](https://github.com/spore-lang/spore-spec): check the rule or conformance case that defines expected behavior.
- [Language comparisons](https://github.com/spore-lang/spore#how-spore-compares): compare how seven languages express requirements.
- [Design history](https://github.com/spore-lang/spore/blob/main/EVOLUTION.md): follow changes in direction and the reasons behind them.

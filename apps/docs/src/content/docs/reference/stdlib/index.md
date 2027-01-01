---
title: Standard library
description: Pick a Spore module, look up a signature and follow it to the implementation in the matching release.
sidebar:
  label: Overview
  order: 1
---

## Pick a module

| When you need… | Open | In your file |
| --- | --- | --- |
| Integers, strings, lists, mutable cells or equality proofs | [builtin](/reference/stdlib/builtin/) | Already in scope |
| A specific bit width or overflow behavior | [numeric](/reference/stdlib/numeric/) | `import numeric;` |
| Byte paths, directory entries and filesystem errors | [os](/reference/stdlib/os/) | `import os;` |
| Requests, cancellation, cleanup or a task driver | [task](/reference/stdlib/task/) | `import task;` |

An import makes names available. It doesn't grant access to a directory or start a task. See [platforms and host permissions](/platforms/) for the runtime side.

## Read a signature

Search for `List.fold_left` in **builtin**. The reference shows the full name, `builtin.List.fold_left`, above the declaration. Select the signature to open its source at the tagged line. In a program you can omit the preloaded module name:

```spore
fn digit(n: Int, x: Int) -> Int { 10 * n + x }

fn main() -> Int {
    List.fold_left[Int, Int](digit, 0, [1, 2, 3])
}
```

Save this as `digits.sp` and run `spore run digits.sp`. The first type argument describes each element. The second describes the accumulator, which goes from `0` to `1`, `12` and finally `123`. Swapping the callback's arguments still type-checks here because both are integers. Try it and see why their order matters.

## Match your installed version

The online reference uses the compiler release shown on each module page. During the preview, even signatures can change. For example, in alpha.6, `Str.scalars` returns `List[Scalar]`, not a list of integers. Use `Scalar.to_int` when you need a code point.

To check your local version, use `spore --version` and `spore doc List.fold_left`. To save the whole reference for offline use, run `spore doc -f html -o stdlib.html`. See [docstrings and translations](/reference/docstrings-i18n/) to contribute a correction.

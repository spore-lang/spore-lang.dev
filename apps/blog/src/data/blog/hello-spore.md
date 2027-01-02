---
title: "Hello, Spore: Programs, Specifications, and Proofs in One Language"
author: "Spore Team"
pubDatetime: 2027-01-02T12:00:00+08:00
featured: true
draft: false
tags: ["Spore", "Dependent Types", "Verification", "Preview"]
description: "Introducing Spore: Rust-like syntax, machine-checked dependent proofs, cubical paths, explicit purity boundaries, and typed holes in one language."
---

If you like Rust's readable syntax, Lean's machine-checked proofs, and Agda's dependent types, you might enjoy Spore.

**In Spore, programs, specifications, and proofs live in the same dependently typed language.** When you—or a coding agent—change an implementation, the compiler checks the proof against the original contract without shelling out to an external proof assistant.

## One file, one language

Here is [`grow.sp`](https://github.com/spore-lang/spore/blob/main/examples/grow.sp) in full:

```spore
fn grow(n: Int) -> Int { n + 1 }

fn grows_by_one(n: Int) -> (grow(n) ~= n + 1) { refl(n + 1) }

fn main() -> Int { grow(41) }
```

The signature of `grow` says only that it takes an integer and returns an integer. The second function, `grows_by_one`, states what must hold for **every integer** `n` in its return type: `grow(n) ~= n + 1`. Checking the file unfolds `grow(n)` on the left and sees `n + 1 ~= n + 1`, so `refl(n + 1)` checks.

Now try breaking only the body of `grow`:

- Change `n + 1` to `n + 2` and run `spore check grow.sp`. `grow` still returns an `Int`, yet the compiler rejects the file with `type_mismatch` at `grows_by_one`.
- Replace the body with `@{}` (an explicit typed hole). Checking stops with `unsolved_hole`, emits a structured [`HoleReport`](https://github.com/spore-lang/spore/blob/main/docs/hole-report.md) with `spore check --json grow.sp`, and lets you or an agent verify a candidate expression offline without editing the file (`spore check-fill grow.sp --hole ID --expr 'n + 1'`).

Notice one boundary right away: the compiler verifies the specification you wrote, not whether you weakened `grows_by_one` to `grow(n) ~= grow(n)`. Keeping signatures and laws fixed while only filling `@{}` is the core discipline behind Spore's workflow.

## Beyond toy arithmetic: streaming UTF-8 invariance

Proofs are most useful when they rule out subtle boundary bugs that point tests miss. In our [streaming UTF-8 decoder](https://github.com/spore-lang/spore/blob/main/examples/formats/text/src/utf8.sp), `chunks` states and proves that splitting any byte stream into two reads `a` and `b` leaves the decoder in the exact same state as reading `List.append(a, b)` at once:

```spore
pub fn chunks(state: Decoder, a: List[os.Byte], b: List[os.Byte]) -> (
    feed(state, List.append[os.Byte](a, b)) ~= feed(feed(state, a), b)
) { List.fold_left_append[os.Byte, Decoder](step, state, a, b) }
```

`chunks` is an ordinary Spore function whose proof calls a standard-library theorem about folding over lists. Notice what it establishes—and what it does not:

- It **rules out** any bug caused by splitting a multi-byte scalar across read boundaries, for every state and every pair of byte lists.
- It does **not** prove by itself that `step` accepts the exact RFC 3629 byte ranges; we complement it with [differential tests](https://github.com/spore-lang/spore/blob/main/examples/applications.md#utf-8-check) across real 4 KiB read boundaries.

## Five design choices that work together

1. **Explicit purity and capability-scoped Platforms (`->` vs. `~>`).** Pure, terminating functions use `->` and can run inside types and proofs. Effectful functions (mutable `Ref`, general recursion, host I/O) use `~>`, while higher-order code can inherit callback purity via `-[p]->`. An application chooses a `Platform` in `spore.toml`, and `spore audit` inspects required host capabilities without running the program—eliminating the need for a Rust-style borrow checker inside the core language ([comparison with Rust](https://spore-lang.dev/compare/rust/)).
2. **Refinements (`when`) and erased compile-time evidence.** Types like `Int when (self >= 0)` carry proof obligations checked at compile time and erased before execution, so laws and witnesses cost zero runtime memory.
3. **Identity proofs (`~=`) alongside cubical paths (`~~`).** Spore supports both propositional equality (`~=`) and interval-bound cubical paths (`~~`, `Path`) with function extensionality. We keep the line explicit between what runs in the compiler today (`~=` and path primitives) and the Cartesian filling and `Glue` models studied in [Agda](https://github.com/spore-lang/spore-spec/tree/main/proofs) ([comparison with Agda](https://spore-lang.dev/compare/agda/)).
4. **First-class typed holes (`@{}`) for humans and agents.** Instead of failing silently or guessing, unfinished terms expose a typed goal, local bindings, and snapshot ID (`HoleReport`) over CLI JSON and `spore-lsp`.
5. **Native binaries and standalone WebAssembly.** `spore build` compiles checked programs (after erasing proofs) via Cranelift to self-contained native executables, while `sporec build --wasm` and `--wasm-batch` emit import-free WebAssembly modules for pure scalar and SIMD-batched workloads.

## What is (and is not) verified today

Spore is an experimental **research preview** (`0.0.1-alpha.6`), and we want its verification boundary to stay crystal clear:

- **Program claims:** `spore check` verifies proofs written in `.sp` files directly inside the compiler.
- **Language metatheory:** [spore-spec](https://github.com/spore-lang/spore-spec) models the pure core calculus (`Consistency.agda`), `Ref` transport, structured task cancellation (`zero-leaks`), and Cartesian/cubical properties in `--safe` Agda.
- **Implementation conformance:** A [conformance suite](https://github.com/spore-lang/spore/blob/main/tools/conformance/README.md) compares compiler observations against specification cases.
- **Current boundary:** There is **no end-to-end soundness proof of the Rust compiler or runtime**; see [What is verified?](https://github.com/spore-lang/spore/blob/main/docs/verification.md) for exact assumptions and open questions.

Prebuilt binaries currently target Apple Silicon macOS and Linux (`x86_64` / `aarch64`). Windows and Intel Mac users can run and verify Spore immediately in the browser without installing anything.

## Try Spore and join the discussion

- **Try online in your browser:** [Spore Playground](https://spore-lang.dev/playground/)
- **Install locally:** `curl -fsSL https://spore-lang.dev/install.sh | sh` ([Getting Started](https://docs.spore-lang.dev/getting-started/))
- **Compare with 8 peer languages:** [Rust, Lean 4, Agda, F*, Rattle, Roc, Koka, and MoonBit](https://spore-lang.dev/compare/)
- **Questions, type theory, and feedback:** [GitHub Discussions](https://github.com/spore-lang/spore/discussions) · [Source repository](https://github.com/spore-lang/spore)

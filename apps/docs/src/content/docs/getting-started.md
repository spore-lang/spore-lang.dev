---
title: Getting Started
description: Install Spore, run a complete example and test what happens when its proof no longer holds.
sidebar:
  order: 1
---

## Install Spore

The [0.0.1-alpha.6 preview](https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.6) provides binaries for Apple Silicon Macs and Linux on x86_64 or ARM64. Pick one installation method.

### With the official installer

The official entry point resolves the latest release (falling back to the latest preview before the first stable release), then runs that release’s installer. The installer verifies the archive’s SHA-256 checksum before installing the CLI and language server in `~/.local/bin`. Add that directory to your `PATH` if needed.

```bash
curl -fsSL https://spore-lang.dev/install.sh | sh
```

To pin this preview release instead of tracking the latest one, pass `?v=` or set `SPORE_VERSION=0.0.1-alpha.6`:

```bash
curl -fsSL 'https://spore-lang.dev/install.sh?v=0.0.1-alpha.6' | sh
```

You can also [download the archive for your platform](https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.6), verify it against `SHA256SUMS`, extract it and add its `bin` directory to `PATH`.

### With uv

If you prefer [uv](https://docs.astral.sh/uv/getting-started/installation/), install the CLI in an isolated tool environment. The Python package calls this same release `0.0.1a6`.

```bash
uv tool install --python 3.13 spore-lang==0.0.1a6
```

If uv reports that its tool directory is missing from `PATH`, run `uv tool update-shell` and open a new terminal.

Run `spore --version` to see what you installed. The unpinned script may install a newer release. If you use a coding agent, select **Copy agent prompt** on the [homepage](https://spore-lang.dev/). The prompt covers installation, the project’s [Spore skill](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/skills/spore) and this example.

## Download and run the example

Start in an empty directory. The first command saves the complete [example](https://raw.githubusercontent.com/spore-lang/spore/v0.0.1-alpha.6/examples/grow.sp) as `grow.sp`. If you already downloaded it from the homepage, open its directory and skip the first command.

```bash
curl -fsSLO https://raw.githubusercontent.com/spore-lang/spore/v0.0.1-alpha.6/examples/grow.sp
spore check grow.sp
spore run grow.sp
```

The program prints `42`. That tells you `grow(41)` worked. Does `grow` add exactly one to *every* integer?

## Read the proof

Open `grow.sp`:

```spore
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
spore check grow.sp
```

`grow` still returns an integer, but the compiler reports `type_mismatch` at `refl(n + 1)`. The proof would now have to show that `n + 2 ~= n + 1`.

Next, replace `n + 2` with `@{}` on the first line. This leaves a hole for an unfinished expression. The compiler knows it needs an integer here, but reports `unsolved_hole` and won’t run the program. Put `n + 1` back to make the check pass.

## Try two more changes

Suppose `n` counts seeds. A packet can be empty, and its contents can change. Append these lines to `grow.sp` and run `check` again:

```spore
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

## Next steps

- [Learn the language](/language/) with complete programs you can change and check.
- [Integers and rationals](/integers-and-rationals/) constructs `Z` and `Rat` from `Nat` and proves equivalence and group laws.
- [Set up your editor and fix a failing proof](/tooling/) or [browse the standard library](/reference/stdlib/).
- [Build an application](/applications/) with tests, a lockfile and a native executable.
- [Build a platform](/platforms/) to provide I/O and inspect which host operations an application needs.
- [Implementation and verification](/reference/implementation-status/) explains what the compiler checks and where Agda fits in.

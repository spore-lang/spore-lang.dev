---
title: Tools and troubleshooting
description: Format and check Spore code, connect your editor and review a proposed fix without changing the original proof.
---

Start with a clean copy of [grow.sp](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/grow.sp) from [Getting started](/getting-started/). Use Spore `0.0.1-alpha.6` and run the commands from the file’s directory. Keep `grows_by_one` and `main` unchanged throughout.

## Format the file and watch for changes

Remove the spaces around `+` in `grow` and save. Preview the formatting change, then write it back:

```bash
spore format --diff grow.sp
spore format grow.sp
spore check grow.sp
spore watch grow.sp
```

Both `--diff` and `--check` leave the file alone and exit nonzero if it needs formatting. Use `spore format --check grow.sp` in CI when you only need a pass or fail. If the formatter reports a syntax error, fix that first.

`spore check` verifies types, purity and proofs without running `main`. Leave `watch` running in a terminal. It performs the same check at startup and whenever a `.sp` file changes in the watched directory. Changes to `spore.toml` or `spore.lock` alone won’t trigger a check. Run `spore check` at the project root after those edits.

## Connect your editor

1. The [native archive](/getting-started/) includes `spore-lsp`; the uv tool package does not. Compare `spore --version` and `spore-lsp --version` and use binaries from the same release.
2. In your editor’s Language Server Protocol (LSP) client, associate `*.sp` with Spore. Set the server command to `spore-lsp`, the argument to `--stdio` and the transport to standard input/output. If the editor can’t find the server, use the full path from `command -v spore-lsp`.
3. Reopen `grow.sp`. In `main`, use **Go to definition** on `grow` to jump to the first function. You can also hover over a name or format the document.

The [language server](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/crates/spore-lsp) sees unsaved edits in the document and its open sibling imports. If its diagnostics disagree with the terminal, save all files. For an [application](/applications/), check the project directory or `spore.toml` with the CLI to include dependencies and the platform contract.

## Trace a failed proof to its cause

Change only the body of `grow` to `n + 2` and save. Look for `type_mismatch` at `refl(n + 1)`. The location tells you **where the proof failed**, not necessarily what to edit. Expand `grow(n)` in the promised equality: `n + 2 ~= n + 1` no longer holds. Restore `n + 1` and save to clear the error.

For other diagnostics, compare the [language rules](/language/) with the called function’s [standard library signature](/reference/stdlib/):

- `purity_mismatch`: if a pure function reads a `Ref`, move the read into a runtime caller and pass the value into the pure function.
- `missing_evidence`: if a value must be nonnegative, check that condition before passing it on. Check and use the same value, not two separate reads.

Now leave the implementation unfinished and save:

```spore
fn grow(n: Int) -> Int { @{} }
```

Hover over `@{}`. The goal is `Int` and `n: Int` is in scope. No quick fix appears here: returning `n` would break `grows_by_one`. The server checks a suggestion before offering it and never applies it automatically. Stop `watch` with Ctrl+C.

## Preview a fix without writing it

Save the diagnostic in a new file. A nonzero exit is expected because `@{}` is an error.

```bash
spore check --json grow.sp > report.json
```

Open `report.json`. Find `unsolved_hole` in `diagnostics` and confirm that `primary_span` points to the `@{}` in `grow`. Checking stops at the first error. If another error came first, fix it and regenerate the report. An inference request (`_`) never gets a hole ID.

Extract the ID with `jq`, or copy `hole.id` into the shell variable `id` yourself. Try each candidate separately:

```bash
id=$(jq -er '.diagnostics[] | select(.hole.schema_version == 1 and .hole.definition == "grow") | .hole.id' report.json)
spore check-fill grow.sp --hole "$id" --expr 'n + 2'
spore check-fill grow.sp --hole "$id" --expr 'n + 1'
```

The first proposal fails the original proof. The second returns one JSON edit. Verify that it replaces only the hole in `grow.sp` with `(n + 1)`. Neither command writes the source, runs tests or fetches dependencies.

Use the same compiler, target and `--script` mode for `check` and `check-fill`. For a project, pass the project directory to both commands, not an individual source file. You can fill a hole in a top-level function body like `grow`, but not in a signature or a `test_*` definition. The entire target must pass, so another unfinished hole blocks the edit. See [HoleReport and editing limits](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/docs/hole-report.md) for details.

## Review an AI assistant’s proposal

If you use an assistant, share the [Spore skill](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/skills/spore) and the goal, local bindings and law. For example:

> Suggest one expression for `@{}` in `grow`. Keep the signature, purity, law, proof and tests fixed. Don’t edit files or add axioms. If the goal is impossible, explain the conflict.

Keep your original source and ID. Preview the expression yourself as above. **The ID detects stale input. It doesn’t authorize a write.** If it’s stale, inspect what changed before starting over. Don’t accept a replacement ID from the assistant.

Only after approving the exact edit, pause other writers, including editor autosave, and apply it once:

```bash
spore check-fill grow.sp --hole "$id" --expr 'n + 1' --apply
spore check grow.sp
spore run grow.sp
```

Reload the file and inspect the change. The program should print `42`. For a project, recheck the whole project and run its tests. A passing check only establishes the requirements you actually wrote.

---
title: Docstrings and i18n
description: Follow builtin.symm from its English docstring to a Chinese translation and see when the reader falls back to English.
sidebar:
  order: 6
---

Move `builtin.symm` down ten lines and its Chinese translation follows it. Change the English explanation and readers see English again until someone reviews the translation.

Spore uses the **full public name and declaration kind** within a package to find the translation. A **source digest** records which version the translator reviewed.

## Read the same function in two languages

`builtin.symm` takes a proof `p: a ~= b` and returns a proof of `b ~= a`. The signature stays the same in both languages. Notice how the two descriptions present the input and output in a different order.

| Language | Description |
| --- | --- |
| English (source) | Reverses an identity proof, deriving `b ~= a` from `a ~= b`. |
| Simplified Chinese | 反转同一证明的方向，从 `a ~= b` 得到 `b ~= a`。 |

The standard library reference defaults to English. Use `-l zh-Hans` for Simplified Chinese. If you have a `spore-spec` checkout, run these commands at its root after `mise install` and `mise run setup`.

```bash
uv run --frozen spore-spec docs builtin.symm
uv run --frozen spore-spec docs builtin.symm -l zh-Hans
uv run --frozen spore-spec docs -f html -o stdlib.html
```

Open `stdlib.html` to search offline. When you switch languages, the manual keeps the current declaration open and updates the search index.

## Choose a fallback language

For each `-l` preference, the tool tries the exact language tag and then parent tags that use a compatible writing system. It skips missing, outdated or invalid translations and falls back to English for that entry. The tool selects the description and any `@deprecated` notice together. It selects group titles separately.

- `-l zh-CN` can use `zh-Hans`.
- `-l zh-TW` looks for Traditional Chinese. With only Simplified Chinese available, it returns English.
- `-l zh-TW -l zh-Hans` explicitly allows Simplified Chinese as the next choice.

Use `--ui en` to keep interface labels in English. To see why a particular translation appeared, inspect `resolved_language`, `selection` and `skipped` in the JSON output.

```bash
uv run --frozen spore-spec docs builtin.symm -l zh-TW -l zh-Hans -f json
```

Here `selection` is `next_preference` and `resolved_language` is `zh-Hans`. The `skipped` list shows the three candidates the tool tried first (`zh-TW`, `zh-Hant-TW` and `zh-Hant`).

## Write the English docstring

Each standard library module and public declaration has an English docstring in its `.sp` file. Here is a shortened module with just the signature of `symm`.

```text
@doc.module("Operations on identity proofs.")

## Reverses an identity proof, deriving `b ~= a` from `a ~= b`.
pub fn@<u> symm[A: Type@<u>, a: A, b: A](p: a ~= b) -> (b ~= a);
```

`@doc.module` describes the file. A `##` block attaches to the declaration immediately below it. A blank line or an ordinary `#` comment breaks that connection. You can also write `@doc("…")`. Use only one form per declaration.

For longer Markdown, pass a block string to `@doc`. Place the attributes before `pub`. Each takes a string literal and adds documentation without changing how the program runs.

```text
@doc("""
    Constructs an identity proof using the module shorthand.

    Use `refl(a)` to refer to `Id.refl(a)`.
    """)
@doc.example("builtin-preloaded-names")
pub import builtin.Id.refl;
```

The whitespace before the closing quotes sets the indentation. Each nonblank line must start with that exact sequence of spaces and tabs. The parser removes this prefix (four spaces here) and keeps any extra indentation. Use at least three double quotes and match the count at both ends. Four quotes let you include a line starting with `"""`.

`@doc.example` points to a conformance case. The reference takes the program and its expected outcome from the case. A reference such as `builtin-mltt-computation#from_id` selects one binding. Reporting that an implementation passed requires separate evidence.

## Find the translation

The reader looks up `(stdlib, fn, builtin.symm)` using the package, declaration kind and full public name. That distinguishes `builtin.symm` from `cubical.symm` even though both are called `symm`. A re-export such as `builtin.refl` has its own entry, so it can explain the shorthand while sharing the signature of `builtin.Id.refl`.

`spec/stdlib/docs.toml` declares the source language, available translations and groups. The Simplified Chinese record lives in `spec/stdlib/locales/zh-Hans/builtin.toml`. The digest below is abbreviated.

```toml
format = 1
language = "zh-Hans"
module = "builtin"

[[entry]]
kind = "fn"
name = "builtin.symm"
based_on = "v1:sha256:…"
text = "反转同一证明的方向，从 `a ~= b` 得到 `b ~= a`。"
```

The Chinese sentence puts the premise first and keeps both inline expressions intact. Preserve inline code and link targets when translating. For fenced examples, keep each placeholder such as `{{code.1}}` on its own line in the original order. The reader restores the code from the source.

## Review a change

`based_on` records a digest of the English text, public interface, enclosing declarations, re-export target and referenced examples. The tool recomputes it for each entry when it builds the reference.

| Edit | Effect on the Chinese entry |
| --- | --- |
| Move `symm` or reformat its signature | The translation stays `current`. |
| Change the description or a parameter type | The same entry becomes `outdated`. The reader skips it. |
| Rename `symm` | The old entry becomes `orphaned`. The new name needs a translation. |

Before editing the source, save a snapshot for comparison.

```bash
uv run --frozen spore-spec docs -f review -o before.json
```

After editing, compare the two versions.

```bash
uv run --frozen spore-spec docs -f review --baseline before.json -o changes.json
```

Find `items["fn:builtin.symm"]` in `changes.json`. Read `changes`, compare the translation with `template`, then update the prose and copy the full `based_on` from that same item. A digest cannot tell whether the translation is accurate. If an implementation change affects behavior, update the English docstring and examples too.

```bash
uv run --frozen spore-spec check
uv run --frozen spore-spec docs -f report -l zh-Hans --strict
```

The first command checks source documentation and translation structure. The second requires complete Simplified Chinese coverage, including module descriptions and group titles. The English update can pass the first check while a translation awaits review. Once the translator updates the text and its digest, `-l zh-Hans` shows the Chinese description again.

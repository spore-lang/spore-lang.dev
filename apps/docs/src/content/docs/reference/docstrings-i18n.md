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

The [language specification](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#文档注释) defines the syntax for docstrings. The [Spore repository](https://github.com/spore-lang/spore) provides the standard library and `spore doc`. From its root, build the CLI with Rust 1.95 or later. These commands use that binary directly to avoid picking up an older installation.

The reference defaults to English. Use `-l zh-Hans` for Simplified Chinese and `-f html` to generate an offline manual with all available languages.

```bash
cargo build --locked -p spore
./target/debug/spore doc builtin.symm
./target/debug/spore doc builtin.symm -l zh-Hans
./target/debug/spore doc -f html -o stdlib.html
```

Open `stdlib.html` to search offline. When you switch languages, the manual keeps the current declaration open and updates the search index.

## Choose a fallback language

For each `-l` preference, the tool tries the exact language tag and then parent tags that use a compatible writing system. It skips missing, outdated or invalid translations and falls back to English for that entry. The tool selects the description and any `@deprecated` notice together. It selects group titles separately.

- `-l zh-CN` can use `zh-Hans`.
- `-l zh-TW` looks for Traditional Chinese. With only Simplified Chinese available, it returns English.
- `-l zh-TW -l zh-Hans` explicitly allows Simplified Chinese as the next choice.

Use `--ui en` to keep interface labels in English. To see why a particular translation appeared, inspect `resolved_language`, `selection` and `skipped` in the JSON output.

```bash
./target/debug/spore doc builtin.symm -l zh-TW -l zh-Hans -f json
```

In `entries["builtin.symm"]`, `selection` is `next_preference` and `resolved_language` is `zh-Hans`. The `skipped` list shows the three candidates the tool tried first (`zh-TW`, `zh-Hant-TW` and `zh-Hant`).

## Write the English docstring

The standard library keeps English docstrings in its `.sp` files. This example shortens the module description and keeps the full definition of `symm` from [`builtin.sp`](https://github.com/spore-lang/spore/blob/main/stdlib/builtin.sp).

```spore
@doc.module("Operations on identity proofs.")

## Reverses an identity proof, deriving `b ~= a` from `a ~= b`.
pub fn@<u> symm[A: Type@<u>, a: A, b: A](p: a ~= b) -> (b ~= a) {
    transport[A, a, b](x => x ~= a, p, Id.refl(a))
}
```

`@doc.module` describes the file. A `##` block attaches to the declaration immediately below it. A blank line or an ordinary `#` comment breaks that connection. You can also write `@doc("…")`. Use only one form per declaration.

For longer Markdown, pass a block string to `@doc`. Place the attributes before `pub`. Each takes a string literal. Here `refl` is a transparent alias for `Id.refl` with documentation on its own `static` declaration.

```spore
@doc("""
    Constructs an identity proof using the module shorthand.
    This transparent alias unfolds to `Id.refl` at the selected universe level.
    """)
@doc.example("builtin-preloaded-names")
pub static@<u> refl = Id.refl@<u>;
```

The whitespace before the closing quotes sets the indentation. Each nonblank line must start with that exact sequence of spaces and tabs. The parser removes this prefix (four spaces here) and keeps any extra indentation. Use at least three double quotes and match the count at both ends. Four quotes let you include a line starting with `"""`.

`@doc.example` points to a conformance case. By default, the reference reads the program and expected outcome from the standard library’s bundled `examples.json`. A reference such as `builtin-mltt-computation#from_id` selects one binding. Reporting that an implementation passed requires separate evidence.

## Find the translation

The reader looks up `(stdlib, fn, builtin.symm)` using the package, declaration kind and full public name. Full names distinguish `builtin.Path` from `os.Path` even though both have the short name `Path`.

[`stdlib/docs.toml`](https://github.com/spore-lang/spore/blob/main/stdlib/docs.toml) declares the source language, available translations and groups. This record comes from [`stdlib/locales/zh-Hans/builtin.toml`](https://github.com/spore-lang/spore/blob/main/stdlib/locales/zh-Hans/builtin.toml). Use the digest from your own review when updating it.

```toml
format = 1
language = "zh-Hans"
module = "builtin"

[[entry]]
kind = "fn"
name = "builtin.symm"
based_on = "v1:sha256:dfd805c5522fe3f98696535a32f2782c764007d810c809a98d64a4cbae4620a4"
text = "反转同一证明的方向，从 `a ~= b` 得到 `b ~= a`。"
```

The Chinese sentence puts the premise first and keeps both inline expressions intact. Preserve inline code and link targets when translating. For fenced examples, keep each placeholder such as `{{code.1}}` on its own line in the original order. The reader restores the code from the source.

## Review a change

`based_on` records a digest of the English text, public interface, interfaces of enclosing declarations and referenced examples. The tool recomputes it for each entry when it builds the reference.

| Edit | Effect on the Chinese entry |
| --- | --- |
| Move `symm` or reformat its signature | The translation stays `current`. |
| Change the description or a parameter type | The same entry becomes `outdated`. The reader skips it. |
| Rename `symm` and update its group membership | The old entry becomes `orphaned`. The new name needs a translation. |

By default, `spore doc` reads the standard library built into the CLI. Use `--stdlib stdlib` throughout the review to read the source and translations from your working directory. Save a snapshot before editing.

```bash
./target/debug/spore doc --stdlib stdlib -f review -o before.json
```

Try editing the English description above `symm` in `stdlib/builtin.sp`, then compare it with the snapshot.

```bash
./target/debug/spore doc --stdlib stdlib -f review --baseline before.json -o changes.json
```

Find `items["fn:builtin.symm"]` in `changes.json`. Read `changes`, compare the translation with `template`, then update the prose and copy the full `based_on` from that same item. A digest cannot tell whether the translation is accurate. If an implementation change affects behavior, update the English docstring and examples too.

```bash
./target/debug/spore doc --stdlib stdlib --check
./target/debug/spore doc --stdlib stdlib -f report -l zh-Hans --strict
```

The `--check` command validates the structure of the documentation and translation files. A stale translation alone still passes. The `--strict` report also requires current translations for modules, declarations and group titles in the requested language. After just the English edit, the report marks `fn:builtin.symm` as `outdated` and the command exits with a nonzero status. Once you review the translation and update its text and digest, rerun both checks and read the local translation.

```bash
./target/debug/spore doc --stdlib stdlib builtin.symm -l zh-Hans
```

---
title: Byte buffers, snapshots and binary output
description: Write a fixed-width field, preserve a snapshot, and send four bytes to standard output with Spore alpha.6 and basic-cli.
sidebar:
  order: 7
---

In [Spore v0.0.1-alpha.6](https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.6), choose a representation based on who should see the next write.

| What you need | Use | What a reader sees |
| --- | --- | --- |
| A value to parse or prove properties about | `List[Byte]` | The same bytes on every read |
| A fixed-size region to fill or patch | `ByteBuffer` | Writes through every alias of the buffer |
| A stable copy of a range | `ByteBuffer.snapshot` | The bytes at the time of the snapshot |
| Output to a terminal or file | A platform operation | The bytes passed to the authorized provider |

`Byte` is an alias for `numeric.U8`. Use `0u8` and `255u8` for its two limits. Buffer operations use the runtime arrow `~>`. Pure functions can work on a snapshot with `->`.

## Patch a field and keep its old value

Save this as `buffers.sp`. The first byte is reserved. A four-byte little-endian field starts at offset 1, so writing `0x04030201u32` places `01 02 03 04` there. The function takes a snapshot before changing the first byte of that field through an alias.

```spore
import numeric;

fn patch(b: ByteBuffer) ~> (: Int, : Int) {
    let alias = b;
    let saved = ByteBuffer.snapshot(b, 1, 4);
    if ByteBuffer.write_u8(alias, 1, 9u8) {
        match (saved, ByteBuffer.read_u8(b, 1)) {
            (Option.Some { value: List.Item { value: let old, ... } },
                Option.Some { value: let now }) =>
                (numeric.U8.to_int(old), numeric.U8.to_int(now)),
            _ => (-1, -1),
        }
    } else { (-1, -1) }
}

fn main() ~> (: Int, : Int) {
    if Option.Some { value: let b } = ByteBuffer.new(6) {
        if ByteBuffer.write_u32_le(b, 1, 0x04030201u32) {
            patch(b)
        } else { (-1, -1) }
    } else { (-1, -1) }
}
```

Run `spore run --script buffers.sp`. The result is `(1, 9)`. The snapshot still starts with 1. Reading the original buffer returns 9.

- `ByteBuffer.new(n)` starts with `n` zero bytes. An invalid length or failed reservation returns `None`.
- `read_u8` reads one byte. The `read_u16_le`, `read_u32_be` and related operations accept unaligned offsets. Choose `_le` or `_be` for U16, U32, U64, F32 and F64. A read or snapshot outside the buffer returns `None`.
- `write_u8`, `write` with a `List[Byte]`, and the fixed-width writes return `false` without changing any byte if the whole range does not fit.

See the [buffer signatures](/reference/stdlib/builtin/#builtinbytebuffer) and [fixed-width conversions](/reference/stdlib/numeric/).

## Send a binary payload to stdout

Save this as `output.sp`. The script selects the `basic-cli` platform. Its `cli.write` operation accepts a byte list. The first argument selects the stream, with `false` for stdout. The launcher controls which provider can perform the write.

```spore
# /// script
# requires-spore = "=0.0.1-alpha.6"
# platform = "basic-cli"
#
# [dependencies]
# basic-cli = "=0.0.1-alpha.4"
# ///

import cli;

fn send(b: ByteBuffer) ~> Bool {
    if ByteBuffer.write_u32_le(b, 0, 0xff800100u32) {
        if Option.Some { value: let block } = ByteBuffer.snapshot(b, 0, 4) {
            cli.write(false, block)
        } else { false }
    } else { false }
}

fn main(args: List[Str]) ~> cli.Exit {
    if Option.Some { value: let b } = ByteBuffer.new(4) {
        if send(b) { cli.Exit.Success {} } else { cli.Exit.Failure {} }
    } else { cli.Exit.Failure {} }
}
```

```sh
spore sync --script output.sp
spore run --script output.sp | od -An -tx1
```

The first command creates `output.sp.lock`. The second displays `00 01 80 ff`. The zero byte is data, and the program adds no newline. For a longer payload, fill the buffer first and take one snapshot of the completed range.

## Which API is in my compiler?

Run `spore --version`. The examples above use alpha.6. [Compiler #372](https://github.com/spore-lang/spore/pull/372) and [specification #121](https://github.com/spore-lang/spore-spec/pull/121) propose replacing `ByteBuffer` with immutable `ByteArray` values. In that proposal, a slice is another array with offsets starting at zero. The `bytes` module reads and writes fixed-width values. Successful writes return a new array and leave earlier values intact. The platform byte channel still takes `List[Byte]`.

For a shared cell containing another kind of value, see [Ref](/runtime-primitives/ref/). For resources owned by a provider, see [HostHandle](/runtime-primitives/host-handle-and-extern/).

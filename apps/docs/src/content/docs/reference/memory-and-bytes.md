---
title: Memory model and ByteArray
description: Understand why Spore narrows runtime mutation primitives to Ref and HostHandle, and how pure ByteArray values update in place through reference counting.
sidebar:
  order: 7
---

Spore reclaims values deterministically through reference counting without a tracing garbage collector. Pure values stay under `->`, take part in compile-time reduction, and qualify for cubical `Path` (`~~`) operations, while shared mutable state and external resources stay behind `~>`.

## Two `~>` primitives for effects and resources

Every effectful primitive in the core library belongs to one of two orthogonal mechanisms:

| Construct | Arrow | Kan carrier | Sharing model | Intended role |
| --- | --- | --- | --- | --- |
| `Ref[A]` | `~>` | No | Shared mutable cell (`Rc`) | Explicitly shared in-language state |
| `HostHandle` | `~>` | No | Opaque platform resource token | OS files, timers, sockets, and handles |
| `ByteArray` + `bytes` | `->` | Yes | Value semantics with `RC == 1` COW | Binary protocols, framing, and codecs |

- **`Ref[A]`** provides `Ref.new`, `Ref.get`, and `Ref.set` for cases where distinct parts of a `~>` computation must observe updates through the same cell.
- **`HostHandle`** pairs with `HandleResult[A]` (`Ok` or `StaleHandle`) at platform boundaries so owner, generation, and liveness checks happen on every host call.
- Both `Ref[A]` and `HostHandle` are excluded from Kan carriers (`non_kan_carrier`), keeping heap aliasing and host lifetimes separated from pure equational reasoning and path transport.

Because binary byte buffers do not need observable aliasing between `~>` handles, Spore replaces the legacy mutable `ByteBuffer` with pure value-semantic `ByteArray`.

## Pure `ByteArray` with `RC == 1` in-place updates

`ByteArray` in `builtin` is a contiguous byte sequence whose operations (`new`, `from_list`, `length`, `get`, `set`, `write`, `slice`, `to_list`, `push`, `append`, `same`) all use the pure arrow `->`:

- Every update returns a fresh logical `Option[ByteArray]` or `ByteArray`, leaving all other live bindings and slices unchanged.
- Both compile-time normalization (`refl`) and both runtimes (`run --interpret` and native compilation) evaluate pure `ByteArray` expressions identically.
- At runtime, when an update (`set`, `write`, `push`, or `append`) receives a `ByteArray` whose backing buffer has reference count `1` (`RC == 1`), the runtime mutates the allocation in place without copying.
- Native codegen runs a backward liveness pass that moves parameters out of call frames (`Arg`), marks last-use arguments as moves (`Push` / `Copy`), and drops dead `Option` wrappers right after pattern field extraction (`Drop`) so chains of pure updates preserve `RC == 1`.
- Whole-buffer conversions via `ByteArray.slice(arr, 0, length)` and `ByteArray.to_list(arr)` share storage with compact `List[Byte]` values in `O(1)` time; writing through any surviving alias detaches on demand.

```spore
import numeric;

fn patch_header(buf: ByteArray, tag: Byte) -> Option[ByteArray] {
    match ByteArray.set(buf, 0, tag) {
        Option.None {} => Option[ByteArray].None {},
        Option.Some { value: let with_tag } => ByteArray.set(with_tag, 1, 1u8),
    }
}

static header_proof: (
    match ByteArray.new(2) {
        Option.None {} => false,
        Option.Some { value: let blank } => match patch_header(blank, 0x7fu8) {
            Option.None {} => false,
            Option.Some { value: let patched } =>
                match ByteArray.get(patched, 0) {
                    Option.Some { value: 0x7fu8 } => true,
                    _ => false,
                },
        },
    }
) ~= true = refl(true);

fn main() -> (: Option[Byte], : Option[Byte]) {
    match ByteArray.new(2) {
        Option.None {} => (Option[Byte].None {}, Option[Byte].None {}),
        Option.Some { value: let initial } => match patch_header(initial, 0x7fu8) {
            Option.None {} => (Option[Byte].None {}, Option[Byte].None {}),
            Option.Some { value: let updated } => (
                ByteArray.get(initial, 0),
                ByteArray.get(updated, 0),
            ),
        },
    }
}
```

Because `main` still uses `initial` in the returned pair, `updated` detaches on the first `set` while `patch_header`'s second `set` reuses `with_tag` in place, returning `(Option[Byte].Some { value: 0u8 }, Option[Byte].Some { value: 127u8 })`.

## Pure wire codecs in `bytes`

Import the standard `bytes` module (`import bytes;`) for unaligned little-endian (`_le`) and big-endian (`_be`) integer and IEEE 754 float codecs over `ByteArray`:

- **Unsigned integers**: `read_u16_le`, `write_u16_le`, `read_u16_be`, `write_u16_be`, `read_u32_le`, `write_u32_le`, `read_u32_be`, `write_u32_be`, `read_u64_le`, `write_u64_le`, `read_u64_be`, `write_u64_be`.
- **IEEE 754 floats**: `read_f32_le`, `write_f32_le`, `read_f32_be`, `write_f32_be`, `read_f64_le`, `write_f64_le`, `read_f64_be`, `write_f64_be`.

Every codec is a pure `pub open fn` layered over `ByteArray.slice`, `ByteArray.write`, and `numeric` byte/bit conversions, so static proofs unfold integer codecs (`U16`, `U32`, `U64`) cleanly (while IEEE 754 floats stay runtime-evaluated) and every out-of-bounds access returns `Option.None {}`:

```spore
import bytes;
import numeric;

fn write_packet(payload_len: numeric.U32, scale: numeric.F64) -> Option[ByteArray] {
    match ByteArray.new(12) {
        Option.None {} => Option[ByteArray].None {},
        Option.Some { value: let b0 } => match bytes.write_u32_le(b0, 0, payload_len) {
            Option.None {} => Option[ByteArray].None {},
            Option.Some { value: let b1 } => bytes.write_f64_be(b1, 4, scale),
        },
    }
}

static header_roundtrip_proof: (
    match ByteArray.new(4) {
        Option.None {} => false,
        Option.Some { value: let empty } => match bytes.write_u32_le(empty, 0, 256u32) {
            Option.None {} => false,
            Option.Some { value: let framed } =>
                match bytes.read_u32_le(framed, 0) {
                    Option.Some { value: 256u32 } => true,
                    _ => false,
                },
        },
    }
) ~= true = refl(true);

fn main() -> (: Option[numeric.U32], : Option[numeric.F64]) {
    match write_packet(256u32, 1.5f64) {
        Option.None {} => (Option[numeric.U32].None {}, Option[numeric.F64].None {}),
        Option.Some { value: let pkt } => (
            bytes.read_u32_le(pkt, 0),
            bytes.read_f64_be(pkt, 4),
        ),
    }
}
```

See the [standard library reference](/reference/stdlib/) for every signature, and the language specification on [purity (`S-purity`)](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity), [static `ByteArray` rules (`S-byte-array`)](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-byte-array), and [dynamic `ByteArray` semantics (`D-byte-array`)](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-byte-array).

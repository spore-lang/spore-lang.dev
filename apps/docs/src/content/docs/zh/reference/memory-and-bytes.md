---
title: 内存模型与字节数组
description: 了解 Spore 为何将运行时可变原语收敛为 Ref 与 HostHandle，以及纯函数 ByteArray 如何通过引用计数实现就地写时复制更新。
sidebar:
  order: 7
---

Spore 通过引用计数进行确定性内存回收，没有追踪式垃圾收集器。纯数据与纯函数沿着 `->` 流动，可参与编译期规约与立方路径（`~~`）运算；需要共享状态或外部宿主资源的操作则明确停留在 `~>` 边界内。

## 两个正交的 `~>` 运行时原语

核心库中所有依赖运行时效应的原语收敛为两个正交机制：

| 构造 | 箭头 | Kan 载体 | 共享语义 | 适用场景 |
| --- | --- | --- | --- | --- |
| `Ref[A]` | `~>` | 否 | 共享可变单元（`Rc`） | 显式共享的语言内可变状态 |
| `HostHandle` | `~>` | 否 | 不透明宿主资源令牌 | 文件、定时器、套接字等平台资源 |
| `ByteArray` + `bytes` | `->` | 是 | 值语义与 `RC == 1` 就地写时复制 | 二进制协议、帧封装与编解码 |

- **`Ref[A]`** 提供 `Ref.new`、`Ref.get` 和 `Ref.set`，供 `~>` 函数在不同的调用路径间共享和修改同一单元中的值。
- **`HostHandle`** 与 `HandleResult[A]`（`Ok` / `StaleHandle`）配合，在每次平台调用时检查宿主所有权、代际和存活状态。
- `Ref[A]` 与 `HostHandle` 均被排除在 Kan 载体之外（`non_kan_carrier`），防止可变别名和宿主生命周期泄漏进纯等式推理与路径运输。

由于二进制字节序列并不需要多别名共享写入，Spore 移除了旧版可变 `ByteBuffer`，代之以纯粹、具备值语义的 `ByteArray`。

## 纯值语义 `ByteArray` 与 `RC == 1` 就地更新

`builtin` 中的 `ByteArray` 是连续字节序列，其全部 11 个原语（`new`、`from_list`、`length`、`get`、`set`、`write`、`slice`、`to_list`、`push`、`append`、`same`）都使用纯箭头 `->`：

- 每次更新都会从语义上返回一个新的 `Option[ByteArray]` 或 `ByteArray`，绝不会影响其他仍存活的绑定或切片。
- 类型检查期间的编译期定义性规约（`refl`）与两种运行时（解释执行与原生编译）对 `ByteArray` 遵循同一语义。
- 运行时执行 `set`、`write`、`push` 或 `append` 时，若底层缓冲区的引用计数恰好为 `1`（`RC == 1`），便会直接就地修改原缓冲区而不产生复制。
- 原生代码生成会运行逆向活跃度分析与所有权下沉：在函数入口将参数移出调用帧（`Arg`）、对最后一次使用的局部变量改为移动语义传参（`Push` / `Copy`），并在模式提取字段后立即丢弃不再使用的外层 `Option` 包装记录（`Drop`），从而让链式更新和尾递归循环持续保持 `RC == 1`。
- 通过 `ByteArray.slice(arr, 0, length)` 与 `ByteArray.to_list(arr)` 提取整段字节列表时，与紧凑 `List[Byte]` 以 `O(1)` 共享同一底层存储；仅当旧值或切片仍然存活（`RC > 1`）且发生新写入时才会触发写时复制分离。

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

在这个程序里，`main` 在返回的二元组中保留了 `initial`，因此第一次 `set` 触发分离，而 `patch_header` 中的第二次 `set` 直接就地修改 `with_tag`，最终得到 `(Option[Byte].Some { value: 0u8 }, Option[Byte].Some { value: 127u8 })`。

## 标准库 `bytes` 的纯函数编解码器

导入标准库 `bytes`（`import bytes;`）即可在 `ByteArray` 上以小端序（`_le`）和大端序（`_be`）读写未对齐的定宽整数与 IEEE 754 浮点数：

- **无符号定宽整数**：`read_u16_le`、`write_u16_le`、`read_u16_be`、`write_u16_be`、`read_u32_le`、`write_u32_le`、`read_u32_be`、`write_u32_be`、`read_u64_le`、`write_u64_le`、`read_u64_be`、`write_u64_be`。
- **IEEE 754 浮点数**：`read_f32_le`、`write_f32_le`、`read_f32_be`、`write_f32_be`、`read_f64_le`、`write_f64_le`、`read_f64_be`、`write_f64_be`。

所有编解码函数都是组合 `ByteArray.slice`、`ByteArray.write` 与 `numeric` 位/字节原语的 `pub open fn` 定义，因此定宽整数编解码（`U16`、`U32`、`U64`）可在编译期直接展开证明（IEEE 754 浮点数则保持在运行时求值），且越界访问统一返回 `Option.None {}`：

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

更多函数签名请查看[标准库参考](/zh/reference/stdlib/)；形式化规则请参阅语言规范中的[纯度边界（`S-purity`）](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity)、[`ByteArray` 静态规则（`S-byte-array`）](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-byte-array)与[`ByteArray` 动态语义（`D-byte-array`）](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-byte-array)。

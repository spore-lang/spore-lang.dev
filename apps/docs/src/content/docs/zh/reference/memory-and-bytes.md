---
title: 字节缓冲区、快照与二进制输出
description: 使用 Spore alpha.6 和 basic-cli 写入定宽字段、保留快照，并向标准输出发送四个字节。
sidebar:
  order: 7
---

在 [Spore v0.0.1-alpha.6](https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.6) 中，选择字节表示时，先想清楚谁应该看到下一次写入。

| 需求 | 使用 | 读到的内容 |
| --- | --- | --- |
| 解析数据或证明性质 | `List[Byte]` | 每次读取的字节都相同 |
| 填充或修改固定大小的区域 | `ByteBuffer` | 通过任一别名写入后的内容 |
| 保留一段数据 | `ByteBuffer.snapshot` | 取快照时的字节 |
| 写入终端或文件 | 平台操作 | 交给获授权提供者的字节 |

`Byte` 是 `numeric.U8` 的别名，取值范围从 `0u8` 到 `255u8`。操作缓冲区的函数使用运行时箭头 `~>`。拿到快照后，就可以用纯函数 `->` 处理数据。

## 修改字段并保留原值

把下面的代码保存为 `buffers.sp`。第一个字节留空，从偏移 1 开始按小端序写入四字节字段。写入 `0x04030201u32` 后，这四个字节依次为 `01 02 03 04`。函数先取快照，再通过别名修改字段的第一个字节。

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

运行 `spore run --script buffers.sp` 得到 `(1, 9)`。快照的第一个字节仍是 1，从原缓冲区读到的值已经是 9。

- `ByteBuffer.new(n)` 创建包含 `n` 个零字节的缓冲区。长度无效或预留空间失败时返回 `None`。
- `read_u8` 读取单个字节。`read_u16_le`、`read_u32_be` 等定宽操作允许偏移不对齐。U16、U32、U64、F32 和 F64 均可用 `_le` 或 `_be` 选择端序。读取或取快照时，范围越界会返回 `None`。
- `write_u8`、接收 `List[Byte]` 的 `write` 和定宽写入都要求整个区域可写。越界时返回 `false`，所有字节保持原值。

完整签名见[缓冲区参考](/zh/reference/stdlib/builtin/#builtinbytebuffer)和[定宽类型转换](/zh/reference/stdlib/numeric/)。

## 向标准输出发送二进制数据

把下面的代码保存为 `output.sp`。脚本选择 `basic-cli` 平台。`cli.write` 接收字节列表，第一个参数选择输出流，`false` 表示标准输出。启动器决定由哪个提供者执行写入，并授予相应权限。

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

第一条命令生成 `output.sp.lock`，第二条命令显示 `00 01 80 ff`。其中的零字节会原样输出，程序不会追加换行符。处理较长的数据时，可以先填好缓冲区，再对完成的区间取一次快照。

## 我的编译器支持哪套接口？

用 `spore --version` 查看版本。上面的例子使用 alpha.6。[编译器 #372](https://github.com/spore-lang/spore/pull/372) 和[规范 #121](https://github.com/spore-lang/spore-spec/pull/121) 提议用不可变的 `ByteArray` 取代 `ByteBuffer`。在这套设计中，切片仍是数组，偏移从零算起。`bytes` 模块负责定宽读写，写入成功后返回新数组，旧值保持不变。平台字节通道仍接收 `List[Byte]`。

共享其他类型的可变值时可查阅 [Ref](/zh/runtime-primitives/ref/)。由提供者持有的资源见 [HostHandle](/zh/runtime-primitives/host-handle-and-extern/)。

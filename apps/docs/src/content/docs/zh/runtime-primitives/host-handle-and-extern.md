---
title: HostHandle 与 extern fn
description: 了解 pub extern fn 声明限制、跨界字节通道、HostHandle 不透明令牌与 HandleResult[A] 代次校验如何约束平台宿主交互。
sidebar:
  order: 4
---

Spore 程序中所有跨越进程内存边界的操作——标准输出、文件系统、定时器、网络套接字与子进程——都必须经由唯一通道进入：平台私有宿主模块顶层的 `pub extern fn`，配合宿主签发的不透明令牌 `HostHandle`。实际跑通控制台和宿主工程的步骤见 [开发平台](/platforms/)；本页聚焦 [`S-platform`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-platform) 与 [`G-extern`](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#g-extern) 的静态与运行时规则。

## `pub extern fn` 声明规则

在平台包的私有宿主模块内，外部操作只写签名、不写函数体：

```spore
pub extern fn write(text: Str) ~> Bool;
```

`extern` 是上下文关键字，在普通表达式与标识符中仍可作为名字使用；用作外部声明时则遵守严格约束：

- **仅限选定平台私有宿主模块顶层**：只有被 `[platform].host-module` 选中的私有宿主文件顶层允许声明 `pub extern fn`。在普通包或未选中的同名模块中写 `extern fn` 会被静态拒绝。
- **兼容隐式外部操作**：同一位置上不写函数体的 `pub fn ... ~>` 签名作为隐式外部操作继续保留，并与显式 `pub extern fn` 在链接和审计阶段共用同一声明身份。
- **单态 `~>` 签名**：必须携带显式参数类型列表、使用运行时箭头 `~>`（不能用 `->`）并以 `;` 结尾；禁止函数体、`open`、`decreases`、`static`、类型成员作用域或局部定义。
- **严禁注入纯逻辑**：外部操作不能引入纯函数、内核原语、编译期归约规则、公理或逻辑证明。

## 跨边界数据通道

无论是直接链接 Rust 宿主实现，还是绑定用纯 Spore 编写的 provider 模块，装配检查都会核对来源、目标协议、模块、操作名、可见性与完整签名。

跨过宿主边界的参数与结果只能使用受支持的普通数据与显式字节通道 `List[Byte]`（其中 `Byte` 即 `numeric.U8`）：

- 字节通道会按归约后的类型身份严格核对，拒绝传入 `List[Int]` 或用户同名仿制类型。
- 越界的字节字面量会在静态检查阶段拒绝。
- `Ref[A]`、函数闭包、`Task` 凭证以及内部宿主环境一律不得直接跨越外部函数边界。

## `HostHandle` 与代次检查

当宿主需要维护长生命周期资源（如已打开目录、计时器或缓冲槽位）时，会通过 `builtin.HostHandle` 发出不透明句柄（见 [builtin 标准库参考](/zh/reference/stdlib/builtin/)）：

```spore
pub primitive type HostHandle {}

pub type HandleResult[A: Type] {
    cases {
        Ok { pub field value: A; }
        StaleHandle;
    }
}
```

`HostHandle` 具有三项核心性质：

1. **只能由宿主签发**：用户源码不能用记录语法伪造（`HostHandle {}` 会被类型检查静态拒绝）。
2. **所有受句柄操作必须可失效**：接收 `HostHandle` 的私有宿主操作必须返回 `HandleResult[A]`（其中 `A` 是可跨界的普通数据）。即使宿主内部复用了同一个槽位编号，通过所有者、代次与存活检查，旧句柄再次调用时仍会安全返回 `HandleResult.StaleHandle`。
3. **非 Kan 载体但无环**：`HostHandle` 被排除在 Kan 载体之外（`non_kan_carrier`），不能用作 `Path` 运输目标；但它本身无环且不含闭包，因此可以放入 `Ref[HostHandle]` 中以便跟踪当前有效租约。

保存、复制或转移 `HostHandle` 并不能保证日后一定可用；每一次读写都由宿主重新核验当前租约是否仍旧有效。

## 静态审计与运行授权分离

`spore check` 在尚未绑定宿主实现时就能检查模块契约与类型签名，`spore audit` 则在不执行任何代码的前提下追踪依赖链路：

- **`logical` 路径** 追踪类型检查依赖的所有声明，包含会在运行前擦除的静态证明。
- **`runtime` 路径** 追踪入口点在运行时（`~>`）实际可达的 `pub extern fn` 与隐式外部操作。

通过静态检查和绑定提供者不代表宿主设备一定会忠实执行行为契约，也不等于授予 I/O 权限；具体的文件读取、终端交互或子进程权限由启动器按实例通过命令行标志（如 `--allow-argv-read`、`--allow-output-file`）显式授予。具体运行方式可参照 [开发平台](/zh/platforms/) 中的 `write-cli` 示例。

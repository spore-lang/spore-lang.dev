---
title: 开始使用
description: 从源码检查 Spore 的加一证明，再改动函数体，看看证明为什么失败。
sidebar:
  order: 2
---

## 从源码构建

要检查[首页](https://spore-lang.dev/zh/)的加一证明，请使用主分支的编译器。准备好 Git 和 Rust 1.95 或更新版本即可，无需安装 Agda。

```bash
git clone https://github.com/spore-lang/spore.git
cd spore
cargo run --locked -p spore -- check examples/grow.sp
cargo run --locked -p spore -- run examples/grow.sp
```

`check` 检查整个文件，包括 `grows_by_one` 的证明。`run` 输出 `42`。只把 `grow` 的函数体改成 `n + 2`，再运行 `check`。返回值仍是整数，但它不再满足原来的等式。

## 安装 CLI

在仓库根目录运行以下命令，安装刚才检查证明的编译器：

```bash
cargo install --path crates/spore --locked
```

[PyPI 上的 0.0.3 版](https://pypi.org/project/spore-lang/0.0.3/)早于这套证明语法，不能用于上面的示例。若要体验旧版 CLI，可以运行：

```bash
uv tool install spore-lang
spore --version
```

如果你更习惯 `pipx`，也可以这样安装：

```bash
pipx install spore-lang
```

## 当前入口

- 公开主页位于 [spore-lang.dev](https://spore-lang.dev)。
- 语言实现位于 [spore-lang/spore](https://github.com/spore-lang/spore)。
- 提案、路线图与流程文档位于 [spore-lang/spore-evolution](https://github.com/spore-lang/spore-evolution)。
- 语言规范、符合性案例和语义模型见 [spore-lang/spore-spec](https://github.com/spore-lang/spore-spec)。

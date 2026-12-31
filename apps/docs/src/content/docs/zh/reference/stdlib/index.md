---
title: 标准库
description: 选择 Spore 标准库模块，查阅签名，跳转到对应发行版的实现。
sidebar:
  label: 概览
  order: 1
---

## 选择模块

| 需要什么 | 查哪个模块 | 怎样使用 |
| --- | --- | --- |
| 整数、字符串、列表、可变单元或相等证明 | [builtin](/zh/reference/stdlib/builtin/) | 默认可用 |
| 指定位宽或溢出处理方式 | [numeric](/zh/reference/stdlib/numeric/) | `import numeric;` |
| 字节路径、目录项和文件系统错误 | [os](/zh/reference/stdlib/os/) | `import os;` |
| 请求、取消、资源清理或任务驱动 | [task](/zh/reference/stdlib/task/) | `import task;` |

导入模块只是让名称可用，不会授予目录访问权限，也不会启动任务。运行时由谁提供这些能力，见[平台与宿主授权](/zh/platforms/)。

## 读懂签名

在 **builtin** 中查找 `List.fold_left`。声明上方是全名 `builtin.List.fold_left`，点击签名可跳转到对应发行版的源码行。在程序中可以省略预加载的模块名：

```spore
fn digit(n: Int, x: Int) -> Int { 10 * n + x }

fn main() -> Int {
    List.fold_left[Int, Int](digit, 0, [1, 2, 3])
}
```

保存为 `digits.sp`，运行 `spore run digits.sp`。第一个类型参数表示列表元素的类型，第二个表示累积值的类型。累积值从 `0` 开始，依次变为 `1`、`12` 和 `123`。这里两个参数都是整数，交换回调参数的顺序也能通过类型检查。试着换一下，看看为什么顺序很重要。

## 核对本机版本

每个模块页都标明了生成文档所用的编译器版本。预览期间，函数签名也会变化。例如 alpha.6 中的 `Str.scalars` 返回 `List[Scalar]`，不再是整数列表。需要码点时用 `Scalar.to_int`。

运行 `spore --version` 和 `spore doc List.fold_left` 查看本机版本和签名。若要离线浏览完整参考，运行 `spore doc -f html -l zh-Hans -o stdlib.html`。想修订文档，请看[文档注释与翻译](/zh/reference/docstrings-i18n/)。

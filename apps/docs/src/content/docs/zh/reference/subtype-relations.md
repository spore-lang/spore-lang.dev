---
title: 子类型关系
description: 在定义头声明父类型，用方法满足函数字段的要求，再用包装类型适配已有类型。
sidebar:
  order: 5
---

`show` 接收一个 `Display`，调用它的 `render()` 得到字符串。要让 `show` 直接接收标签 `Label`，可以在定义 `Label` 时写下 `Label <: Display`。

## 用方法实现函数字段

```spore
type Display {
    pub field render: () -> Str;
}

type Label <: Display {
    pub field text: Str;
    pub method render() -> Str {
        self.text
    }
}

fn show(item: Display) -> Str {
    item.render()
}

fn main() -> Str {
    show(Label { text: "ready" })
}
```

`main()` 返回 `"ready"`。调用 `show` 时，函数拿到标签的 `Display` 视图。读取 `item.render` 会得到一个已经绑定该标签的函数，加上括号才会调用它。

`Display` 用字段说明调用方需要什么函数。`Label` 用方法为所有标签提供实现，所以构造标签时只需传入 `text`。隐式接收者 `self` 不占用 `() -> Str` 的参数位置。

带默认值的字段仍允许构造者传入其他值。方法则固定了实现，构造标签时不能再指定 `render`，后续的子类型也不能改写它。想让子类型决定如何实现，就声明一个字段。单写 `method render() -> Str;` 会缺少必需的方法体。

## 适配已有类型

父类型要在 `type` 或 `case` 的原始定义头中声明。如果无法改动已有的 `Ticket`，可以定义一个包装类型。把下面的代码接在第一段示例之后。

```spore
type Ticket {
    pub field code: Str;
}

type Badge where Badge <: Display {
    pub field ticket: Ticket;
    pub method render() -> Str {
        self.ticket.code
    }
}

fn show_ticket(t: Ticket) -> Str {
    show(Badge { ticket: t })
}
```

`show_ticket(Ticket { code: "A17" })` 返回 `"A17"`。这里的 `where` 与 `type Badge <: Display` 效果相同，只有 `Badge` 获得了这个父类型。在 `Badge` 的定义头中写 `where Ticket <: Display` 会试图改动另一个已有类型，因此无法通过检查。

## 区分声明、约束和判断

| 写法 | 含义 |
| --- | --- |
| `type Label <: Display` | 建立关系，检查定义能否满足父类型的要求。 |
| `[T <: Display]` | 限制类型实参，要求它与 `Display` 已有相应关系。 |
| `(Label <: Display)` | 表述关于该关系的命题。 |
| `label: Display;` | 在模块、类型或分支中检查已有的值 `label` 能否用作 `Display`。 |

[Spec 文法](https://github.com/spore-lang/spore-spec/blob/main/spec/conformance/cases/syntax/accept/subtype-proposition-and-inheritance.sp)接受关系命题。用 [Spore 编译器 `200a74a`](https://github.com/spore-lang/spore/tree/200a74a51fc01404c569437bf227db911c1bc2fe) 检查以 `(Label <: Display)` 为参数类型的函数时，会得到 `unknown_operator`。上面两段示例在这个版本上都能运行。

旧示例中独立成句的 `impl Label <: Display;` 和 `Label <: Display;` 都已失效。即使两个类型都属于自己的包，也要把关系和成员写回原定义。`impl` 现在是普通标识符，文法拒绝反向写法 `:>`。`label: Display;` 这样的归属判断也不能附带正文来补齐成员。

## 检查每条转换路径

父类型带有 `cases` 时，普通记录可以选定其中的具体分支作为父类型。要成为整个家族的子类型，自身也要有分支，而且每个分支都要能对应到父类型的分支。沿两条路径得到同一个父类型视图时，转换结果必须一致，不能靠声明顺序解决冲突。

详见规范中的[定义头](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#g-relations)、[成员特化](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-member-specialization)和[子类型检查](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-relation-completeness)。

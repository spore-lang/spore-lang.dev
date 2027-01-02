---
title: 可循环类型与递归图提案
description: 了解 cyclic type 与 rec 块提案中的递归图构造和回收规则。
sidebar:
  order: 8
---

> 本页介绍[编译器 #374](https://github.com/spore-lang/spore/pull/374) 与[规范 #123](https://github.com/spore-lang/spore-spec/pull/123) 中的设计。`v0.0.1-alpha.6` 尚不支持 `cyclic type` 和 `rec { ... }`。本页示例和回收规则仅适用于提案。

Spore 的普通 `type` 严格保持无环与归纳结构，引用计数归零即可确定性释放，从而避免引入全局停顿的追踪式垃圾回收。当业务确实需要有限自引用图结构（如环形链表、带父子/邻接互指的图节点、或捕获所属节点的回调闭包）时，Spore 在类型声明（`cyclic type`）与构造边界（`rec { ... }`）两个层面将“成环”显式圈定。

## 为何显式区分 `cyclic type` 与 `rec`

在纯引用计数语言里，如果允许任意类型随意成环，不仅会造成运行时泄漏，还会迫使所有普通数据承担环收集开销。Spore 将无环世界与受控成环世界清晰隔离：

| 构造 | 箭头 | `->` 结构递减证明 | Kan 载体（`~~`） | 允许放入 `Ref[A]` | 内存回收模型 |
| --- | --- | --- | --- | --- | --- |
| 普通 `type` | `->` / `~>` | 支持 | 支持（字段均 Kan） | 支持 | 普通引用计数，计数归零即刻释放 |
| `cyclic type` | `->` / `~>` | 不提供（需显式 `Nat` / `decreases` 或改用 `~>`） | 否（仍可用 `~=`） | 否（`non_acyclic_ref`） | 按 SCC 外部引用计数整块回收 |

- 普通 `type` 不承担环检测成本，也不受回边干扰。
- `cyclic type` 显式标记允许在 [`rec { ... }`](#用-rec--构造图与闭环) 中形成有限图环的名义类型。
- `rec { ... }` 在密封阶段将每个强连通分量（SCC）凝缩为一个外部统一计数的不可变整体块，外部引用归零即整块释放。

## 声明 `cyclic type`

在 `type` 前添加上下文关键字 `cyclic`。类型内 `cases { ... }` 声明的全部构造分支会自动继承根类型的可循环属性：

```spore
cyclic type Node {
    pub field value: Int;
    pub field next: Node;
}

cyclic type Graph {
    cases {
        Tip;
        Link { pub field weight: Int; pub field next: Graph; }
    }
}
```

`cyclic type` 遵守四条静态边界规则：

1. **仍须满足严格正性。** `cyclic type` 允许字段直接或经正性容器引用自身，但函数逆变位置上的自引用（如 `(Bad -> Int) -> Int`）仍会被静态拒绝（`negative_recursion`）。
2. **子类型边界隔离（`<:`）。** `cyclic type` 及其分支不能通过 `<:` 继承非 `cyclic` 的普通父类型（`cyclic_subtype`），确保无环假设不会被子类型破坏。
3. **不产生结构递减证据。** 对 `cyclic type` 做字段访问或模式解构不会生成终止性检查所需的结构变小关系（因为节点可能指向自身或形成回边）。纯全函数 `->` 遍历必须提供显式度量（如 `Nat` 步数或 `decreases`），无界图遍历须使用 `~>`。
4. **排除于 `Path`（`~~`）与 `Ref[A]` 之外。** `cyclic type` 及其非擦除可达复合类型既不是 Kan 载体（`non_kan_carrier`），也不能作为 [`Ref[A]`](#为何显式区分-cyclic-type-与-rec) 的元素类型（`non_acyclic_ref`）；普通命题相等 `~=` 与 `refl` 照常可用。

## 用 `rec { ... }` 构造图与闭环

`rec { ... }` 表达式内声明的 `let` 绑定在整个 `rec` 块的所有初始化表达式和结尾结果表达式中相互可见：

```spore
cyclic type Node {
    pub field value: Int;
    pub field next: Node;
}

fn link(v: Int, next: Node) -> Node {
    Node { value: v, next: next }
}

fn sum_steps(n: Node, steps: Nat) -> Int {
    match steps {
        Nat.Zero {} => 0,
        Nat.Succ { previous: let k } => n.value + sum_steps(n.next, k),
    }
}

fn main() -> (: Node, : Int) {
    let ring = rec {
        let a = link(1, b);
        let b = Node { value: 2, next: a };
        a
    };
    let steps = Nat.Succ { previous: Nat.Succ { previous: Nat.Zero {} } };
    (ring, sum_steps(ring, steps))
}
```

- **块内语句约束：** `rec { ... }` 只允许若干条单名带初值的 `let x [: T] = expr;` 绑定（不支持模式解构、不支持局部层级绑定 `@<...>`、不允许缺省 `=` 初值，且同一 `rec` 内名字不能重复），并在末尾给出结果表达式。外层 `task` 的 `await` 不得跨越 `rec` 边界。
- **有限类型提示：** 省略 `: T` 注解时，编译器按构造器、已知返回值的调用、元组和列表推导有限类型；无法确立有限类型时静态拒绝（`rec_annotation`），不推导无限等递归类型。
- **纯度与定义相等：** `rec` 块的纯度等于全部初值与结尾表达式纯度之并（`\/`）；在类型层归约与定义相等（`refl`）中，`rec` 保持中性不展开，从而保证转换判定必终止。

### 在环中捕获 `cyclic type` 的闭包

构造中允许让局部闭包捕获同组 `rec` 绑定，并与节点共同组成闭环；只要每个强连通成环分量中包含至少一个 `cyclic type` 节点且没有在 `rec` 完成前提前调用观察，即可通过静态检查：

```spore
cyclic type CallbackNode {
    pub field value: Int;
    pub field get: () -> Int;
    pub field next: CallbackNode;
}

fn main() -> Int {
    let root = rec {
        let read: () -> Int = () => cell.value;
        let cell = CallbackNode { value: 21, get: read, next: cell };
        cell
    };
    root.get() + root.next.get()
}
```

### 编译期安全与成环检查

编译器会**先**执行抽象初始化安全分析，**再**检查成环依赖的目标类型：

- **允许延迟写入构造：** 在密封前将未完成绑定写入记录／分支构造器字段、元组、列表、纯构造包装函数或闭包捕获环境都是安全的。
- **拒绝提前观察（`rec_early_read`）：** 在 `rec` 完成之前通过字段投影、模式匹配、直接或间接辅助函数读取未密封绑定，或写出标量自读（如 `let x: Int = x + 1;`），一律在编译期报错。
- **拒绝纯别名环（`rec_alias_cycle`）：** 不经过任何构造器或闭包、只靠互指形成的裸别名环（`let a: Node = b; let b: Node = a;`）被静态拒绝。
- **禁止内层发布外层未密封绑定（`rec_escape`）：** 嵌套的内层 `rec` 不得直接或间接发布外层尚未完成构造的绑定。
- **禁止未密封值传入不透明调用或递归辅助函数（`rec_unknown_call` / `rec_recursive_call`）：** 防止在无法分析的回调中观察未密封槽位。
- **成环类型必须来自 `cyclic type`（`non_cyclic_rec`）：** 初始化检查通过后，若某个强连通分量中出现普通非 `cyclic` 的 `type` 或仅有闭包互调而没有任何 `cyclic type`，编译期拒绝成环。

以下两类误用会在编译期被直接拦截：

```spore
# 编译期拒绝：普通非 cyclic 的 type 不能在 rec 中成环（non_cyclic_rec）
type Plain { pub field value: Int; pub field next: Plain; }
fn bad_plain() -> Plain {
    rec {
        let a = Plain { value: 1, next: b };
        let b = Plain { value: 2, next: a };
        a
    }
}
```

```spore
# 编译期拒绝：在 rec 密封前提前读取 b.value（rec_early_read）
cyclic type Node { pub field value: Int; pub field next: Node; }
fn bad_early() -> Node {
    rec {
        let a = Node { value: b.value + 1, next: b };
        let b = Node { value: 2, next: a };
        a
    }
}
```

## 运行时 SCC 凝缩回收与有限输出

运行时执行 `rec { ... }` 按以下四个确定性步骤完成：

1. **分配构造成环槽：** 为 `rec` 内保留下来的运行时绑定分配临时占位槽位。
2. **从左到右严格构造：** 依次求值各绑定初值；遇到邻近占位时只传递占位引用而不提前解包。
3. **原子密封与 SCC 凝缩：** 全部绑定构造完成后运行强连通分量划分。未进入任何环的节点恢复为普通无环引用计数对象；处于同一环中的记录与闭包凝缩为一个不可变 SCC 块，块内回边与互指边不计入块的外部引用计数 `external_rc`。
4. **整块确定性回收：** 当外部作用域指向该 SCC 块的最后一个引用销毁（`external_rc == 0`）时，整块在同一时间点释放，并通过显式工作队列迭代递减下游引用，不在深链上爆栈。

解释执行与原生编译输出含环值时，会跟踪当前活跃路径与同一次输出中已展开过的节点：

- 回到当前祖先路径上的回边打印为 `<cycle>`。
- 指向同一次输出中先前已展开过且不在当前祖先路径上的环内共享引用打印为 `<shared>`。

因此，无论是 `spore run` 还是 `spore run --interpret`，输出 `Node { value: 1, next: b }` / `Node { value: 2, next: a }` 构成的环都会确定性地终止于：

```text
Node { value: 1, next: Node { value: 2, next: <cycle> } }
```

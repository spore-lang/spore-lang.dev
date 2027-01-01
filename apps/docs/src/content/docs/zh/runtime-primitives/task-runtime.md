---
title: Task 执行器与 Driver 边界
description: 理解纯 Task 归纳树和 Machine 状态机如何通过 task.run、Driver 回调、Ticket 凭证身份与作用域清理规则跨越到 ~> 运行时边界。
sidebar:
  order: 5
---

Spore 把并发逻辑的构造保留在纯侧（`->`），并将所有实际的请求提交、轮询、等待唤醒、取消与清理集中在唯一运行时边界：`task.run` 与 `task.Driver`。完整 API 与规则详见 [`task` 模块参考](/zh/reference/stdlib/task/)、[`S-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-task) 与 [`D-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-task)。

## 纯任务描述（`->`）与运行时执行（`~>`）

`task` 模块严格区分“纯构造描述”和“带驱动的运行时执行”：

| 层级 | 箭头 | 核心类型与入口 | 运行特点 |
| --- | --- | --- | --- |
| **纯描述层** | `->` | `Task[Req, Reply, A]`、`Cleanup[Req, Reply]`、`Machine[S, Event, Cmd]`、`task { ... }`、`await` | 构造有限良基的归纳请求树与后续续接；无任何宿主副作用，可纯模拟测试（`Machine.simulate`） |
| **运行时边界** | `~>` | `Driver[Req, Reply]`、`Ticket[Req, Reply]`、`task.run`、`task.run_machine` | 签发一次一票凭证、向平台或测试驱动提交请求、阻塞/轮询等待、协调取消与不可中断清理 |

源码中的 `task { ... }` 与 `await` 按从左到右顺序脱糖为普通的 `Task.bind` 与 `Task.done` 调用，`await` 不允许跨越闭包 lambda、类型注解、`when` 精化条件、分支守卫或 `decreases` 边界。由于 `Task` 是严格良基的归纳类型，纯代码不能构造无限深任务树；需要长期持续运行的服务先用纯 `Machine` 描述单步转移，再在 `~>` 边界交给 `task.run_machine` 循环驱动。

## `Driver[Req, Reply]` 接口契约

`Driver[Req, Reply]` 由五项 `~>` 运行时字段构成，负责把共享执行器连接到平台事件循环或测试桩上：

```spore
pub type@<u, v> Driver[Req: Type@<u>, Reply: Req -> Type@<v>] {
    pub field submit: Ticket[Req, Reply] ~> Unit;
    pub field submit_cleanup: Ticket[Req, Reply] ~> Unit;
    pub field poll: () ~> Poll[Req, Reply];
    pub field wait_any: () ~> Poll[Req, Reply];
    pub field cancel: (ticket: Ticket[Req, Reply]) ~> CancelOutcome[Req, Reply, ticket.request];
}
```

每个字段都有明确的运行时职责：

- **`submit` 与 `submit_cleanup`**：两者均非阻塞提交并保留签发的 `Ticket`，其中 `submit_cleanup` 专门承载 `Cleanup.Step`，宿主不得取消清理请求且最终必须应答。
- **`poll` 与 `wait_any`**：`poll()` 可返回 `Poll.Pending {}` 或 `Poll.Ready { completed }`；`wait_any()` 允许暂停等待，但返回时必须携带 `Ready`，从 `wait_any()` 返回 `Pending` 属于驱动错误。
- **`cancel(ticket)`**：若取消在宿主提交结果前生效，返回 `CancelOutcome.Cancelled {}`；若宿主已经先一步完成该请求，则返回 `CancelOutcome.AlreadyCompleted { reply }` 交由执行器补跑清理。

## `Ticket` 身份与一次性完成权

每次普通请求、资源获取或清理提交前，执行器都会先登记原始请求并签发一张全新 `Ticket[Req, Reply]`。外部只公开 `request` 字段与身份比较方法 `ticket.same(other)`，内部标识私有，无法从整数伪造凭证。

每张凭证绑定唯一一次完成权：

- `poll()`、`wait_any()` 与 `cancel()` 交回的结果必须附带本次运行活跃且匹配的凭证，其应答值必须满足依赖类型 `Reply(ticket.request)`。
- 过期、重复交付或跨运行实例的凭证会被判定为驱动错误。
- 若某条清理路径运行期间收到同树中其他分支的完成应答，执行器先按原票校验并取走该分支的完成权，把应答按到达顺序暂存，直到当前清理结束后再继续推进，既不重复取消，也不会打乱清理原子性。

## 作用域归属与结构化并发规则

在 `~>` 边界上，`task.run(driver, entry)` 为所有并发构造提供四条硬性运行保障：

1. **原作用域负责到底**：父作用域对外返回前，必须等全部子任务（包括子进程或计算工作）结束或确认取消，并完成所有已登记清理。取消请求、丢弃返回值或复制凭证都不能脱离父作用域独立滞留。
2. **原子 `Bracket { acquire, use, release, next }`**：执行器通过 `driver.submit` 发起获取请求；一旦宿主完成获取（哪怕是 `cancel` 返回 `AlreadyCompleted { reply }` 的并发竞争窗口），执行器立即登记 `release(reply)`；若已被外层取消则跳过 `use` 与 `next`，直接按严格后进先出（LIFO）顺序通过 `driver.submit_cleanup` 完成全部释放。
3. **`Race { left, right, next }`**：按确定顺序先推进 `left`；若 `left` 立即完成，绝不提交 `right`。两路同处待决时率先完成（含自身清理）的分支胜出，执行器随即取消并等败者完全结束与清理后再调用 `next(winner)`。
4. **`All { items, next }`**：按输入顺序推进并提交所有初始待决分支，随后接收完成应答；最终严格按原列表顺序汇集结果传给 `next(results)`。外层取消时会取消全部未完分支并等待它们清理完毕。

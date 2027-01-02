---
title: 整数与有理数
description: 从自然数 Nat 形式化构造整数 Z 与有理数 Rat，证明等价关系、群律与加法良定义性，并在浏览器运行 1/2 + 1/3。
sidebar:
  order: 3
---

日常业务算术可以直接使用内置 `Int`。如果想看数学数系与代数律如何在不引入公理（`axiom`）的前提下从零建立，可以从 `builtin.Nat` 出发，在单个 Spore 文件里依次构造整数 `Z` 与有理数 `Rat`，并让编译器直接核验所有性质。

你可以在浏览器中打开 [Spore Playground（整数与有理数模板）](https://spore-lang.dev/zh/playground/?example=rationals) 在线检查并运行，也可以把文末完整源码保存为 `rationals.sp` 后在本地执行：

```bash
spore check rationals.sp
spore test rationals.sp
spore run rationals.sp
```

## 1. 自然数加乘基础引理

在 `builtin` 中，`Nat.plus`（`+`）和 `Nat.multiply`（`*`）都对**第二个参数**（`Nat.Zero` 与 `Nat.Succ`）做结构归纳。因此：

- `a + zero` 在定义上直接归约为 `a`，而 `zero + n ~= n` 需要用 `Nat.induct` 证明（`nat_zero_left`）。
- `a * zero` 在定义上直接归约为 `zero`，而 `zero * n ~= zero`（`nat_mul_zero_left`）和分配律（`nat_mul_add_left`）通过归纳建立。
- 借助前驱函数 `pred(n) = Nat.induct(_ => Nat, zero, (k, _) => k, n)`，右消去律 `nat_add_cancel_right` 只需四行：用 `Id.map(pred, p)` 剥去等式两端的 `next`，就能直接接回归纳假设。

```spore
fn nat_add_cancel_right(c: Nat, a: Nat, b: Nat, h: a + c ~= b + c) -> (a ~= b) {
    Nat.induct(
        k => (a + k ~= b + k) -> (a ~= b),
        p => p,
        (_, ih) => p => ih(Id.map(pred, p)),
        c,
    )(h)
}
```

文件第一部分同时证好了中间交换 `nat_swap_mid`（`(a + b) + (c + d) ~= (a + c) + (b + d)`）、乘法结合律 `nat_mul_assoc` 与乘数重排引理 `nat_mul_rot`、`nat_mul_swap_outer`。

## 2. 用自然数差对构造整数 `Z`

古典的格罗滕迪克差对（Grothendieck pair）用一对自然数 `(pos, neg)` 表示 `pos - neg`，交叉相加即可定义等价关系 `ZEq`，全程不依赖减法：

```spore
type Z {
    pub field pos: Nat;
    pub field neg: Nat;
}

fn ZEq(x: Z, y: Z) -> Type@<0> {
    (x.pos + y.neg) ~= (y.pos + x.neg)
}
```

传递性 `z_eq_trans` 通过在等式两端同加 `(y.neg + y.pos)`、依次代入 `hxy` 与 `hyz`，再用 `nat_add_cancel_right` 消去公共项完成证明。在此基础上，`z_add`、`z_neg` 与数乘 `z_scale` 满足：

- **加法良定义性**（`z_add_well_defined`）：等价输入相加，结果依然保持 `ZEq`。
- **交换群律**：`z_add_zero_right`、`z_add_assoc`、`z_add_comm` 与加法逆元 `z_add_inv`（`ZEq(z_add(a, z_neg(a)), z_zero)`）。
- **数乘引理**：`z_scale_respects`、`z_scale_add`、`z_scale_assoc` 与 `z_scale_congr`。

## 3. 用正分母构造有理数 `Rat`

与其在每次传参时携带一条分母非零证明，不如直接令 `Rat` 保存 `den: Nat` 并把分母解释为 `next(den) = den + 1 >= 1`，从类型表示上彻底排除零分母：

```spore
type Rat {
    pub field num: Z;
    pub field den: Nat;
}

# next(den_mul(d1, d2)) 在定义上恰好等于 next(d1) * next(d2)。
fn den_mul(d1: Nat, d2: Nat) -> Nat { (next(d1) * d2) + d1 }

fn QEq(p: Rat, q: Rat) -> Type@<0> {
    ZEq(z_scale(next(q.den), p.num), z_scale(next(p.den), q.num))
}
```

注意 `den_mul` 的技巧：因为 `Nat.multiply(a, next(b))` 定义展开为 `(a * b) + a`，所以 `next(den_mul(d1, d2))` 在定义上精确等于 `next(d1) * next(d2)`，通分分母无需额外等价证明。`QEq` 通过交叉相乘比较分子，因此 `1/2`（`den: n1`）与 `2/4`（`den: n3`）只用 `refl(n4)` 即可证得等价（`half_eq_two_fourths`）。

借助 `q_transport_term` 重排数乘系数，`q_add_well_defined` 对所有有理数证明 Setoid 加法良定义性：

```spore
fn q_add_well_defined(p1: Rat, p2: Rat, q1: Rat, q2: Rat, hp: QEq(p1, p2), hq: QEq(q1, q2)) ->
    QEq(q_add(p1, q1), q_add(p2, q2))
```

静态见证 `sum_equiv` 将该定理应用到 `1/2 + 1/3` 与 `2/4 + 1/3`；`q_add_comm` 与 `q_add_inv` 分别证明加法交换律和相反数律。运行 `spore run` 会对 `1/2 + 1/3` 输出 `(5, 6)`，`spore test` 会验证 `test_z_inverse`、`test_rat_add` 与 `test_rat_inverse`。

## 4. 改坏一行，看证明如何报错

在 [Playground（整数与有理数模板）](https://spore-lang.dev/zh/playground/?example=rationals) 或本地文件里单独尝试下面两处改动：

1. 把 `z_neg` 误写成保留符号的 `Z { pos: x.pos, neg: x.neg }`，点击 **「只检查」**（或运行 `spore check`）：类型检查会在 `z_add_inv` 处报 `ambiguous_argument`，因为 `a + a` 无法满足与 `z_zero` 等价的约束。
2. 恢复 `z_neg`，再把 `two_fourths` 的分子从 `z_of_nat(n2)` 改成 `z_of_nat(n3)`：`test_z_inverse` 和 `test_rat_inverse` 依然会通过，但 `half_eq_two_fourths` 会立刻在 `refl(n4)` 处报 `type_mismatch`。

**适用范围。** 基于一元自然数 `Nat` 构造 `Z` 与 `Rat` 能把公理零依赖的感应与代数结构展示清楚，但只适合形式化演示和较小数值；遇到大整数计算或宿主 I/O 时，可通过 `z_to_int`、`q_to_pair` 转换或直接使用内置 `Int`。

<details>
<summary>完整独立文件：<code>rationals.sp</code></summary>

```spore
infixr:30 ">>" = Id.compose;

static zero: Nat = Nat.Zero {};
fn next(n: Nat) -> Nat { Nat.Succ { previous: n } }
fn pred(n: Nat) -> Nat { Nat.induct(_ => Nat, zero, (k, _) => k, n) }

static n1: Nat = next(zero);
static n2: Nat = next(n1);
static n3: Nat = next(n2);
static n4: Nat = next(n3);

# 1. Semiring lemmas on unary natural numbers.

fn nat_zero_left(n: Nat) -> (zero + n ~= n) {
    Nat.induct(k => zero + k ~= k, refl(zero), (_, ih) => Id.map(next, ih), n)
}

fn nat_next_left(a: Nat, b: Nat) -> (next(a) + b ~= next(a + b)) {
    Nat.induct(k => next(a) + k ~= next(a + k), refl(next(a)), (_, ih) => Id.map(next, ih), b)
}

fn nat_add_cong(a1: Nat, a2: Nat, b1: Nat, b2: Nat, ha: a1 ~= a2, hb: b1 ~= b2) -> (a1 + b1 ~= a2 + b2) {
    Id.map(t => t + b1, ha) >> Id.map(t => a2 + t, hb)
}

fn nat_add_assoc(a: Nat, b: Nat, c: Nat) -> ((a + b) + c ~= a + (b + c)) {
    Nat.induct(k => (a + b) + k ~= a + (b + k), refl(a + b), (_, ih) => Id.map(next, ih), c)
}

fn nat_add_comm(a: Nat, b: Nat) -> (a + b ~= b + a) {
    Nat.induct(
        k => a + k ~= k + a,
        Id.reverse(nat_zero_left(a)),
        (k, ih) => Id.map(next, ih) >> Id.reverse(nat_next_left(k, a)),
        b,
    )
}

fn nat_swap_mid(a: Nat, b: Nat, c: Nat, d: Nat) -> ((a + b) + (c + d) ~= (a + c) + (b + d)) {
    let mid = Id.reverse(nat_add_assoc(b, c, d))
        >> Id.map(t => t + d, nat_add_comm(b, c))
        >> nat_add_assoc(c, b, d);
    nat_add_assoc(a, b, c + d) >> Id.map(t => a + t, mid) >> Id.reverse(nat_add_assoc(a, c, b + d))
}

fn nat_add_cancel_right(c: Nat, a: Nat, b: Nat, h: a + c ~= b + c) -> (a ~= b) {
    Nat.induct(
        k => (a + k ~= b + k) -> (a ~= b),
        p => p,
        (_, ih) => p => ih(Id.map(pred, p)),
        c,
    )(h)
}

fn nat_mul_zero_left(n: Nat) -> (zero * n ~= zero) {
    Nat.induct(k => zero * k ~= zero, refl(zero), (_, ih) => ih, n)
}

fn nat_mul_next_left(a: Nat, b: Nat) -> (next(a) * b ~= (a * b) + b) {
    Nat.induct(
        k => next(a) * k ~= (a * k) + k,
        refl(zero),
        (k, ih) => {
            let swap = nat_add_assoc(a * k, k, a)
                >> Id.map(t => (a * k) + t, nat_add_comm(k, a))
                >> Id.reverse(nat_add_assoc(a * k, a, k));
            Id.map(next, Id.map(t => t + a, ih) >> swap)
        },
        b,
    )
}

fn nat_mul_comm(a: Nat, b: Nat) -> (a * b ~= b * a) {
    Nat.induct(
        k => a * k ~= k * a,
        Id.reverse(nat_mul_zero_left(a)),
        (k, ih) => Id.map(t => t + a, ih) >> Id.reverse(nat_mul_next_left(k, a)),
        b,
    )
}

fn nat_mul_add_right(a: Nat, b: Nat, c: Nat) -> ((a + b) * c ~= (a * c) + (b * c)) {
    Nat.induct(
        k => (a + b) * k ~= (a * k) + (b * k),
        refl(zero),
        (k, ih) => Id.map(t => t + (a + b), ih) >> nat_swap_mid(a * k, b * k, a, b),
        c,
    )
}

fn nat_mul_add_left(a: Nat, b: Nat, c: Nat) -> (a * (b + c) ~= (a * b) + (a * c)) {
    nat_mul_comm(a, b + c)
        >> nat_mul_add_right(b, c, a)
        >> nat_add_cong(b * a, a * b, c * a, a * c, nat_mul_comm(b, a), nat_mul_comm(c, a))
}

fn nat_mul_assoc(a: Nat, b: Nat, c: Nat) -> ((a * b) * c ~= a * (b * c)) {
    Nat.induct(
        k => (a * b) * k ~= a * (b * k),
        refl(zero),
        (k, ih) => Id.map(t => t + (a * b), ih) >> Id.reverse(nat_mul_add_left(a, b * k, b)),
        c,
    )
}

fn nat_mul_rot(a: Nat, b: Nat, c: Nat) -> ((a * b) * c ~= (c * a) * b) {
    nat_mul_comm(a * b, c) >> Id.reverse(nat_mul_assoc(c, a, b))
}

fn nat_mul_swap_outer(a: Nat, b: Nat, c: Nat) -> ((a * b) * c ~= (c * b) * a) {
    Id.map(t => t * c, nat_mul_comm(a, b)) >> nat_mul_rot(b, a, c)
}

# 2. Integers Z constructed from Nat pairs (pos - neg) and Setoid laws.

type Z {
    pub field pos: Nat;
    pub field neg: Nat;
}

fn ZEq(x: Z, y: Z) -> Type@<0> {
    (x.pos + y.neg) ~= (y.pos + x.neg)
}

static z_zero: Z = Z { pos: zero, neg: zero };
fn z_of_nat(n: Nat) -> Z { Z { pos: n, neg: zero } }
fn z_add(x: Z, y: Z) -> Z { Z { pos: x.pos + y.pos, neg: x.neg + y.neg } }
fn z_neg(x: Z) -> Z { Z { pos: x.neg, neg: x.pos } }
fn z_scale(k: Nat, x: Z) -> Z { Z { pos: k * x.pos, neg: k * x.neg } }
fn z_to_int(x: Z) -> Int { Int.of_nat(x.pos) - Int.of_nat(x.neg) }

fn z_eq_refl(x: Z) -> ZEq(x, x) { refl(x.pos + x.neg) }
fn z_eq_sym(x: Z, y: Z, h: ZEq(x, y)) -> ZEq(y, x) { Id.reverse(h) }

fn z_eq_trans(x: Z, y: Z, z: Z, hxy: ZEq(x, y), hyz: ZEq(y, z)) -> ZEq(x, z) {
    let chain = nat_swap_mid(x.pos, z.neg, y.neg, y.pos)
        >> nat_add_cong(x.pos + y.neg, x.pos + y.neg, z.neg + y.pos, y.pos + z.neg, refl(x.pos + y.neg), nat_add_comm(z.neg, y.pos))
        >> nat_add_cong(x.pos + y.neg, y.pos + x.neg, y.pos + z.neg, z.pos + y.neg, hxy, hyz)
        >> nat_swap_mid(y.pos, x.neg, z.pos, y.neg)
        >> nat_add_cong(y.pos + z.pos, z.pos + y.pos, x.neg + y.neg, x.neg + y.neg, nat_add_comm(y.pos, z.pos), refl(x.neg + y.neg))
        >> Id.reverse(nat_swap_mid(z.pos, x.neg, y.pos, y.neg))
        >> Id.map(t => (z.pos + x.neg) + t, nat_add_comm(y.pos, y.neg));
    nat_add_cancel_right(y.neg + y.pos, x.pos + z.neg, z.pos + x.neg, chain)
}

fn z_add_well_defined(x1: Z, x2: Z, y1: Z, y2: Z, hx: ZEq(x1, x2), hy: ZEq(y1, y2)) ->
    ZEq(z_add(x1, y1), z_add(x2, y2)) {
    nat_swap_mid(x1.pos, y1.pos, x2.neg, y2.neg)
        >> nat_add_cong(x1.pos + x2.neg, x2.pos + x1.neg, y1.pos + y2.neg, y2.pos + y1.neg, hx, hy)
        >> nat_swap_mid(x2.pos, x1.neg, y2.pos, y1.neg)
}

fn z_add_zero_right(a: Z) -> ZEq(z_add(a, z_zero), a) { refl(a.pos + a.neg) }

fn z_add_assoc(a: Z, b: Z, c: Z) -> ZEq(z_add(z_add(a, b), c), z_add(a, z_add(b, c))) {
    nat_add_cong(
        (a.pos + b.pos) + c.pos, a.pos + (b.pos + c.pos),
        a.neg + (b.neg + c.neg), (a.neg + b.neg) + c.neg,
        nat_add_assoc(a.pos, b.pos, c.pos),
        Id.reverse(nat_add_assoc(a.neg, b.neg, c.neg)),
    )
}

fn z_add_comm(a: Z, b: Z) -> ZEq(z_add(a, b), z_add(b, a)) {
    nat_add_cong(a.pos + b.pos, b.pos + a.pos, b.neg + a.neg, a.neg + b.neg, nat_add_comm(a.pos, b.pos), nat_add_comm(b.neg, a.neg))
}

fn z_add_inv(a: Z) -> ZEq(z_add(a, z_neg(a)), z_zero) {
    nat_add_comm(a.pos, a.neg) >> Id.reverse(nat_zero_left(a.neg + a.pos))
}

fn z_scale_respects(k: Nat, x: Z, y: Z, h: ZEq(x, y)) -> ZEq(z_scale(k, x), z_scale(k, y)) {
    Id.reverse(nat_mul_add_left(k, x.pos, y.neg))
        >> Id.map(t => k * t, h)
        >> nat_mul_add_left(k, y.pos, x.neg)
}

fn z_scale_add(k: Nat, x: Z, y: Z) -> ZEq(z_scale(k, z_add(x, y)), z_add(z_scale(k, x), z_scale(k, y))) {
    nat_add_cong(
        k * (x.pos + y.pos), (k * x.pos) + (k * y.pos),
        (k * x.neg) + (k * y.neg), k * (x.neg + y.neg),
        nat_mul_add_left(k, x.pos, y.pos),
        Id.reverse(nat_mul_add_left(k, x.neg, y.neg)),
    )
}

fn z_scale_assoc(m: Nat, n: Nat, x: Z) -> ZEq(z_scale(m, z_scale(n, x)), z_scale(m * n, x)) {
    nat_add_cong(
        m * (n * x.pos), (m * n) * x.pos,
        (m * n) * x.neg, m * (n * x.neg),
        Id.reverse(nat_mul_assoc(m, n, x.pos)),
        nat_mul_assoc(m, n, x.neg),
    )
}

fn z_scale_congr(m: Nat, n: Nat, x: Z, h: m ~= n) -> ZEq(z_scale(m, x), z_scale(n, x)) {
    Id.transport[Nat, m, n](t => ZEq(z_scale(m, x), z_scale(t, x)), h, z_eq_refl(z_scale(m, x)))
}

# 3. Rationals Rat with positive denominator next(den) >= 1 and congruence proof.

type Rat {
    pub field num: Z;
    pub field den: Nat;
}

# next(den_mul(d1, d2)) equals next(d1) * next(d2) definitionally.
fn den_mul(d1: Nat, d2: Nat) -> Nat { (next(d1) * d2) + d1 }

fn QEq(p: Rat, q: Rat) -> Type@<0> {
    ZEq(z_scale(next(q.den), p.num), z_scale(next(p.den), q.num))
}

static q_zero: Rat = Rat { num: z_zero, den: zero };

fn q_add(p: Rat, q: Rat) -> Rat {
    Rat {
        num: z_add(z_scale(next(q.den), p.num), z_scale(next(p.den), q.num)),
        den: den_mul(p.den, q.den),
    }
}

fn q_neg(p: Rat) -> Rat { Rat { num: z_neg(p.num), den: p.den } }
fn q_to_pair(q: Rat) -> (: Int, : Int) { (z_to_int(q.num), Int.of_nat(next(q.den))) }

fn q_same(p: Rat, q: Rat) -> Bool {
    z_to_int(p.num) * Int.of_nat(next(q.den)) == z_to_int(q.num) * Int.of_nat(next(p.den))
}

fn q_eq_refl(p: Rat) -> QEq(p, p) { z_eq_refl(z_scale(next(p.den), p.num)) }
fn q_eq_sym(p: Rat, q: Rat, h: QEq(p, q)) -> QEq(q, p) { z_eq_sym(z_scale(next(q.den), p.num), z_scale(next(p.den), q.num), h) }

fn q_add_comm(p: Rat, q: Rat) -> QEq(q_add(p, q), q_add(q, p)) {
    let den_eq = nat_mul_comm(next(q.den), next(p.den));
    let left = z_scale_congr(next(q.den) * next(p.den), next(p.den) * next(q.den), q_add(p, q).num, den_eq);
    let swap = z_scale_respects(next(p.den) * next(q.den), q_add(p, q).num, q_add(q, p).num,
        z_add_comm(z_scale(next(q.den), p.num), z_scale(next(p.den), q.num)));
    z_eq_trans(
        z_scale(next(den_mul(q.den, p.den)), q_add(p, q).num),
        z_scale(next(den_mul(p.den, q.den)), q_add(p, q).num),
        z_scale(next(den_mul(p.den, q.den)), q_add(q, p).num),
        left,
        swap,
    )
}

fn q_add_inv(p: Rat) -> QEq(q_add(p, q_neg(p)), q_zero) {
    let sum_scale = z_eq_trans(
        z_add(z_scale(next(p.den), p.num), z_scale(next(p.den), z_neg(p.num))),
        z_scale(next(p.den), z_add(p.num, z_neg(p.num))),
        z_zero,
        z_eq_sym(
            z_scale(next(p.den), z_add(p.num, z_neg(p.num))),
            z_add(z_scale(next(p.den), p.num), z_scale(next(p.den), z_neg(p.num))),
            z_scale_add(next(p.den), p.num, z_neg(p.num)),
        ),
        z_scale_respects(next(p.den), z_add(p.num, z_neg(p.num)), z_zero, z_add_inv(p.num)),
    );
    z_scale_respects(n1, q_add(p, q_neg(p)).num, z_zero, sum_scale)
}

fn q_transport_term(
    d1: Nat, d2: Nat, e1: Nat, e2: Nat, x1: Z, x2: Z,
    hx: ZEq(z_scale(d2, x1), z_scale(d1, x2)),
) -> ZEq(z_scale(d2 * e2, z_scale(e1, x1)), z_scale(d1 * e1, z_scale(e2, x2))) {
    let s1 = z_eq_trans(
        z_scale(d2 * e2, z_scale(e1, x1)),
        z_scale((d2 * e2) * e1, x1),
        z_scale(e1 * e2, z_scale(d2, x1)),
        z_scale_assoc(d2 * e2, e1, x1),
        z_eq_trans(
            z_scale((d2 * e2) * e1, x1),
            z_scale((e1 * e2) * d2, x1),
            z_scale(e1 * e2, z_scale(d2, x1)),
            z_scale_congr((d2 * e2) * e1, (e1 * e2) * d2, x1, nat_mul_swap_outer(d2, e2, e1)),
            z_eq_sym(z_scale(e1 * e2, z_scale(d2, x1)), z_scale((e1 * e2) * d2, x1), z_scale_assoc(e1 * e2, d2, x1)),
        ),
    );
    let mid = z_scale_respects(e1 * e2, z_scale(d2, x1), z_scale(d1, x2), hx);
    let s2 = z_eq_trans(
        z_scale(e1 * e2, z_scale(d1, x2)),
        z_scale((e1 * e2) * d1, x2),
        z_scale(d1 * e1, z_scale(e2, x2)),
        z_scale_assoc(e1 * e2, d1, x2),
        z_eq_trans(
            z_scale((e1 * e2) * d1, x2),
            z_scale((d1 * e1) * e2, x2),
            z_scale(d1 * e1, z_scale(e2, x2)),
            z_scale_congr((e1 * e2) * d1, (d1 * e1) * e2, x2, nat_mul_rot(e1, e2, d1)),
            z_eq_sym(z_scale(d1 * e1, z_scale(e2, x2)), z_scale((d1 * e1) * e2, x2), z_scale_assoc(d1 * e1, e2, x2)),
        ),
    );
    z_eq_trans(
        z_scale(d2 * e2, z_scale(e1, x1)),
        z_scale(e1 * e2, z_scale(d2, x1)),
        z_scale(d1 * e1, z_scale(e2, x2)),
        s1,
        z_eq_trans(z_scale(e1 * e2, z_scale(d2, x1)), z_scale(e1 * e2, z_scale(d1, x2)), z_scale(d1 * e1, z_scale(e2, x2)), mid, s2),
    )
}

fn q_add_well_defined(p1: Rat, p2: Rat, q1: Rat, q2: Rat, hp: QEq(p1, p2), hq: QEq(q1, q2)) ->
    QEq(q_add(p1, q1), q_add(p2, q2)) {
    let d1 = next(p1.den);
    let d2 = next(p2.den);
    let e1 = next(q1.den);
    let e2 = next(q2.den);
    let tp = q_transport_term(d1, d2, e1, e2, p1.num, p2.num, hp);
    let tq_swap = z_eq_trans(
        z_scale(d2 * e2, z_scale(d1, q1.num)),
        z_scale(e2 * d2, z_scale(d1, q1.num)),
        z_scale(e1 * d1, z_scale(d2, q2.num)),
        z_scale_congr(d2 * e2, e2 * d2, z_scale(d1, q1.num), nat_mul_comm(d2, e2)),
        q_transport_term(e1, e2, d1, d2, q1.num, q2.num, hq),
    );
    let tq = z_eq_trans(
        z_scale(d2 * e2, z_scale(d1, q1.num)),
        z_scale(e1 * d1, z_scale(d2, q2.num)),
        z_scale(d1 * e1, z_scale(d2, q2.num)),
        tq_swap,
        z_scale_congr(e1 * d1, d1 * e1, z_scale(d2, q2.num), nat_mul_comm(e1, d1)),
    );
    let combined = z_add_well_defined(
        z_scale(d2 * e2, z_scale(e1, p1.num)), z_scale(d1 * e1, z_scale(e2, p2.num)),
        z_scale(d2 * e2, z_scale(d1, q1.num)), z_scale(d1 * e1, z_scale(d2, q2.num)),
        tp, tq,
    );
    z_eq_trans(
        z_scale(d2 * e2, q_add(p1, q1).num),
        z_add(z_scale(d2 * e2, z_scale(e1, p1.num)), z_scale(d2 * e2, z_scale(d1, q1.num))),
        z_scale(d1 * e1, q_add(p2, q2).num),
        z_scale_add(d2 * e2, z_scale(e1, p1.num), z_scale(d1, q1.num)),
        z_eq_trans(
            z_add(z_scale(d2 * e2, z_scale(e1, p1.num)), z_scale(d2 * e2, z_scale(d1, q1.num))),
            z_add(z_scale(d1 * e1, z_scale(e2, p2.num)), z_scale(d1 * e1, z_scale(d2, q2.num))),
            z_scale(d1 * e1, q_add(p2, q2).num),
            combined,
            z_eq_sym(
                z_scale(d1 * e1, q_add(p2, q2).num),
                z_add(z_scale(d1 * e1, z_scale(e2, p2.num)), z_scale(d1 * e1, z_scale(d2, q2.num))),
                z_scale_add(d1 * e1, z_scale(e2, p2.num), z_scale(d2, q2.num)),
            ),
        ),
    )
}

# 4. Witness: 1/2 + 1/3 ~ 2/4 + 1/3 = 5/6.

static half: Rat = Rat { num: z_of_nat(n1), den: n1 };
static two_fourths: Rat = Rat { num: z_of_nat(n2), den: n3 };
static third: Rat = Rat { num: z_of_nat(n1), den: n2 };

static half_eq_two_fourths: QEq(half, two_fourths) = refl(n4);

static sum_equiv: QEq(q_add(half, third), q_add(two_fourths, third)) =
    q_add_well_defined(half, two_fourths, third, third, half_eq_two_fourths, q_eq_refl(third));

fn test_z_inverse() -> Bool {
    let a = Z { pos: n1, neg: n3 };
    z_to_int(z_add(a, z_neg(a))) == 0
}

fn test_rat_add() -> Bool {
    q_same(q_add(half, third), q_add(two_fourths, third))
}

fn test_rat_inverse() -> Bool {
    q_same(q_add(half, q_neg(half)), q_zero)
}

fn main() -> (: Int, : Int) {
    q_to_pair(q_add(half, third))
}
```

</details>

- [学习 Spore 语言](/zh/language/)：用记录、精化类型与模式匹配编写完整程序。
- [开发工具与排错](/zh/tooling/)：了解如何阅读 `HoleReport` 并用 `spore check-fill` 验证候选填洞。
- [标准库参考](/zh/reference/stdlib/)：查阅 `Nat`、`Int`、`Id` 与 `List` 消去器签名。

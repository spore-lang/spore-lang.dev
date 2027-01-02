---
title: Integers and rationals
description: Construct integers and rational numbers from natural numbers, prove equivalence and group laws, and run `1/2 + 1/3` in your browser.
sidebar:
  order: 3
---

Builtin `Int` handles everyday arithmetic directly. To see how mathematical numbers and algebraic laws work inside Spore from first principles, you can also construct the integers `Z` and the rationals `Rat` purely from `builtin.Nat` and prove their properties without axioms.

You can run and edit the complete file directly in your browser in the [Spore Playground](https://spore-lang.dev/playground/?example=rationals), or copy the full program at the bottom of this page into `rationals.sp` and run:

```bash
spore check rationals.sp
spore test rationals.sp
spore run rationals.sp
```

## 1. Semiring lemmas on `Nat`

In `builtin`, both `Nat.plus` (`+`) and `Nat.multiply` (`*`) induct on their **second** argument (`Nat.Zero` and `Nat.Succ`). As a result:

- `a + zero` reduces definitionally to `a`, while `zero + n ~= n` requires `Nat.induct` (`nat_zero_left`).
- `a * zero` reduces definitionally to `zero`, while `zero * n ~= zero` and distributivity (`nat_mul_add_left`) are proven by induction.
- Using `pred(n) = Nat.induct(_ => Nat, zero, (k, _) => k, n)` gives right-cancellation (`nat_add_cancel_right`) in four lines: peeling one `next` constructor from both sides of `a + next(k) ~= b + next(k)` yields the inductive hypothesis at `k`.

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

We also prove `nat_swap_mid` (`(a + b) + (c + d) ~= (a + c) + (b + d)`), `nat_mul_assoc`, `nat_mul_rot`, and `nat_mul_swap_outer` so later proofs over difference pairs stay compact.

## 2. Constructing integers `Z` as difference pairs

A classic constructive encoding represents an integer as a pair `(pos, neg)` standing for `pos - neg`. Two pairs represent the same integer under `ZEq` when their cross-sums match, avoiding subtraction completely:

```spore
type Z {
    pub field pos: Nat;
    pub field neg: Nat;
}

fn ZEq(x: Z, y: Z) -> Type@<0> {
    (x.pos + y.neg) ~= (y.pos + x.neg)
}
```

Transitivity (`z_eq_trans`) adds `(y.neg + y.pos)` to both sides, rewrites via `hxy` and `hyz`, and cancels `(y.neg + y.pos)` with `nat_add_cancel_right`. From there, component-wise addition (`z_add`) and negation (`z_neg`, swapping `pos` and `neg`) satisfy:

- `z_add_well_defined`: equivalent inputs produce equivalent sums (`ZEq(x1, x2)` and `ZEq(y1, y2)` imply `ZEq(z_add(x1, y1), z_add(x2, y2))`).
- `z_add_zero_right`, `z_add_assoc`, `z_add_comm`: abelian monoid laws modulo `ZEq`.
- `z_add_inv`: `ZEq(z_add(a, z_neg(a)), z_zero)`.
- `z_scale_respects`, `z_scale_add`, `z_scale_assoc`, `z_scale_congr`: scaling a `Z` by a `Nat` preserves `ZEq` and distributes over `z_add`.

## 3. Constructing rationals `Rat` with strictly positive denominators

Instead of storing an equality proof next to every denominator, a `Rat` stores `den: Nat` and interprets its denominator as `next(den) = den + 1 >= 1`. Zero denominators become unrepresentable by construction.

```spore
type Rat {
    pub field num: Z;
    pub field den: Nat;
}

# next(den_mul(d1, d2)) equals next(d1) * next(d2) definitionally.
fn den_mul(d1: Nat, d2: Nat) -> Nat { (next(d1) * d2) + d1 }

fn QEq(p: Rat, q: Rat) -> Type@<0> {
    ZEq(z_scale(next(q.den), p.num), z_scale(next(p.den), q.num))
}
```

Notice the helper `den_mul`: because `Nat.multiply(a, next(b))` unfolds definitionally to `(a * b) + a`, `next(den_mul(d1, d2))` reduces definitionally to `next(d1) * next(d2)`. Rational equality `QEq` compares cross-multiplied numerators under `ZEq`, so `1/2` (`den: n1`) and `2/4` (`den: n3`) satisfy `QEq(half, two_fourths)` by `refl(n4)`.

With `q_transport_term` reordering `z_scale` factors using `nat_mul_swap_outer` and `nat_mul_rot`, `q_add_well_defined` proves the Setoid congruence law:

```spore
fn q_add_well_defined(p1: Rat, p2: Rat, q1: Rat, q2: Rat, hp: QEq(p1, p2), hq: QEq(q1, q2)) ->
    QEq(q_add(p1, q1), q_add(p2, q2))
```

In concrete terms, replacing `1/2` with `2/4` preserves equivalence after adding `1/3` (`sum_equiv`), while `q_add_comm` proves commutativity and `q_add_inv` proves `QEq(q_add(p, q_neg(p)), q_zero)`. Calling `spore run` evaluates `q_to_pair(q_add(half, third))` to `(5, 6)`, and `spore test` runs `test_z_inverse`, `test_rat_add`, and `test_rat_inverse`.

## 4. Try breaking a proof

Open the [Integers and rationals preset](https://spore-lang.dev/playground/?example=rationals) or save the complete file locally and try two small edits:

1. In `z_neg`, replace `Z { pos: x.neg, neg: x.pos }` with `Z { pos: x.pos, neg: x.neg }` and click **Check only** (or run `spore check`). Type checking rejects `z_add_inv` with `ambiguous_argument` because `a + a` no longer matches `z_zero`.
2. Restore `z_neg`, then change the numerator of `two_fourths` from `z_of_nat(n2)` to `z_of_nat(n3)`. Both `test_z_inverse` and `test_rat_inverse` stay true, yet `half_eq_two_fourths` fails immediately with `type_mismatch` because `n4` does not equal `n6`.

**Scope boundary.** Unary `Nat` makes structural induction and algebraic laws transparent with zero axioms, so it works well for foundational specifications and small fractions. For large-integer computation or host I/O, convert to builtin `Int` (`z_to_int`, `q_to_pair`) or use `Int` directly.

<details>
<summary>Complete standalone file: <code>rationals.sp</code></summary>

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

- [Learn Spore](/language/) covers records, refinements, pattern matching, and mutable state.
- [Tools and troubleshooting](/tooling/) shows how to inspect `HoleReport` JSON and test candidate fills with `spore check-fill`.
- [Standard library](/reference/stdlib/) documents `Nat`, `Int`, `Id`, and `List` eliminators.

static Count = Int when (self >= 0);
static empty: Count = 0;
fn inc(n: Count) -> Count {
    Count {
        value: n + 1,
        valid: Int.succ_nonneg(n, n.valid)
    }
}

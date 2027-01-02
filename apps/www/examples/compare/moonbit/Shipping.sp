fn free(n: Int) -> Bool {
    n >= 9900
}

fn rule(n: Int) -> (free(n) ~= (n >= 9900)) {
    refl(n >= 9900)
}

fn main() -> Bool { free(9900) }

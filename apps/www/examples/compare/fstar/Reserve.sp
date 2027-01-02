static Room = Int when (self < 10);
static Used = Int when (self <= 10);

fn reserve(n: Room) -> Used {
    Used {
        value: n + 1,
        valid: Int.add_one_le_of_lt(n, 10, n.valid)
    }
}

fn main() -> Int { reserve(9) }

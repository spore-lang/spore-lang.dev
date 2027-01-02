fn step(n: Int, delta: Int) -> Int { n + delta }

fn balance(n: Int, xs: List[Int]) -> Int {
    List.fold_left[Int, Int](step, n, xs)
}

fn resume(n: Int, xs: List[Int], ys: List[Int]) -> (
    balance(n, List.append[Int](xs, ys))
        ~= balance(balance(n, xs), ys)
) {
    List.fold_left_append[Int, Int](step, n, xs, ys)
}

fn main() -> Int { balance(balance(10, [3, -2]), [5]) }

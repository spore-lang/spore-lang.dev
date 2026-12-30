use std::cell::Cell;
fn main() {
    let n = Cell::new(0);
    let a = &n;
    let b = &n;
    a.set(1);
    println!("{}", b.get());
}

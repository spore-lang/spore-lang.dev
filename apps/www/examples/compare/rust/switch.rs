fn flip(b: bool) -> bool {
    if b { false } else { true }
}
fn twice(b: bool) -> bool {
    flip(flip(b)) == b
}

fn main() {
    println!("{} {}", twice(false), twice(true));
}

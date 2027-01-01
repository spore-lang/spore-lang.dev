fn flip(_b: bool) -> bool {
    true
}
fn twice(b: bool) -> bool {
    flip(flip(b)) == b
}

fn main() {
    println!("{} {}", twice(false), twice(true));
}

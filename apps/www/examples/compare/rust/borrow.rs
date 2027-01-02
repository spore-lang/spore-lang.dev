fn tag(frame: &[u8]) -> Option<&u8> {
    frame.first()
}

fn main() {
    let mut frame = vec![7, 9];
    let first = tag(&frame);
    frame.clear();
    println!("{first:?}");
}

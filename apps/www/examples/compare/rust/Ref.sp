fn main() ~> Int {
    let a = Ref.new(0);
    let b = a;
    Ref.set(a, 1);
    Ref.get(b)
}

fn funext[
    A: Type, B: A -> Type,
    f: (x: A) -> B(x), g: (x: A) -> B(x)
](
    pointwise: (x: A) -> (f(x) ~~ g(x)),
) -> (f ~~ g) {
    @i => (x: A) => pointwise(x)@i
}

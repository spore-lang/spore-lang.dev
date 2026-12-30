fn flip(b: Bool) -> Bool {
    if b { true } else { true }
}
fn twice(b: Bool) -> (flip(flip(b)) ~= b) {
    match b {
        Bool.True {} => refl(true),
        Bool.False {} => refl(false),
    }
}

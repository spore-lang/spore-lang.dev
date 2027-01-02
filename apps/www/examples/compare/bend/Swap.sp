type Row {
    pub field left: Nat;
    pub field right: Nat;
}

fn swap(r: Row) -> Row {
    Row { left: r.right, right: r.left }
}

fn twice(r: Row) -> (swap(swap(r)) ~= r) {
    refl(r)
}

fn once(a: Nat, b: Nat) -> (
    swap(Row { left: a, right: b }) ~=
    Row { left: b, right: a }
) {
    refl(Row { left: b, right: a })
}

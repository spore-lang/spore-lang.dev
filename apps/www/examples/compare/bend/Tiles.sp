import numeric;

static Tile = List[Byte];

fn negative(p: Byte) -> Byte {
    numeric.U8.subtract_sat(255u8, p)
}

fn paint(xs: Tile) -> Tile {
    List.map[Byte, Byte](negative, xs)
}

fn invert(tiles: List[Tile]) -> List[Tile] {
    List.parallel_map[Tile, Tile](paint, tiles)
}

fn serial(tiles: List[Tile]) -> List[Tile] {
    List.map[Tile, Tile](paint, tiles)
}

fn same() -> (invert ~~ serial) {
    @i => tiles => serial(tiles)
}

fn black() -> (negative(0u8) ~= 255u8) {
    refl(255u8)
}

# Spore v0.0.1-alpha.6. Run `spore check Tiles.sp` and `spore run Tiles.sp`.
# These eight one-byte tiles show output order and run sequentially.
fn main() -> List[Tile] {
    invert([
        [0u8], [32u8], [64u8], [96u8],
        [128u8], [160u8], [192u8], [255u8]
    ])
}

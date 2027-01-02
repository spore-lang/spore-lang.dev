import Base

type Tiles is Type:
  Tile{pixels: List<U32>}
  Join{left: Tiles, right: Tiles}

def negative(p: U32) -> U32:
  (255 - p : U32)

def paint(xs: List<U32>) -> List<U32>:
  List.map(~U32, ~U32, ~negative, xs)

def invert(img: Tiles) -> Tiles:
  match img:
    case Tile{xs}:
      Tile{paint(xs)}
    case Join{l, r}:
      a b = invert(l) invert(r)
      Join{a, b}

def serial(img: Tiles) -> Tiles:
  match img:
    case Tile{xs}:
      Tile{paint(xs)}
    case Join{l, r}:
      Join{serial(l), serial(r)}

law same:
  for img: Tiles
  {invert(img) == serial(img) : Tiles}

law black:
  {negative(0) == 255 : U32}

def same(img):
  match img:
    case Tile{xs}:
      {==}
    case Join{l, r}:
      %same(l) : {Join{invert(l), invert(r)} == Join{_, serial(r)} : Tiles}
      %same(r) : {Join{invert(l), invert(r)} == Join{invert(l), _} : Tiles}
      {==}

def black():
  {==}

# Bend 2.0.41. Callers supply grayscale values in 0..255.
# Check both laws with `bend tiles.bend --verdict`.
# Build with `bend tiles.bend -o tiles` and run `./tiles`.
# Use invert instead of invert! here to select the CPU.
def main() -> Tiles:
  invert!(Join{
    Join{Join{Tile{[0]}, Tile{[32]}}, Join{Tile{[64]}, Tile{[96]}}},
    Join{Join{Tile{[128]}, Tile{[160]}}, Join{Tile{[192]}, Tile{[255]}}}
  })

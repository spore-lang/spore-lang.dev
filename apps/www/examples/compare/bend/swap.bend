import Base

type Row is Data:
  Row{left: Nat, right: Nat}

def swap(r: Row) -> Row:
  Row{a, b} = r
  Row{b, a}

law twice:
  for r: Row
  {swap(swap(r)) == r : Row}

def twice(r):
  Row{a, b} = r
  {==}

law once:
  for a: Nat
  for b: Nat
  {swap(Row{a, b}) == Row{b, a} : Row}

def once(a, b):
  {==}

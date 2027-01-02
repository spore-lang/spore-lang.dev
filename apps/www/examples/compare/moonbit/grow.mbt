fn grow(n : Int) -> Int where {
  proof_ensure: res => res == n + 1,
} {
  n + 1
}

pub fn free(n : Int) -> Bool {
  n >= 9900
}

test "free shipping from 99 yuan" {
  assert_false(free(9899))
  assert_true(free(9900))
  assert_true(free(9901))
}

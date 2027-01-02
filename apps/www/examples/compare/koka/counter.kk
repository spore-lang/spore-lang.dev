effect counter {
  fun next() : int
}

fun twice(tick : () -> e int) : e int {
  tick() + tick()
}

fun count() : int {
  var n := 10
  with handler {
    fun next() { n := n + 1; n }
  }
  twice(next)
}

fun main() { println(count()) }

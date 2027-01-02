effect counter {
  fun next() : int
}

fun twice(tick : () -> <counter|e> int) : <counter|e> int {
  tick() + tick()
}

fun run_counter(action : () -> <counter|e> a) : e a {
  var n := 10
  with handler {
    fun next() { n := n + 1; n }
  }
  action()
}

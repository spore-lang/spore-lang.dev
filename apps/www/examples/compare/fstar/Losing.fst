module Losing

type count = x:int{x >= 0}
let inc (n:count) : count = n - 1

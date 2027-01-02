module Reserve

type room = n:int{n < 10}
type used = n:int{n <= 10}

let reserve (n:room) : used = n + 1

let last = reserve 9

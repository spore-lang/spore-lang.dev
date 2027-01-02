def step (n delta : Int) : Int := n + delta

def balance (n : Int) (xs : List Int) : Int :=
  xs.foldl step n

theorem resume (n : Int) (xs ys : List Int) :
    balance n (xs ++ ys) =
      balance (balance n xs) ys := by
  exact List.foldl_append

#eval balance (balance 10 [3, -2]) [5]

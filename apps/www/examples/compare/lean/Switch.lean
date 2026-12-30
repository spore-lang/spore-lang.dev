def flipLight (b : Bool) : Bool :=
  if b then false else true

theorem twice (b : Bool) :
    flipLight (flipLight b) = b := by
  cases b <;> rfl

theorem direct (b : Bool) :
    flipLight (flipLight b) = b :=
  match b with
  | false => rfl
  | true => rfl

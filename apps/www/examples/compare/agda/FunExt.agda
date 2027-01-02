{-# OPTIONS --cubical #-}

open import Agda.Builtin.Cubical.Path

funExt : {A : Set} {B : A → Set} {f g : (x : A) → B x}
       → ((x : A) → f x ≡ g x)
       → f ≡ g
funExt p i x = p x i

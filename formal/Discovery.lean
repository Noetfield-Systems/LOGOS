import Lean

-- A target factoring through observations cannot distinguish identical observations.
theorem observation_fiber {W O T : Type} (observe : W → O) (decode : O → T)
    (a b : W) (h : observe a = observe b) : decode (observe a) = decode (observe b) := by
  rw [h]

-- Postprocessing preserves observational equivalence.
theorem postprocess {W O P : Type} (observe : W → O) (f : O → P)
    (a b : W) (h : observe a = observe b) : f (observe a) = f (observe b) := by
  rw [h]

-- Adding a fixed natural-number cost preserves objective order.
theorem additive_cost_order (a b c : Nat) (h : a ≤ b) : a + c ≤ b + c := by
  exact Nat.add_le_add_right h c

-- Translation of cost cannot alter a tied optimum.
theorem equal_cost (a b c : Nat) (h : a = b) : a + c = b + c := by
  rw [h]


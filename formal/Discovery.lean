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



-- Exact identifiability is preserved under observation refinement.
theorem refinement_identifies {W O P T : Type} (fine : W → P) (coarse : W → O)
    (target : W → T) (forget : P → O) (decode : O → T)
    (h : ∀ w, coarse w = forget (fine w))
    (d : ∀ w, target w = decode (coarse w)) :
    ∃ recover : P → T, ∀ w, target w = recover (fine w) := by
  refine ⟨fun p => decode (forget p), ?_⟩
  intro w
  rw [d w, h w]

-- No deterministic decoder can recover distinct targets on an identical fiber.
theorem no_decoder_on_collision {W O T : Type} (obs : W → O) (target : W → T)
    (a b : W) (same : obs a = obs b) (different : target a ≠ target b) :
    ¬ (∃ decode : O → T, ∀ w, target w = decode (obs w)) := by
  intro h
  obtain ⟨decode, correct⟩ := h
  apply different
  rw [correct a, correct b, same]

-- Bijective relabeling (expressed using a left inverse) cannot destroy fibers.
theorem recoding_preserves_fibers {W O P : Type} (obs : W → O) (encode : O → P)
    (decode : P → O) (leftInv : ∀ o, decode (encode o) = o) (a b : W) :
    encode (obs a) = encode (obs b) ↔ obs a = obs b := by
  constructor
  · intro h
    have k := congrArg decode h
    simpa only [leftInv] using k
  · intro h
    rw [h]


/-!
# QLF_Shor9_RecoveryTable
Concrete 64-entry (actually 2^6 = 64 for the six Z-stabilizers + 2 phase bits)
minimum-weight recovery lookup table for the 9-qubit Shor code.

The six Z-stabilizers give a 6-bit syndrome that identifies which qubit
(if any) suffered a bit-flip inside its block.  The two X-stabilizers
give a 2-bit phase syndrome that identifies which block needs a Z correction.
We pack the full 8-bit syndrome into a Fin 256 index for convenience,
but only the first 64 + phase combinations are used in practice.
-/

import Mathlib.Data.Fin.Basic
import Mathlib.Data.Bool.Basic
import Mathlib.Data.Vector.Basic

namespace QLF.Shor9

/-- Single-qubit Pauli as two bits. -/
structure Pauli where
  x : Bool
  z : Bool
  deriving DecidableEq, Repr, Inhabited

namespace Pauli
  def I : Pauli := ⟨false, false⟩
  def X : Pauli := ⟨true,  false⟩
  def Z : Pauli := ⟨false, true⟩
  def Y : Pauli := ⟨true,  true⟩
  def mul (p q : Pauli) : Pauli := ⟨xor p.x q.x, xor p.z q.z⟩
end Pauli

/-- 9-qubit Pauli (function from qubit index). -/
def Pauli9 := Fin 9 → Pauli

def Pauli9.I : Pauli9 := fun _ => Pauli.I

/-- Decode a 2-bit block syndrome into a minimum-weight X recovery
    on the three qubits of that block. -/
def decodeBlock (s0 s1 : Bool) : Pauli × Pauli × Pauli :=
  match s0, s1 with
  | false, false => (Pauli.I, Pauli.I, Pauli.I)   -- no error
  | true,  false => (Pauli.X, Pauli.I, Pauli.I)   -- X on first
  | false, true  => (Pauli.I, Pauli.I, Pauli.X)   -- X on third
  | true,  true  => (Pauli.I, Pauli.X, Pauli.I)   -- X on second

/-- Phase correction from the two X-stabilizer bits. -/
def phaseCorrection (p0 p1 : Bool) : Pauli9 :=
  match p0, p1 with
  | false, false => Pauli9.I
  | true,  false => fun i => if i.val < 3 then Pauli.Z else Pauli.I          -- block A
  | false, true  => fun i => if i.val ≥ 6 then Pauli.Z else Pauli.I          -- block C
  | true,  true  => fun i => if 3 ≤ i.val ∧ i.val < 6 then Pauli.Z else Pauli.I  -- block B

/-- Build the full 9-qubit recovery Pauli from an 8-bit syndrome
    (6 Z-bits + 2 phase bits). -/
def buildRecovery (s : Vector Bool 8) : Pauli9 :=
  let b0 := (s[0], s[1])
  let b1 := (s[2], s[3])
  let b2 := (s[4], s[5])
  let ph := (s[6], s[7])
  let (r0a, r0b, r0c) := decodeBlock b0.1 b0.2
  let (r1a, r1b, r1c) := decodeBlock b1.1 b1.2
  let (r2a, r2b, r2c) := decodeBlock b2.1 b2.2
  let phase := phaseCorrection ph.1 ph.2
  fun i =>
    let bitFlip : Pauli :=
      match i.val with
      | 0 => r0a | 1 => r0b | 2 => r0c
      | 3 => r1a | 4 => r1b | 5 => r1c
      | 6 => r2a | 7 => r2b | 8 => r2c
      | _ => Pauli.I
    Pauli.mul bitFlip (phase i)

/-- Convert a natural number < 256 into an 8-bit Vector. -/
def natToSyndrome (n : ℕ) : Vector Bool 8 :=
  Vector.ofFn (fun i : Fin 8 => (n >>> i.val) % 2 == 1)

/-- The concrete recovery table: index → Pauli9.
    Only indices 0..255 are defined; the physically relevant
    syndromes are those whose bit pattern matches a measured stabilizer outcome. -/
def recoveryTable : Fin 256 → Pauli9 :=
  fun idx => buildRecovery (natToSyndrome idx.val)

/-- Convenience: recover from a concrete list of 8 syndrome bits. -/
def recoverFromList (bits : List Bool) : Pauli9 :=
  if h : bits.length = 8 then
    recoveryTable ⟨(bits.foldl (fun acc b => acc * 2 + if b then 1 else 0) 0), by omega⟩
  else
    Pauli9.I

/-! ## Verification helpers -/

/-- Identity recovery for the zero syndrome. -/
theorem zero_syndrome_identity :
    recoveryTable 0 = Pauli9.I := by
  -- all bits false → decodeBlock returns I on every block, phaseCorrection returns I
  native_decide

/-- Example: single X error on qubit 0 produces syndrome that recovers X on qubit 0. -/
-- (left as a concrete check once the full table is evaluated)

end QLF.Shor9

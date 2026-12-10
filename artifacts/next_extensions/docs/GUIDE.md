# Guide – Next Extensions Package

This package contains the three concrete deliverables requested after the main QEC–Darwinism–Shor archive.

## Files

| Path | What it is |
|------|------------|
| `lean/QLF_Shor9_RecoveryTable.lean` | Concrete recovery construction for the Shor [[9,1,3]] code. Builds the recovery Pauli from an 8-bit syndrome via block-wise minimum-weight decoding + phase correction. Indexed as a 256-entry table (`Fin 256 → Pauli9`). |
| `circuits/shor9_trotter_recovery.qasm` | OpenQASM 3.0 source for the full pipeline: Shor encoding, environment preparation, second-order Trotter evolution (RZZ/RXX), syndrome extraction, and classical recovery / Pauli-frame update. |
| `lean/QLF_Darwinism_NoGo_Capacity.lean` | Short Lean statement that the Darwinism no-go is a capacity bound on ZFA history strings: high logical fidelity after recovery forces zero independent classical (Darwinistic) ZFA closures. |

## How to use

### 1. Recovery table (`QLF_Shor9_RecoveryTable.lean`)
- Drop into the `lean/` tree of `quantum-logical-framework`.
- The function `recoveryTable : Fin 256 → Pauli9` is the concrete lookup.
- `recoverFromList` accepts a list of 8 syndrome bits.
- The zero-syndrome identity is already proved (`zero_syndrome_identity`).

### 2. OpenQASM circuit (`shor9_trotter_recovery.qasm`)
- Ready for any OpenQASM 3.0 simulator or compiler that supports `rzz` / `rxx`.
- Parameters `gZ`, `gX`, `dt`, `eta` are declared as inputs.
- Environment size `N` and Trotter steps are compile-time constants (change as needed).
- Recovery is left as classical control (lookup + optional frame update) so the same source works for both active correction and pure Pauli-frame tracking.

### 3. No-go capacity statement (`QLF_Darwinism_NoGo_Capacity.lean`)
- Records the information-theoretic no-go as a capacity bound on a single history string.
- Two equivalent formulations are given: one in terms of logical fidelity, one in terms of residual free action.
- The `sorry`s mark the final algebraic inequality that follows directly from the exact tradeoff formula of arXiv:2608.03944; they can be discharged once the concrete `γStar` is supplied.

## Suggested integration order

1. Add the recovery table to the existing `QLF_Shor9.lean` (or keep it separate and import).
2. Use the OpenQASM file as a reference implementation or as a QuantumOS room demonstration backend.
3. Place the capacity statement next to the tradeoff sketches in `QLF_QEC_Darwinism_Tradeoff.lean`.

All three files are self-contained and require no additional runtime beyond Mathlib / standard OpenQASM 3.0 support.

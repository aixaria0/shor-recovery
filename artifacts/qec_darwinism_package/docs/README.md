# QEC–Darwinism–Shor Package for rhovision-org

This package contains all material developed from the three repository messages onward:

- Synthesis of the exact QEC ↔ Quantum Darwinism tradeoff
- Full 9-qubit Shor code recovery channel and joint three-block map
- Native RZZ/RXX + continuous-time Trotter circuits
- Lean formalizations (tradeoff sketches, stabilizer formalism, Pauli frame tracking, complete Shor9)
- QuCalc / RhoQuCalc macros ready for QuantumOS rooms

## Contents

```
docs/
  QEC_Darwinism_Shor_Synthesis.md   – main synthesis document
  README.md                         – this file

lean/
  QLF_QEC_Darwinism_Tradeoff.lean   – tradeoff & no-go sketches
  QLF_PauliFrameTracking.lean       – classical Pauli-frame tracking
  QLF_Stabilizer_and_PauliFrame.lean – stabilizer formalism + frames
  QLF_Shor9.lean                    – complete 9-qubit Shor code

macros/
  darwinism_macros.qucalc           – QuCalc / RhoQuCalc macros

circuits/                           – (placeholder for future OpenQASM / circuit sources)
```

## Repositories

- https://github.com/rhovision-org/quantum-logical-framework
- https://github.com/rhovision-org/quantum-os
- https://github.com/rhovision-org/rholo

All formulae, operators and circuit descriptions are self-contained and ready for selective commit.

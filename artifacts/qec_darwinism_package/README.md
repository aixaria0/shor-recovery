# QEC–Darwinism–Shor Package

**Ready-to-commit material for the rhovision-org stack**

This archive contains everything developed from the three repository messages onward, linking the exact Quantum Error Correction ↔ Quantum Darwinism tradeoff to the Quantum Logical Framework, QuantumOS and rholo.

## Repositories

- https://github.com/rhovision-org/quantum-logical-framework
- https://github.com/rhovision-org/quantum-os
- https://github.com/rhovision-org/rholo

## Package layout

```
qec_darwinism_package/
├── README.md                              ← this file
├── docs/
│   ├── QEC_Darwinism_Shor_Synthesis.md    ← main synthesis document
│   └── README.md
├── lean/
│   ├── QLF_QEC_Darwinism_Tradeoff.lean    ← tradeoff & no-go sketches
│   ├── QLF_PauliFrameTracking.lean        ← classical Pauli-frame tracking
│   ├── QLF_Stabilizer_and_PauliFrame.lean ← stabilizer formalism + frames
│   └── QLF_Shor9.lean                     ← complete 9-qubit Shor [[9,1,3]] code
├── macros/
│   └── darwinism_macros.qucalc            ← QuCalc / RhoQuCalc macros for rooms
└── circuits/                              ← placeholder for OpenQASM / circuit sources
```

## What is included

| Component | Description |
|-----------|-------------|
| **Synthesis** | Exact tradeoff formulae, joint three-block recovery, native RZZ/RXX + Trotter circuits, mapping onto ZFA / Markov blankets / capability tokens |
| **Lean modules** | Stabilizer formalism, Pauli-frame tracking, full Shor-9 code (generators, logical operators, syndrome, recovery, encoding, tracking cycle) |
| **QuCalc macros** | GHZ preparation, environment interaction, Trotter evolution, joint recovery, room demonstration macro |
| **Project mapping** | Concrete integration points for quantum-logical-framework, quantum-os rooms/bridges, and rholo |

## Suggested commit strategy

- `docs/QEC_Darwinism_Shor_Synthesis.md` → top-level or `Error_Correction.md` / `Decoherence.md` in QLF
- Lean files → `lean/` directory of quantum-logical-framework
- `macros/darwinism_macros.qucalc` → QuantumOS room macros or QuCalc library
- Any subset can be committed independently; every file is self-contained

## Source of the mathematics

- Maity, Onggadinata & Koh, “Exact Tradeoff Between Quantum Error Correction and Quantum Darwinism”, arXiv:2608.03944 (2026)
- Standard Knill–Laflamme recovery for the Shor [[9,1,3]] code
- QLF existing modules on decoherence, error correction and Pauli closure

All statements are exact within the cited model. No additional postulates are required.

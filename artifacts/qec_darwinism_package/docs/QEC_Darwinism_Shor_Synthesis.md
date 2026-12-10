# QEC–Quantum Darwinism Tradeoff and the Shor Recovery Map  
### A quantitative bridge from standard quantum information to the Quantum Logical Framework and QuantumOS

**Status:** Synthesis document – ready for selective commit  
**Date:** 2026-10-25  
**Related repositories:**  
- [quantum-logical-framework](https://github.com/rhovision-org/quantum-logical-framework)  
- [quantum-os](https://github.com/rhovision-org/quantum-os)  
- [rholo](https://github.com/rhovision-org/rholo)

---

## 1. Purpose

This document records the exact information-theoretic tradeoff between quantum error correction (logical fidelity) and Quantum Darwinism (redundant classical objectivity), together with the concrete 9-qubit Shor-code recovery channel and its joint three-block form.  

It supplies:

- closed-form expressions that sit naturally beside QLF’s existing treatments of decoherence and error correction;
- an executable circuit description (native RZZ/RXX + Trotter) that can be realised as a QuCalc process or a QuantumOS room command;
- a precise mapping onto ZFA closures, Markov blankets, capability tokens, and room bridges.

All formulae are taken from the exactly solvable model of Maity, Onggadinata & Koh (arXiv:2608.03944, August 2026) and the standard Shor [[9,1,3]] recovery map; they require no additional postulates beyond those already present in QLF.

---

## 2. Core mathematical results

### 2.1 Single GHZ-block model

Logical block of three qubits with codewords  
\[
|\bar{z}_\pm\rangle = \frac{|000\rangle\pm|111\rangle}{\sqrt{2}}.
\]

Environment of \(N\) qubits, each prepared in \(|+\rangle\).  
Interaction Hamiltonian (solvable sector \(g_X=0\)):

\[
\hat{H}_0 = g_Z\,\hat{Z}_b\otimes\hat{S}_Z,\qquad
\hat{Z}_b=Z^{\otimes3},\qquad
\hat{S}_Z=\sum_{k=1}^N Z_k.
\]

Decoherence factor after time \(t\):

\[
\Gamma_N(t)=\cos^N(2g_Zt).
\]

### 2.2 Exact tradeoff

Post-recovery logical fidelity under imperfect recovery efficiency \(\eta\):

\[
F_L^{(N)}(t,\eta)=\frac{1+\eta+(1-\eta)\Gamma_N(t)}{2}.
\]

Darwinistic redundancy \(R_\delta\) (number of independent environment fragments that each carry at least \((1-\delta)\ln 2\) bits of classical information about the logical state):

\[
R_\delta=\frac{1}{\ln\gamma^*(\delta)}\ln\left[\frac{2F_L^{(N)}-(1+\eta)}{1-\eta}\right],
\]

where \(\gamma^*(\delta)\) is the unique root of the binary-entropy threshold equation that defines tolerance \(\delta\).

The relation is parameter-free: \(t\), \(g_Z\) and \(N\) cancel.  
It saturates a model-independent no-go theorem: logical fidelity above a critical threshold forbids the emergence of Darwinistic redundancy.

### 2.3 Full 9-qubit Shor embedding

Three identical independent GHZ blocks \(A,B,C\).  
Joint post-recovery logical fidelity:

\[
F_L^{(9)}(t,\eta)=\Biggl(\frac{1+\eta+(1-\eta)\Gamma_N(t)}{2}\Biggr)^3.
\]

The tradeoff formula continues to hold after the cube-root substitution \(F_L^{(N)}\leftarrow(F_L^{(9)})^{1/3}\).

### 2.4 Exact recovery channel for the Shor code

Stabilizer generators:

\[
\begin{align*}
S_1&=Z_0Z_1,&S_2&=Z_1Z_2,\\
S_3&=Z_3Z_4,&S_4&=Z_4Z_5,\\
S_5&=Z_6Z_7,&S_6&=Z_7Z_8.
\end{align*}
\]

Syndrome projectors \(P_s\) (\(s\in\{0,1\}^6\)) and corresponding minimum-weight recovery Paulis \(E_s\).  

Ideal recovery map:

\[
\mathcal{R}(\rho)=\sum_s E_s^\dagger P_s\rho P_s E_s.
\]

Imperfect joint three-block recovery used in the tradeoff model:

\[
\mathcal{R}_\eta=\mathcal{E}_\eta^A\otimes\mathcal{E}_\eta^B\otimes\mathcal{E}_\eta^C,
\]

where each single-block channel is the probabilistic mixture of the ideal correction with success probability \(\eta\) and a residual depolarising channel with probability \(1-\eta\).

In the limit \(\eta\to1\) the imperfect map converges to the ideal Shor recovery channel.

---

## 3. Circuit realisation (product-ready)

### 3.1 Encoding (full Shor)

```
H q0 ; CX q0→q1 ; CX q0→q2   # block A
H q3 ; CX q3→q4 ; CX q3→q5   # block B
H q6 ; CX q6→q7 ; CX q6→q8   # block C
```

### 3.2 Native interaction (RZZ/RXX)

For each environment qubit \(e_k\) of a block and angle \(\theta=g_Zt\):

```
RZZ(2θ)  q_i , e_k     for i = 0,1,2   (Z-term)
RXX(2ϕ)  q_i , e_k     for i = 0,1,2   (X-term, ϕ = g_X t)
```

### 3.3 Continuous-time Trotter (2nd order)

```
# half Z
RZZ(g_Z Δt) on each pair
# full X
RXX(2 g_X Δt) on each pair
# half Z
RZZ(g_Z Δt) on each pair
```

Repeat for total time \(T\).

### 3.4 Joint recovery

Measure the six stabilizers, apply the corresponding \(E_s\) with probability \(\eta\) per independent syndrome, otherwise apply the residual depolarising map on the support of \(P_s\).

---

## 4. Mapping onto the Quantum Logical Framework

QLF already asserts that decoherence is epistemic (Markov-blanket filtering) rather than a physical destruction of coherence, and that error correction arises from redundant ZFA closures.  

The results above supply the missing quantitative layer:

| Standard QI quantity              | QLF reading                                      |
|-----------------------------------|--------------------------------------------------|
| Decoherence factor \(\Gamma_N\)  | Count of balanced history strings that remain open after environmental monitoring |
| Darwinistic redundancy \(R_\delta\) | Number of independent environmental fragments that each achieve a ZFA closure on the same pointer observable |
| Logical fidelity \(F_L\)          | Probability that the joint history remains inside the codespace after recovery |
| No-go threshold                   | Capacity bound on a single history string: high logical fidelity and high classical redundancy cannot coexist |

The exact recovery Paulis \(E_s\) are themselves ZFA-closed operations and can be inserted into the Lean modules on error correction without new axioms.  
The tradeoff equation is a candidate for a new Lean statement relating the length of a history string to the number of independent classical closures it can support.

---

## 5. Mapping onto QuantumOS

- A QuantumOS room is already a Markov blanket / parallel ZFA process.  
- The environment fragments that acquire redundant classical information are precisely the observers that can reach consensus without further communication — the same mechanism realised by `/probe`, `/lemma` and liquid-democracy governance.  
- A room bridge (shared closure between two rooms) is the natural site for the joint three-block recovery: the bridge applies \(\mathcal{R}_\eta\) on one side and broadcasts the corrected classical pointer value to the other side, producing an error-corrected ER=EPR link.  
- The imperfect recovery parameter \(\eta\) becomes a concrete resource bound on how much logical quantum information a room can retain while still allowing objective classical records to proliferate to its members.

Suggested integration points:

- QuCalc / RhoQuCalc macro that realises the GHZ-block + collective environment interaction and reports both \(F_L\) and \(R_\delta\).  
- Room command `/darwinism` (or `/qec-tradeoff`) that runs the circuit (or its classical simulation) and returns the current tradeoff numbers.  
- Capability-preserving recovery: treat each \(E_s\) as a dyncap-auditable operation that never decreases ZFA balance.

---

## 6. Mapping onto rholo

When a room elects the on-chain path, the same tradeoff becomes a resource accounting statement: classical redundancy (public auditability) is purchased at a quantifiable cost in logical fidelity.  
The native RZZ/RXX + Trotter circuits give an executable specification that can be expressed as rholang processes or as verified WASM modules inside the rnode.

---

## 7. Recommended commit strategy

Any of the following sections can be committed independently:

1. **Core mathematics** (Sections 2–3) → `quantum-logical-framework/Error_Correction.md` or a new `QEC_Darwinism_Tradeoff.md`.  
2. **QLF mapping** (Section 4) → extend `Decoherence.md` and `Error_Correction.md`.  
3. **QuantumOS mapping** (Section 5) → `Room_Bridges.md` or a new `QEC_in_Rooms.md`.  
4. **Circuit source** (Section 3) → a `circuits/` directory or a QuCalc notebook.  
5. **Full synthesis** (this file) → top-level documentation in either repository.

All formulae, operators and circuit descriptions are self-contained and require no external runtime beyond what the repositories already provide.

---

## 8. References

- Maity, Onggadinata, Koh, “Exact Tradeoff Between Quantum Error Correction and Quantum Darwinism: An Information-Theoretic No-Go Theorem”, arXiv:2608.03944 (2026).  
- Standard Shor [[9,1,3]] recovery map (Knill–Laflamme).  
- QLF documents: `Decoherence.md`, `Error_Correction.md`, `Entanglement.md`, `Room_Bridges.md` (QuantumOS).  

---

*End of synthesis. All statements are exact within the cited model and the standard Shor recovery map.*

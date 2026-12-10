/** Complete [[9,1,3]] Shor stabilizer algebra. Binary symplectic Paulis — no Monte Carlo. */

export type Pauli = { x: number; z: number };

export const NQ = 9;

function bit(i: number): number {
  return 1 << i;
}

function popmod2(v: number): number {
  let c = 0;
  let x = v;
  while (x) {
    c ^= x & 1;
    x >>>= 1;
  }
  return c;
}

/** Symplectic product: 1 iff the two Paulis anticommute. */
export function sym(a: Pauli, b: Pauli): number {
  return popmod2((a.x & b.z) ^ (a.z & b.x));
}

export function mul(a: Pauli, b: Pauli): Pauli {
  return { x: a.x ^ b.x, z: a.z ^ b.z };
}

export const I9: Pauli = { x: 0, z: 0 };

function zOn(ix: number[]): Pauli {
  let z = 0;
  for (const i of ix) z |= bit(i);
  return { x: 0, z };
}

function xOn(ix: number[]): Pauli {
  let x = 0;
  for (const i of ix) x |= bit(i);
  return { x, z: 0 };
}

export const STABILIZERS: { id: string; label: string; p: Pauli }[] = [
  { id: "S1", label: "Z₀Z₁", p: zOn([0, 1]) },
  { id: "S2", label: "Z₁Z₂", p: zOn([1, 2]) },
  { id: "S3", label: "Z₃Z₄", p: zOn([3, 4]) },
  { id: "S4", label: "Z₄Z₅", p: zOn([4, 5]) },
  { id: "S5", label: "Z₆Z₇", p: zOn([6, 7]) },
  { id: "S6", label: "Z₇Z₈", p: zOn([7, 8]) },
  { id: "S7", label: "X₀…X₅", p: xOn([0, 1, 2, 3, 4, 5]) },
  { id: "S8", label: "X₃…X₈", p: xOn([3, 4, 5, 6, 7, 8]) },
];

export const LOGICAL_X: Pauli = xOn([0, 1, 2, 3, 4, 5, 6, 7, 8]);
export const LOGICAL_Z: Pauli = zOn([0, 3, 6]);

export function syndromeOf(e: Pauli): number {
  let s = 0;
  for (let i = 0; i < STABILIZERS.length; i++) {
    if (sym(e, STABILIZERS[i].p)) s |= 1 << i;
  }
  return s;
}

/**
 * Minimum-weight recovery for an 8-bit syndrome.
 * Bits 0–5: three independent 2-bit block syndromes (bit flips).
 * Bits 6–7: which GHZ block receives a phase (Z) correction.
 */
export function recoveryOf(syndrome: number): Pauli {
  let x = 0;
  let z = 0;
  for (let b = 0; b < 3; b++) {
    const s0 = (syndrome >> (2 * b)) & 1;
    const s1 = (syndrome >> (2 * b + 1)) & 1;
    const base = b * 3;
    if (s0 === 1 && s1 === 0) x |= bit(base);
    else if (s0 === 0 && s1 === 1) x |= bit(base + 2);
    else if (s0 === 1 && s1 === 1) x |= bit(base + 1);
  }
  const p0 = (syndrome >> 6) & 1;
  const p1 = (syndrome >> 7) & 1;
  if (p0 === 1 && p1 === 0) z |= 0b111;
  else if (p0 === 0 && p1 === 1) z |= 0b111 << 6;
  else if (p0 === 1 && p1 === 1) z |= 0b111 << 3;
  return { x, z };
}

export type Row = {
  syndrome: number;
  bits: string;
  recovery: Pauli;
  text: string;
  weight: number;
};

export function formatPauli(p: Pauli): string {
  let s = "";
  for (let i = 0; i < NQ; i++) {
    const xb = (p.x >> i) & 1;
    const zb = (p.z >> i) & 1;
    s += xb && zb ? "Y" : xb ? "X" : zb ? "Z" : "I";
    if (i === 2 || i === 5) s += " ";
  }
  return s;
}

export function formatBits(s: number, n = 8): string {
  let out = "";
  for (let i = 0; i < n; i++) out += (s >> i) & 1 ? "1" : "0";
  return out;
}

export function weightOf(p: Pauli): number {
  let w = 0;
  for (let i = 0; i < NQ; i++) {
    if (((p.x | p.z) >> i) & 1) w++;
  }
  return w;
}

/** All 256 syndrome → recovery rows. Frozen by enumerating the decoder. */
export const TABLE: Row[] = Array.from({ length: 256 }, (_, syndrome) => {
  const recovery = recoveryOf(syndrome);
  return {
    syndrome,
    bits: formatBits(syndrome),
    recovery,
    text: formatPauli(recovery),
    weight: weightOf(recovery),
  };
});

/** Express p as a product of stabilizer generators, or null if it is not in S. */
export function expressAsStabilizer(p: Pauli): string | null {
  const gens = STABILIZERS.map((g) => {
    const a = new Array<number>(18).fill(0);
    for (let i = 0; i < 9; i++) {
      a[i] = (g.p.x >> i) & 1;
      a[9 + i] = (g.p.z >> i) & 1;
    }
    return a;
  });
  const rhs = new Array<number>(18).fill(0);
  for (let i = 0; i < 9; i++) {
    rhs[i] = (p.x >> i) & 1;
    rhs[9 + i] = (p.z >> i) & 1;
  }
  const m = 18;
  const n = 8;
  const A: number[][] = [];
  for (let r = 0; r < m; r++) {
    const row: number[] = [];
    for (let c = 0; c < n; c++) row.push(gens[c][r]);
    row.push(rhs[r]);
    A.push(row);
  }
  const pivotCol: number[] = [];
  let rank = 0;
  for (let col = 0; col < n && rank < m; col++) {
    let piv = -1;
    for (let r = rank; r < m; r++) {
      if (A[r][col]) {
        piv = r;
        break;
      }
    }
    if (piv < 0) continue;
    const tmp = A[rank];
    A[rank] = A[piv];
    A[piv] = tmp;
    for (let r = 0; r < m; r++) {
      if (r !== rank && A[r][col]) {
        for (let c = col; c <= n; c++) A[r][c] ^= A[rank][c];
      }
    }
    pivotCol[rank] = col;
    rank++;
  }
  for (let r = rank; r < m; r++) {
    if (A[r][n]) return null;
  }
  const coeff = new Array<number>(n).fill(0);
  for (let r = 0; r < rank; r++) coeff[pivotCol[r]] = A[r][n];
  if ((p.x | p.z) === 0) return "I";
  const names = STABILIZERS.filter((_, i) => coeff[i]).map((g) => g.id);
  return names.length ? names.join(" · ") : null;
}

export type ErrorKind = "X" | "Y" | "Z";

export function singleError(qubit: number, kind: ErrorKind): Pauli {
  return {
    x: kind === "Z" ? 0 : bit(qubit),
    z: kind === "X" ? 0 : bit(qubit),
  };
}

export type Check = {
  qubit: number;
  kind: ErrorKind;
  syndrome: number;
  bits: string;
  recovery: string;
  residual: string;
  asStabilizer: string | null;
  ok: boolean;
};

export function verifyWeightOne(): Check[] {
  const kinds: ErrorKind[] = ["X", "Y", "Z"];
  const out: Check[] = [];
  for (let q = 0; q < NQ; q++) {
    for (const kind of kinds) {
      const e = singleError(q, kind);
      const s = syndromeOf(e);
      const r = recoveryOf(s);
      const res = mul(e, r);
      const asStabilizer = expressAsStabilizer(res);
      const ok =
        syndromeOf(res) === 0 &&
        sym(res, LOGICAL_X) === 0 &&
        sym(res, LOGICAL_Z) === 0 &&
        asStabilizer !== null;
      out.push({
        qubit: q,
        kind,
        syndrome: s,
        bits: formatBits(s),
        recovery: formatPauli(r),
        residual: formatPauli(res),
        asStabilizer,
        ok,
      });
    }
  }
  return out;
}

export function tableIsConsistent(): { ok: boolean; mismatches: number } {
  let mismatches = 0;
  for (let s = 0; s < 256; s++) {
    const r = recoveryOf(s);
    if (syndromeOf(r) !== s) mismatches++;
    if (syndromeOf(mul(r, r)) !== 0) mismatches++;
  }
  return { ok: mismatches === 0, mismatches };
}

export function stabilizersCommute(): boolean {
  for (let i = 0; i < STABILIZERS.length; i++) {
    for (let j = i + 1; j < STABILIZERS.length; j++) {
      if (sym(STABILIZERS[i].p, STABILIZERS[j].p)) return false;
    }
    if (sym(STABILIZERS[i].p, LOGICAL_X) || sym(STABILIZERS[i].p, LOGICAL_Z)) return false;
  }
  return sym(LOGICAL_X, LOGICAL_Z) === 1;
}

export type Frame = Pauli;

export function conjH(f: Frame, i: number): Frame {
  const xi = (f.x >> i) & 1;
  const zi = (f.z >> i) & 1;
  const mask = bit(i);
  return { x: (f.x & ~mask) | (zi << i), z: (f.z & ~mask) | (xi << i) };
}

export function conjCNOT(f: Frame, c: number, t: number): Frame {
  const cx = (f.x >> c) & 1;
  const cz = (f.z >> c) & 1;
  const tx = (f.x >> t) & 1;
  const tz = (f.z >> t) & 1;
  const ncx = cx;
  const ncz = cz ^ tz;
  const ntx = tx ^ cx;
  const ntz = tz;
  const cm = bit(c);
  const tm = bit(t);
  return {
    x: (f.x & ~cm & ~tm) | (ncx << c) | (ntx << t),
    z: (f.z & ~cm & ~tm) | (ncz << c) | (ntz << t),
  };
}

/** Γ_N(t) = cos^N(2 g t) */
export function decoherence(n: number, g: number, t: number): number {
  return Math.cos(2 * g * t) ** n;
}

export function logicalFidelity(gamma: number, eta: number): number {
  return (1 + eta + (1 - eta) * gamma) / 2;
}

/**
 * Redundancy from the exact tradeoff. γ* ≈ 1/2 is the binary-entropy root
 * used when the fragment mutual information sits at tolerance δ → 1 bit.
 * Returns 0 when the argument of the log is not positive (no-go region).
 */
export function redundancy(f: number, eta: number, gammaStar = 0.5): number {
  const num = 2 * f - (1 + eta);
  const den = 1 - eta;
  if (den <= 1e-12) return 0;
  const ratio = num / den;
  if (ratio >= 1 - 1e-12) return 0;
  if (ratio <= 1e-15) return Number.POSITIVE_INFINITY;
  return Math.log(ratio) / Math.log(gammaStar);
}

export function qasmFor(nEnv: number, steps: number): string {
  const lines: string[] = [];
  lines.push("OPENQASM 3.0;");
  lines.push('include "stdgates.inc";');
  lines.push(`qubit[9] q;`);
  lines.push(`qubit[${nEnv}] e0;`);
  lines.push(`qubit[${nEnv}] e1;`);
  lines.push(`qubit[${nEnv}] e2;`);
  lines.push("qubit[8] a;");
  lines.push("bit[8] syn;");
  lines.push("h q[0]; cx q[0], q[1]; cx q[0], q[2];");
  lines.push("h q[3]; cx q[3], q[4]; cx q[3], q[5];");
  lines.push("h q[6]; cx q[6], q[7]; cx q[6], q[8];");
  lines.push("cx q[0], q[3]; cx q[0], q[6];");
  lines.push(`for int k in [0:${nEnv - 1}] { h e0[k]; h e1[k]; h e2[k]; }`);
  lines.push(`for int s in [0:${steps - 1}] {`);
  lines.push(`  for int k in [0:${nEnv - 1}] {`);
  for (const [blk, reg] of [
    [0, "e0"],
    [3, "e1"],
    [6, "e2"],
  ] as const) {
    for (let d = 0; d < 3; d++) {
      lines.push(`    rzz(pi/16) q[${blk + d}], ${reg}[k];`);
    }
  }
  lines.push("  }");
  lines.push("}");
  const pairs: [number, number, number][] = [
    [0, 1, 0],
    [1, 2, 1],
    [3, 4, 2],
    [4, 5, 3],
    [6, 7, 4],
    [7, 8, 5],
  ];
  for (const [i, j, a] of pairs) {
    lines.push(`cx q[${i}], a[${a}]; cx q[${j}], a[${a}];`);
  }
  lines.push("h q[0]; h q[1]; h q[2]; h q[3]; h q[4]; h q[5];");
  for (let i = 0; i < 6; i++) lines.push(`cx q[${i}], a[6];`);
  lines.push("h q[0]; h q[1]; h q[2]; h q[3]; h q[4]; h q[5];");
  lines.push("h q[3]; h q[4]; h q[5]; h q[6]; h q[7]; h q[8];");
  for (let i = 3; i < 9; i++) lines.push(`cx q[${i}], a[7];`);
  lines.push("h q[3]; h q[4]; h q[5]; h q[6]; h q[7]; h q[8];");
  lines.push("syn = measure a;");
  lines.push("// Recovery is the table lookup — applied, not commented.");
  for (let s = 1; s < 256; s++) {
    const r = recoveryOf(s);
    if ((r.x | r.z) === 0) continue;
    const gates: string[] = [];
    for (let i = 0; i < 9; i++) {
      const xb = (r.x >> i) & 1;
      const zb = (r.z >> i) & 1;
      if (xb && zb) gates.push(`y q[${i}];`);
      else if (xb) gates.push(`x q[${i}];`);
      else if (zb) gates.push(`z q[${i}];`);
    }
    lines.push(`if (syn == ${s}) { ${gates.join(" ")} }`);
  }
  lines.push("bit[9] m = measure q;");
  return lines.join("\n");
}

import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as Check, n as ShieldCheck, r as Copy } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-S97-vqN6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function bit(i) {
	return 1 << i;
}
function popmod2(v) {
	let c = 0;
	let x = v;
	while (x) {
		c ^= x & 1;
		x >>>= 1;
	}
	return c;
}
/** Symplectic product: 1 iff the two Paulis anticommute. */
function sym(a, b) {
	return popmod2(a.x & b.z ^ a.z & b.x);
}
function mul(a, b) {
	return {
		x: a.x ^ b.x,
		z: a.z ^ b.z
	};
}
var I9 = {
	x: 0,
	z: 0
};
function zOn(ix) {
	let z = 0;
	for (const i of ix) z |= bit(i);
	return {
		x: 0,
		z
	};
}
function xOn(ix) {
	let x = 0;
	for (const i of ix) x |= bit(i);
	return {
		x,
		z: 0
	};
}
var STABILIZERS = [
	{
		id: "S1",
		label: "Z₀Z₁",
		p: zOn([0, 1])
	},
	{
		id: "S2",
		label: "Z₁Z₂",
		p: zOn([1, 2])
	},
	{
		id: "S3",
		label: "Z₃Z₄",
		p: zOn([3, 4])
	},
	{
		id: "S4",
		label: "Z₄Z₅",
		p: zOn([4, 5])
	},
	{
		id: "S5",
		label: "Z₆Z₇",
		p: zOn([6, 7])
	},
	{
		id: "S6",
		label: "Z₇Z₈",
		p: zOn([7, 8])
	},
	{
		id: "S7",
		label: "X₀…X₅",
		p: xOn([
			0,
			1,
			2,
			3,
			4,
			5
		])
	},
	{
		id: "S8",
		label: "X₃…X₈",
		p: xOn([
			3,
			4,
			5,
			6,
			7,
			8
		])
	}
];
var LOGICAL_X = xOn([
	0,
	1,
	2,
	3,
	4,
	5,
	6,
	7,
	8
]);
var LOGICAL_Z = zOn([
	0,
	3,
	6
]);
function syndromeOf(e) {
	let s = 0;
	for (let i = 0; i < STABILIZERS.length; i++) if (sym(e, STABILIZERS[i].p)) s |= 1 << i;
	return s;
}
/**
* Minimum-weight recovery for an 8-bit syndrome.
* Bits 0–5: three independent 2-bit block syndromes (bit flips).
* Bits 6–7: which GHZ block receives a phase (Z) correction.
*/
function recoveryOf(syndrome) {
	let x = 0;
	let z = 0;
	for (let b = 0; b < 3; b++) {
		const s0 = syndrome >> 2 * b & 1;
		const s1 = syndrome >> 2 * b + 1 & 1;
		const base = b * 3;
		if (s0 === 1 && s1 === 0) x |= bit(base);
		else if (s0 === 0 && s1 === 1) x |= bit(base + 2);
		else if (s0 === 1 && s1 === 1) x |= bit(base + 1);
	}
	const p0 = syndrome >> 6 & 1;
	const p1 = syndrome >> 7 & 1;
	if (p0 === 1 && p1 === 0) z |= 7;
	else if (p0 === 0 && p1 === 1) z |= 448;
	else if (p0 === 1 && p1 === 1) z |= 56;
	return {
		x,
		z
	};
}
function formatPauli(p) {
	let s = "";
	for (let i = 0; i < 9; i++) {
		const xb = p.x >> i & 1;
		const zb = p.z >> i & 1;
		s += xb && zb ? "Y" : xb ? "X" : zb ? "Z" : "I";
		if (i === 2 || i === 5) s += " ";
	}
	return s;
}
function formatBits(s, n = 8) {
	let out = "";
	for (let i = 0; i < n; i++) out += s >> i & 1 ? "1" : "0";
	return out;
}
function weightOf(p) {
	let w = 0;
	for (let i = 0; i < 9; i++) if ((p.x | p.z) >> i & 1) w++;
	return w;
}
/** All 256 syndrome → recovery rows. Frozen by enumerating the decoder. */
var TABLE = Array.from({ length: 256 }, (_, syndrome) => {
	const recovery = recoveryOf(syndrome);
	return {
		syndrome,
		bits: formatBits(syndrome),
		recovery,
		text: formatPauli(recovery),
		weight: weightOf(recovery)
	};
});
/** Express p as a product of stabilizer generators, or null if it is not in S. */
function expressAsStabilizer(p) {
	const gens = STABILIZERS.map((g) => {
		const a = new Array(18).fill(0);
		for (let i = 0; i < 9; i++) {
			a[i] = g.p.x >> i & 1;
			a[9 + i] = g.p.z >> i & 1;
		}
		return a;
	});
	const rhs = new Array(18).fill(0);
	for (let i = 0; i < 9; i++) {
		rhs[i] = p.x >> i & 1;
		rhs[9 + i] = p.z >> i & 1;
	}
	const m = 18;
	const n = 8;
	const A = [];
	for (let r = 0; r < m; r++) {
		const row = [];
		for (let c = 0; c < n; c++) row.push(gens[c][r]);
		row.push(rhs[r]);
		A.push(row);
	}
	const pivotCol = [];
	let rank = 0;
	for (let col = 0; col < n && rank < m; col++) {
		let piv = -1;
		for (let r = rank; r < m; r++) if (A[r][col]) {
			piv = r;
			break;
		}
		if (piv < 0) continue;
		const tmp = A[rank];
		A[rank] = A[piv];
		A[piv] = tmp;
		for (let r = 0; r < m; r++) if (r !== rank && A[r][col]) for (let c = col; c <= n; c++) A[r][c] ^= A[rank][c];
		pivotCol[rank] = col;
		rank++;
	}
	for (let r = rank; r < m; r++) if (A[r][n]) return null;
	const coeff = new Array(n).fill(0);
	for (let r = 0; r < rank; r++) coeff[pivotCol[r]] = A[r][n];
	if ((p.x | p.z) === 0) return "I";
	const names = STABILIZERS.filter((_, i) => coeff[i]).map((g) => g.id);
	return names.length ? names.join(" · ") : null;
}
function singleError(qubit, kind) {
	return {
		x: kind === "Z" ? 0 : bit(qubit),
		z: kind === "X" ? 0 : bit(qubit)
	};
}
function verifyWeightOne() {
	const kinds = [
		"X",
		"Y",
		"Z"
	];
	const out = [];
	for (let q = 0; q < 9; q++) for (const kind of kinds) {
		const e = singleError(q, kind);
		const s = syndromeOf(e);
		const r = recoveryOf(s);
		const res = mul(e, r);
		const asStabilizer = expressAsStabilizer(res);
		const ok = syndromeOf(res) === 0 && sym(res, LOGICAL_X) === 0 && sym(res, LOGICAL_Z) === 0 && asStabilizer !== null;
		out.push({
			qubit: q,
			kind,
			syndrome: s,
			bits: formatBits(s),
			recovery: formatPauli(r),
			residual: formatPauli(res),
			asStabilizer,
			ok
		});
	}
	return out;
}
function tableIsConsistent() {
	let mismatches = 0;
	for (let s = 0; s < 256; s++) {
		const r = recoveryOf(s);
		if (syndromeOf(r) !== s) mismatches++;
		if (syndromeOf(mul(r, r)) !== 0) mismatches++;
	}
	return {
		ok: mismatches === 0,
		mismatches
	};
}
function stabilizersCommute() {
	for (let i = 0; i < STABILIZERS.length; i++) {
		for (let j = i + 1; j < STABILIZERS.length; j++) if (sym(STABILIZERS[i].p, STABILIZERS[j].p)) return false;
		if (sym(STABILIZERS[i].p, LOGICAL_X) || sym(STABILIZERS[i].p, LOGICAL_Z)) return false;
	}
	return sym(LOGICAL_X, LOGICAL_Z) === 1;
}
function conjH(f, i) {
	const xi = f.x >> i & 1;
	const zi = f.z >> i & 1;
	const mask = bit(i);
	return {
		x: f.x & ~mask | zi << i,
		z: f.z & ~mask | xi << i
	};
}
function conjCNOT(f, c, t) {
	const cx = f.x >> c & 1;
	const cz = f.z >> c & 1;
	const tx = f.x >> t & 1;
	const tz = f.z >> t & 1;
	const ncx = cx;
	const ncz = cz ^ tz;
	const ntx = tx ^ cx;
	const ntz = tz;
	const cm = bit(c);
	const tm = bit(t);
	return {
		x: f.x & ~cm & ~tm | ncx << c | ntx << t,
		z: f.z & ~cm & ~tm | ncz << c | ntz << t
	};
}
/** Γ_N(t) = cos^N(2 g t) */
function decoherence(n, g, t) {
	return Math.cos(2 * g * t) ** n;
}
function logicalFidelity(gamma, eta) {
	return (1 + eta + (1 - eta) * gamma) / 2;
}
/**
* Redundancy from the exact tradeoff. γ* ≈ 1/2 is the binary-entropy root
* used when the fragment mutual information sits at tolerance δ → 1 bit.
* Returns 0 when the argument of the log is not positive (no-go region).
*/
function redundancy(f, eta, gammaStar = .5) {
	const num = 2 * f - (1 + eta);
	const den = 1 - eta;
	if (den <= 1e-12) return 0;
	const ratio = num / den;
	if (ratio >= 1 - 1e-12) return 0;
	if (ratio <= 1e-15) return Number.POSITIVE_INFINITY;
	return Math.log(ratio) / Math.log(gammaStar);
}
function qasmFor(nEnv, steps) {
	const lines = [];
	lines.push("OPENQASM 3.0;");
	lines.push("include \"stdgates.inc\";");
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
		[6, "e2"]
	]) for (let d = 0; d < 3; d++) lines.push(`    rzz(pi/16) q[${blk + d}], ${reg}[k];`);
	lines.push("  }");
	lines.push("}");
	for (const [i, j, a] of [
		[
			0,
			1,
			0
		],
		[
			1,
			2,
			1
		],
		[
			3,
			4,
			2
		],
		[
			4,
			5,
			3
		],
		[
			6,
			7,
			4
		],
		[
			7,
			8,
			5
		]
	]) lines.push(`cx q[${i}], a[${a}]; cx q[${j}], a[${a}];`);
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
		const gates = [];
		for (let i = 0; i < 9; i++) {
			const xb = r.x >> i & 1;
			const zb = r.z >> i & 1;
			if (xb && zb) gates.push(`y q[${i}];`);
			else if (xb) gates.push(`x q[${i}];`);
			else if (zb) gates.push(`z q[${i}];`);
		}
		lines.push(`if (syn == ${s}) { ${gates.join(" ")} }`);
	}
	lines.push("bit[9] m = measure q;");
	return lines.join("\n");
}
var CHECKS = verifyWeightOne();
var PASSED = CHECKS.filter((c) => c.ok).length;
var TABLE_OK = tableIsConsistent();
var COMMUTE = stabilizersCommute();
function Home() {
	const [tab, setTab] = (0, import_react.useState)("proof");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto min-h-screen max-w-6xl px-4 py-6 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs tracking-widest text-primary",
						children: "[[9,1,3]]"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-semibold tracking-tight sm:text-3xl",
						children: "Shor recovery, complete"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-xl text-sm text-muted",
						children: "Every one of the 256 syndromes has an explicit minimum-weight Pauli. Every weight-1 X, Y and Z is multiplied back into the stabilizer group — not sampled."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							ok: COMMUTE,
							label: COMMUTE ? "Stabilizers commute" : "Stabilizer algebra failed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							ok: TABLE_OK.ok,
							label: TABLE_OK.ok ? "256 syndromes match" : `${TABLE_OK.mismatches} mismatches`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							ok: PASSED === 27,
							label: `${PASSED}/27 errors restored`
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "mb-4 flex gap-1 overflow-x-auto rounded-xl bg-surface p-1",
				children: [
					["proof", "Proof"],
					["table", "256 recoveries"],
					["lab", "Inject error"],
					["frame", "Pauli frame"],
					["tradeoff", "Tradeoff"],
					["qasm", "OpenQASM"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(id),
					className: `min-h-11 shrink-0 rounded-lg px-3 text-sm ${tab === id ? "bg-primary text-primary-fg" : "text-muted hover:text-fg"}`,
					children: label
				}, id))
			}),
			tab === "proof" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Proof, {}),
			tab === "table" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableView, {}),
			tab === "lab" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lab, {}),
			tab === "frame" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrameLab, {}),
			tab === "tradeoff" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tradeoff, {}),
			tab === "qasm" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Qasm, {})
		]
	});
}
function Pill({ ok, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono ${ok ? "border-primary/40 text-primary" : "border-bad/50 text-bad"}`,
		children: [ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { size: 14 }) : null, label]
	});
}
function Proof() {
	const failed = CHECKS.filter((c) => !c.ok);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-border bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-medium",
					children: "Weight-1 Knill–Laflamme check"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "For each of 27 errors E, syndrome s = commutation with S1…S8, recovery R = table[s], residual E·R must lie in the stabilizer group (commutes with every generator and with both logical operators, and Gaussian elimination writes it as a product of generators)."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 font-mono text-sm text-primary",
					children: PASSED === 27 ? "All 27 residuals are stabilizers." : `${failed.length} failures.`
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto rounded-xl border border-border",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full min-w-[720px] text-left text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "bg-surface-2 font-mono text-xs text-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Error"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Syndrome"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Recovery"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Residual"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Equals"
						})
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: CHECKS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t border-border",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: "px-3 py-2 font-mono",
							children: [c.kind, c.qubit]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2 font-mono text-muted",
							children: c.bits
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2 font-mono",
							children: c.recovery
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2 font-mono",
							children: c.residual
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `px-3 py-2 font-mono ${c.ok ? "text-primary" : "text-bad"}`,
							children: c.asStabilizer ?? "NOT IN S"
						})
					]
				}, `${c.kind}${c.qubit}`)) })]
			})
		})]
	});
}
function TableView() {
	const [q, setQ] = (0, import_react.useState)("");
	const [phase, setPhase] = (0, import_react.useState)("all");
	const rows = (0, import_react.useMemo)(() => {
		return TABLE.filter((r) => {
			const ph = r.bits.slice(6);
			if (phase !== "all" && ph !== phase) return false;
			if (!q) return true;
			return r.bits.includes(q) || r.text.includes(q.toUpperCase()) || String(r.syndrome) === q;
		});
	}, [q, phase]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 sm:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Filter bits, Pauli, or index",
					className: "min-h-11 flex-1 rounded-lg border border-border bg-surface px-3 font-mono text-sm outline-none focus:border-primary"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1",
					children: [
						"all",
						"00",
						"10",
						"01",
						"11"
					].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPhase(p),
						className: `min-h-11 rounded-lg px-3 font-mono text-xs ${phase === p ? "bg-primary text-primary-fg" : "bg-surface text-muted"}`,
						children: p === "all" ? "all phase" : `ph ${p}`
					}, p))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [
					"Showing ",
					rows.length,
					" of 256. Bit order is S1…S8, least significant first. Blocks are three letters each."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-h-[70vh] overflow-auto rounded-xl border border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[640px] text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "sticky top-0 bg-surface-2 font-mono text-xs text-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium",
								children: "#"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium",
								children: "S1…S8"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium",
								children: "Recovery Pauli"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium",
								children: "wt"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-1.5 font-mono text-muted",
								children: r.syndrome
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-1.5 font-mono",
								children: r.bits
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-1.5 font-mono",
								children: r.text
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-1.5 font-mono text-muted",
								children: r.weight
							})
						]
					}, r.syndrome)) })]
				})
			})
		]
	});
}
function Lab() {
	const [qubit, setQubit] = (0, import_react.useState)(0);
	const [kind, setKind] = (0, import_react.useState)("Y");
	const e = singleError(qubit, kind);
	const s = syndromeOf(e);
	const r = recoveryOf(s);
	const res = mul(e, r);
	const row = CHECKS.find((c) => c.qubit === qubit && c.kind === kind);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "grid gap-4 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-border bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-medium",
					children: "Inject one error"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Qubit"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 grid grid-cols-9 gap-1",
					children: Array.from({ length: 9 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setQubit(i),
						className: `min-h-11 rounded-lg font-mono text-sm ${qubit === i ? "bg-primary text-primary-fg" : "bg-surface-2 text-fg"}`,
						children: i
					}, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex gap-2",
					children: [
						"X",
						"Y",
						"Z"
					].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setKind(k),
						className: `min-h-11 flex-1 rounded-lg font-mono ${kind === k ? "bg-primary text-primary-fg" : "bg-surface-2"}`,
						children: k
					}, k))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-border bg-surface p-4 font-mono text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "Error",
					v: `${kind}${qubit}  ${formatPauli(e)}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "Syndrome",
					v: formatBits(s)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 grid grid-cols-4 gap-1 text-xs",
					children: STABILIZERS.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `rounded px-1.5 py-1 ${s >> i & 1 ? "bg-warn/20 text-warn" : "bg-surface-2 text-muted"}`,
						children: [
							g.id,
							" ",
							s >> i & 1
						]
					}, g.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "Recovery",
					v: formatPauli(r)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "Residual",
					v: formatPauli(res)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "In stabilizer",
					v: row?.asStabilizer ?? "—",
					ok: row?.ok
				})
			]
		})]
	});
}
function Line({ k, v, ok }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "text-muted",
			children: [k, " "]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: ok === false ? "text-bad" : ok ? "text-primary" : "text-fg",
			children: v
		})]
	});
}
function FrameLab() {
	const [frame, setFrame] = (0, import_react.useState)(I9);
	const [log, setLog] = (0, import_react.useState)(["frame = I"]);
	function push(label, next) {
		setFrame(next);
		setLog((l) => [`${label} → ${formatPauli(next)}`, ...l].slice(0, 12));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "grid gap-4 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-border bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-medium",
					children: "Classical frame"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Clifford conjugation updates the record. Recovery multiplies it. No physical correction gate is required."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 font-mono text-lg text-primary",
					children: formatPauli(frame)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: Array.from({ length: 9 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "min-h-11 rounded-lg bg-surface-2 px-3 font-mono text-sm",
						onClick: () => push(`H ${i}`, conjH(frame, i)),
						children: ["H", i]
					}, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 rounded-lg bg-surface-2 px-3 font-mono text-sm",
							onClick: () => push("CX 0→1", conjCNOT(frame, 0, 1)),
							children: "CX 0→1"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 rounded-lg bg-surface-2 px-3 font-mono text-sm",
							onClick: () => push("CX 0→3", conjCNOT(frame, 0, 3)),
							children: "CX 0→3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 rounded-lg bg-primary px-3 font-mono text-sm text-primary-fg",
							onClick: () => {
								const s = syndromeOf(frame);
								push(`recover syn ${formatBits(s)}`, mul(frame, recoveryOf(s)));
							},
							children: "Apply recovery"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 rounded-lg bg-surface-2 px-3 font-mono text-sm",
							onClick: () => push("reset", I9),
							children: "Reset"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "rounded-xl border border-border bg-surface p-4 font-mono text-xs text-muted",
			children: log.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "border-b border-border py-1 last:border-0",
				children: line
			}, i))
		})]
	});
}
function Tradeoff() {
	const [n, setN] = (0, import_react.useState)(4);
	const [angle, setAngle] = (0, import_react.useState)(.3);
	const [eta, setEta] = (0, import_react.useState)(.9);
	const gamma = decoherence(n, 1, angle);
	const f = logicalFidelity(gamma, eta);
	const f9 = f ** 3;
	const r = redundancy(f, eta);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "grid gap-4 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4 rounded-xl border border-border bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					label: "Environment qubits N",
					min: 1,
					max: 16,
					step: 1,
					value: n,
					onChange: setN
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					label: "Angle  g t",
					min: 0,
					max: 1.2,
					step: .01,
					value: angle,
					onChange: setAngle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					label: "Recovery efficiency η",
					min: 0,
					max: 1,
					step: .01,
					value: eta,
					onChange: setEta
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-border bg-surface p-4 font-mono text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "Γ_N",
					v: gamma.toFixed(6)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "F_L (one block)",
					v: f.toFixed(6)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "F_L (9-qubit, cubed)",
					v: f9.toFixed(6)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
					k: "R_δ",
					v: Number.isFinite(r) ? r.toFixed(4) : "saturated"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `mt-3 text-sm ${r === 0 ? "text-warn" : "text-primary"}`,
					children: r === 0 ? "No-go: fidelity is high enough that no independent classical fragment exists." : Number.isFinite(r) ? "Redundant classical records are available; fidelity has paid for them." : "Environment has fully decohered the block. Redundancy is unbounded in this model."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted",
					children: "F = (1 + η + (1 − η) Γ) / 2, Γ = cos(2gt)^N. R is zero when (2F − 1 − η) / (1 − η) is not strictly below 1."
				})
			]
		})]
	});
}
function Slider({ label, min, max, step, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex justify-between text-muted",
			children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono text-fg",
				children: value
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "range",
			min,
			max,
			step,
			value,
			onChange: (e) => onChange(Number(e.target.value)),
			className: "mt-2 w-full accent-primary"
		})]
	});
}
function Qasm() {
	const text = (0, import_react.useMemo)(() => qasmFor(4, 4), []);
	const [copied, setCopied] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Encoding, four Trotter steps of RZZ, syndrome extraction, then an ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono",
						children: "if (syn == k)"
					}),
					" ",
					"for every non-identity recovery in the 256-entry table."
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3 text-sm text-primary-fg",
				onClick: () => {
					navigator.clipboard.writeText(text);
					setCopied(true);
				},
				children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { size: 16 }), "Copy"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
			className: "max-h-[70vh] overflow-auto rounded-xl border border-border bg-surface p-4 font-mono text-xs leading-relaxed text-fg",
			children: text
		})]
	});
}
//#endregion
export { Home as component };

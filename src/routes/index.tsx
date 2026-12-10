import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Copy, ShieldCheck } from "lucide-react";
import {
  TABLE,
  conjCNOT,
  conjH,
  decoherence,
  formatBits,
  formatPauli,
  I9,
  logicalFidelity,
  mul,
  qasmFor,
  recoveryOf,
  redundancy,
  singleError,
  stabilizersCommute,
  STABILIZERS,
  syndromeOf,
  tableIsConsistent,
  verifyWeightOne,
  type ErrorKind,
  type Frame,
} from "@/lib/shor9";

export const Route = createFileRoute("/")({ component: Home });

const CHECKS = verifyWeightOne();
const PASSED = CHECKS.filter((c) => c.ok).length;
const TABLE_OK = tableIsConsistent();
const COMMUTE = stabilizersCommute();

type Tab = "proof" | "table" | "lab" | "frame" | "tradeoff" | "qasm";

function Home() {
  const [tab, setTab] = useState<Tab>("proof");
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-widest text-primary">[[9,1,3]]</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Shor recovery, complete</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Every one of the 256 syndromes has an explicit minimum-weight Pauli. Every weight-1
            X, Y and Z is multiplied back into the stabilizer group — not sampled.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Pill ok={COMMUTE} label={COMMUTE ? "Stabilizers commute" : "Stabilizer algebra failed"} />
          <Pill ok={TABLE_OK.ok} label={TABLE_OK.ok ? "256 syndromes match" : `${TABLE_OK.mismatches} mismatches`} />
          <Pill ok={PASSED === 27} label={`${PASSED}/27 errors restored`} />
        </div>
      </header>

      <nav className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-surface p-1">
        {(
          [
            ["proof", "Proof"],
            ["table", "256 recoveries"],
            ["lab", "Inject error"],
            ["frame", "Pauli frame"],
            ["tradeoff", "Tradeoff"],
            ["qasm", "OpenQASM"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`min-h-11 shrink-0 rounded-lg px-3 text-sm ${
              tab === id ? "bg-primary text-primary-fg" : "text-muted hover:text-fg"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "proof" && <Proof />}
      {tab === "table" && <TableView />}
      {tab === "lab" && <Lab />}
      {tab === "frame" && <FrameLab />}
      {tab === "tradeoff" && <Tradeoff />}
      {tab === "qasm" && <Qasm />}
    </main>
  );
}

function Pill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono ${
        ok ? "border-primary/40 text-primary" : "border-bad/50 text-bad"
      }`}
    >
      {ok ? <ShieldCheck size={14} /> : null}
      {label}
    </span>
  );
}

function Proof() {
  const failed = CHECKS.filter((c) => !c.ok);
  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-border bg-surface p-4">
        <h2 className="text-lg font-medium">Weight-1 Knill–Laflamme check</h2>
        <p className="mt-1 text-sm text-muted">
          For each of 27 errors E, syndrome s = commutation with S1…S8, recovery R = table[s],
          residual E·R must lie in the stabilizer group (commutes with every generator and with
          both logical operators, and Gaussian elimination writes it as a product of generators).
        </p>
        <p className="mt-3 font-mono text-sm text-primary">
          {PASSED === 27 ? "All 27 residuals are stabilizers." : `${failed.length} failures.`}
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-surface-2 font-mono text-xs text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Error</th>
              <th className="px-3 py-2 font-medium">Syndrome</th>
              <th className="px-3 py-2 font-medium">Recovery</th>
              <th className="px-3 py-2 font-medium">Residual</th>
              <th className="px-3 py-2 font-medium">Equals</th>
            </tr>
          </thead>
          <tbody>
            {CHECKS.map((c) => (
              <tr key={`${c.kind}${c.qubit}`} className="border-t border-border">
                <td className="px-3 py-2 font-mono">
                  {c.kind}
                  {c.qubit}
                </td>
                <td className="px-3 py-2 font-mono text-muted">{c.bits}</td>
                <td className="px-3 py-2 font-mono">{c.recovery}</td>
                <td className="px-3 py-2 font-mono">{c.residual}</td>
                <td className={`px-3 py-2 font-mono ${c.ok ? "text-primary" : "text-bad"}`}>
                  {c.asStabilizer ?? "NOT IN S"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function TableView() {
  const [q, setQ] = useState("");
  const [phase, setPhase] = useState<"all" | "00" | "10" | "01" | "11">("all");
  const rows = useMemo(() => {
    return TABLE.filter((r) => {
      const ph = r.bits.slice(6);
      if (phase !== "all" && ph !== phase) return false;
      if (!q) return true;
      return r.bits.includes(q) || r.text.includes(q.toUpperCase()) || String(r.syndrome) === q;
    });
  }, [q, phase]);

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter bits, Pauli, or index"
          className="min-h-11 flex-1 rounded-lg border border-border bg-surface px-3 font-mono text-sm outline-none focus:border-primary"
        />
        <div className="flex gap-1">
          {(["all", "00", "10", "01", "11"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPhase(p)}
              className={`min-h-11 rounded-lg px-3 font-mono text-xs ${
                phase === p ? "bg-primary text-primary-fg" : "bg-surface text-muted"
              }`}
            >
              {p === "all" ? "all phase" : `ph ${p}`}
            </button>
          ))}
        </div>
      </div>
      <p className="font-mono text-xs text-muted">
        Showing {rows.length} of 256. Bit order is S1…S8, least significant first. Blocks are three
        letters each.
      </p>
      <div className="max-h-[70vh] overflow-auto rounded-xl border border-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="sticky top-0 bg-surface-2 font-mono text-xs text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">#</th>
              <th className="px-3 py-2 font-medium">S1…S8</th>
              <th className="px-3 py-2 font-medium">Recovery Pauli</th>
              <th className="px-3 py-2 font-medium">wt</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.syndrome} className="border-t border-border">
                <td className="px-3 py-1.5 font-mono text-muted">{r.syndrome}</td>
                <td className="px-3 py-1.5 font-mono">{r.bits}</td>
                <td className="px-3 py-1.5 font-mono">{r.text}</td>
                <td className="px-3 py-1.5 font-mono text-muted">{r.weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Lab() {
  const [qubit, setQubit] = useState(0);
  const [kind, setKind] = useState<ErrorKind>("Y");
  const e = singleError(qubit, kind);
  const s = syndromeOf(e);
  const r = recoveryOf(s);
  const res = mul(e, r);
  const row = CHECKS.find((c) => c.qubit === qubit && c.kind === kind);

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-border bg-surface p-4">
        <h2 className="text-lg font-medium">Inject one error</h2>
        <p className="mt-1 text-sm text-muted">Qubit</p>
        <div className="mt-2 grid grid-cols-9 gap-1">
          {Array.from({ length: 9 }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setQubit(i)}
              className={`min-h-11 rounded-lg font-mono text-sm ${
                qubit === i ? "bg-primary text-primary-fg" : "bg-surface-2 text-fg"
              }`}
            >
              {i}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          {(["X", "Y", "Z"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`min-h-11 flex-1 rounded-lg font-mono ${
                kind === k ? "bg-primary text-primary-fg" : "bg-surface-2"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-border bg-surface p-4 font-mono text-sm">
        <Line k="Error" v={`${kind}${qubit}  ${formatPauli(e)}`} />
        <Line k="Syndrome" v={formatBits(s)} />
        <div className="mt-2 grid grid-cols-4 gap-1 text-xs">
          {STABILIZERS.map((g, i) => (
            <span
              key={g.id}
              className={`rounded px-1.5 py-1 ${((s >> i) & 1) ? "bg-warn/20 text-warn" : "bg-surface-2 text-muted"}`}
            >
              {g.id} {(s >> i) & 1}
            </span>
          ))}
        </div>
        <Line k="Recovery" v={formatPauli(r)} />
        <Line k="Residual" v={formatPauli(res)} />
        <Line k="In stabilizer" v={row?.asStabilizer ?? "—"} ok={row?.ok} />
      </div>
    </section>
  );
}

function Line({ k, v, ok }: { k: string; v: string; ok?: boolean }) {
  return (
    <p className="mt-2">
      <span className="text-muted">{k} </span>
      <span className={ok === false ? "text-bad" : ok ? "text-primary" : "text-fg"}>{v}</span>
    </p>
  );
}

function FrameLab() {
  const [frame, setFrame] = useState<Frame>(I9);
  const [log, setLog] = useState<string[]>(["frame = I"]);
  function push(label: string, next: Frame) {
    setFrame(next);
    setLog((l) => [`${label} → ${formatPauli(next)}`, ...l].slice(0, 12));
  }
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-border bg-surface p-4">
        <h2 className="text-lg font-medium">Classical frame</h2>
        <p className="mt-1 text-sm text-muted">
          Clifford conjugation updates the record. Recovery multiplies it. No physical correction
          gate is required.
        </p>
        <p className="mt-3 font-mono text-lg text-primary">{formatPauli(frame)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Array.from({ length: 9 }, (_, i) => (
            <button
              key={i}
              type="button"
              className="min-h-11 rounded-lg bg-surface-2 px-3 font-mono text-sm"
              onClick={() => push(`H ${i}`, conjH(frame, i))}
            >
              H{i}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className="min-h-11 rounded-lg bg-surface-2 px-3 font-mono text-sm"
            onClick={() => push("CX 0→1", conjCNOT(frame, 0, 1))}
          >
            CX 0→1
          </button>
          <button
            type="button"
            className="min-h-11 rounded-lg bg-surface-2 px-3 font-mono text-sm"
            onClick={() => push("CX 0→3", conjCNOT(frame, 0, 3))}
          >
            CX 0→3
          </button>
          <button
            type="button"
            className="min-h-11 rounded-lg bg-primary px-3 font-mono text-sm text-primary-fg"
            onClick={() => {
              const s = syndromeOf(frame);
              push(`recover syn ${formatBits(s)}`, mul(frame, recoveryOf(s)));
            }}
          >
            Apply recovery
          </button>
          <button
            type="button"
            className="min-h-11 rounded-lg bg-surface-2 px-3 font-mono text-sm"
            onClick={() => push("reset", I9)}
          >
            Reset
          </button>
        </div>
      </div>
      <ol className="rounded-xl border border-border bg-surface p-4 font-mono text-xs text-muted">
        {log.map((line, i) => (
          <li key={i} className="border-b border-border py-1 last:border-0">
            {line}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Tradeoff() {
  const [n, setN] = useState(4);
  const [angle, setAngle] = useState(0.3);
  const [eta, setEta] = useState(0.9);
  const gamma = decoherence(n, 1, angle);
  const f = logicalFidelity(gamma, eta);
  const f9 = f ** 3;
  const r = redundancy(f, eta);
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-4 rounded-xl border border-border bg-surface p-4">
        <Slider label="Environment qubits N" min={1} max={16} step={1} value={n} onChange={setN} />
        <Slider label="Angle  g t" min={0} max={1.2} step={0.01} value={angle} onChange={setAngle} />
        <Slider label="Recovery efficiency η" min={0} max={1} step={0.01} value={eta} onChange={setEta} />
      </div>
      <div className="rounded-xl border border-border bg-surface p-4 font-mono text-sm">
        <Line k="Γ_N" v={gamma.toFixed(6)} />
        <Line k="F_L (one block)" v={f.toFixed(6)} />
        <Line k="F_L (9-qubit, cubed)" v={f9.toFixed(6)} />
        <Line k="R_δ" v={Number.isFinite(r) ? r.toFixed(4) : "saturated"} />
        <p className={`mt-3 text-sm ${r === 0 ? "text-warn" : "text-primary"}`}>
          {r === 0
            ? "No-go: fidelity is high enough that no independent classical fragment exists."
            : Number.isFinite(r)
              ? "Redundant classical records are available; fidelity has paid for them."
              : "Environment has fully decohered the block. Redundancy is unbounded in this model."}
        </p>
        <p className="mt-2 text-xs text-muted">
          F = (1 + η + (1 − η) Γ) / 2, Γ = cos(2gt)^N. R is zero when (2F − 1 − η) / (1 − η) is not
          strictly below 1.
        </p>
      </div>
    </section>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between text-muted">
        {label}
        <span className="font-mono text-fg">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-primary"
      />
    </label>
  );
}

function Qasm() {
  const text = useMemo(() => qasmFor(4, 4), []);
  const [copied, setCopied] = useState(false);
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Encoding, four Trotter steps of RZZ, syndrome extraction, then an <span className="font-mono">if (syn == k)</span>{" "}
          for every non-identity recovery in the 256-entry table.
        </p>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3 text-sm text-primary-fg"
          onClick={() => {
            void navigator.clipboard.writeText(text);
            setCopied(true);
          }}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          Copy
        </button>
      </div>
      <pre className="max-h-[70vh] overflow-auto rounded-xl border border-border bg-surface p-4 font-mono text-xs leading-relaxed text-fg">
        {text}
      </pre>
    </section>
  );
}

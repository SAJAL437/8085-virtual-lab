import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Binary,
  CircleDot,
  GitCompareArrows,
  FlipHorizontal,
  Play,
  RotateCcw,
  Cpu,
  Activity,
  AlertCircle,
  CheckCircle2,
  Zap,
  ArrowRight,
} from "lucide-react";

import {
  createSession,
  updateRegisters,
  loadProgram,
  executeStep,
} from "../../services/cpuApi";

const OPERATIONS = [
  {
    id: "ANA",
    label: "ANA B",
    gate: "AND GATE",
    opcode: 0xa0,
    opcodeHex: "A0H",
    description: "Logical AND between accumulator A and register B.",
    symbol: "A ∧ B",
    icon: CircleDot,
  },
  {
    id: "ORA",
    label: "ORA B",
    gate: "OR GATE",
    opcode: 0xb0,
    opcodeHex: "B0H",
    description: "Logical OR between accumulator A and register B.",
    symbol: "A ∨ B",
    icon: Binary,
  },
  {
    id: "XRA",
    label: "XRA B",
    gate: "XOR GATE",
    opcode: 0xa8,
    opcodeHex: "A8H",
    description: "Logical XOR between accumulator A and register B.",
    symbol: "A ⊕ B",
    icon: GitCompareArrows,
  },
  {
    id: "CMA",
    label: "CMA",
    gate: "NOT GATE",
    opcode: 0x2f,
    opcodeHex: "2FH",
    description: "Complement all bits of accumulator A.",
    symbol: "¬A",
    icon: FlipHorizontal,
  },
  {
    id: "CMP",
    label: "CMP B",
    gate: "SUB / COMPARE",
    opcode: 0xb8,
    opcodeHex: "B8H",
    description: "Compare accumulator A with register B.",
    symbol: "A − B",
    icon: GitCompareArrows,
  },
];

const FLAG_NAMES = ["S", "Z", "AC", "P", "CY"];
const PREMIUM_EASE = [0.22, 1, 0.36, 1];

const toHex = (value) =>
  Number(value ?? 0)
    .toString(16)
    .toUpperCase()
    .padStart(2, "0");

const toBinary = (value) =>
  (Number(value ?? 0) & 0xff).toString(2).padStart(8, "0");

const formatPreviewHex = (raw) => {
  const cleaned = (raw || "")
    .trim()
    .toUpperCase()
    .replace(/H$/, "")
    .replace(/^0X/, "");
  if (!cleaned) return "00H";
  return `${cleaned.padStart(2, "0")}H`;
};

const parseHex = (value) => {
  const cleaned = value
    .trim()
    .toUpperCase()
    .replace(/H$/, "")
    .replace(/^0X/, "");

  if (!/^[0-9A-F]{1,2}$/.test(cleaned)) {
    throw new Error("Enter a valid hexadecimal value between 00H and FFH.");
  }

  const parsed = parseInt(cleaned, 16);

  if (parsed < 0 || parsed > 255) {
    throw new Error("Value must be between 00H and FFH.");
  }

  return parsed;
};

const getFlag = (flags, name) => {
  if (!flags) return 0;

  const value = flags[name] ?? flags[name.toLowerCase()] ?? 0;

  return Number(value) || 0;
};

function GateDiagramSVG({ opId, bitA, bitB, bitOut }) {
  const aHigh = bitA === "1";
  const bHigh = bitB === "1";
  const outHigh = bitOut === "1";

  const strokeA = aHigh ? "#c084fc" : "#475569";
  const strokeB = bHigh ? "#22d3ee" : "#475569";
  const strokeOut = outHigh ? "#34d399" : "#475569";

  return (
    <svg
      viewBox="0 0 220 96"
      className="h-24 w-full max-w-[230px]"
      aria-label={`${opId} logic gate flow`}
    >
      {/* Input A wire */}
      <motion.line
        x1="8"
        y1={opId === "CMA" ? "48" : "28"}
        x2="68"
        y2={opId === "CMA" ? "48" : "28"}
        stroke={strokeA}
        strokeWidth="3"
        strokeLinecap="round"
        animate={{ stroke: strokeA }}
        transition={{ duration: 0.25 }}
      />
      <text
        x="8"
        y={opId === "CMA" ? "41" : "21"}
        fill={aHigh ? "#e9d5ff" : "#64748b"}
        fontSize="10"
        fontFamily="monospace"
        fontWeight="bold"
      >
        A:{bitA}
      </text>

      {/* Input B wire (hidden for CMA) */}
      {opId !== "CMA" && (
        <>
          <motion.line
            x1="8"
            y1="68"
            x2="68"
            y2="68"
            stroke={strokeB}
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ stroke: strokeB }}
            transition={{ duration: 0.25 }}
          />
          <text
            x="8"
            y="84"
            fill={bHigh ? "#a5f3fc" : "#64748b"}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
          >
            B:{bitB}
          </text>
        </>
      )}

      {/* Gate Body */}
      {opId === "CMA" && (
        <g>
          <polygon
            points="68,26 122,48 68,70"
            fill="#131c31"
            stroke="#c084fc"
            strokeWidth="2.5"
          />
          <circle
            cx="128"
            cy="48"
            r="5.5"
            fill="#0b1120"
            stroke="#c084fc"
            strokeWidth="2.5"
          />
        </g>
      )}

      {opId === "ANA" && (
        <path
          d="M 68 20 H 102 A 28 28 0 0 1 102 76 H 68 Z"
          fill="#131c31"
          stroke="#c084fc"
          strokeWidth="2.5"
        />
      )}

      {opId === "ORA" && (
        <path
          d="M 64 20 Q 98 20 130 48 Q 98 76 64 76 Q 80 48 64 20 Z"
          fill="#131c31"
          stroke="#a855f7"
          strokeWidth="2.5"
        />
      )}

      {opId === "XRA" && (
        <g>
          <path
            d="M 58 20 Q 74 48 58 76"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.2"
          />
          <path
            d="M 66 20 Q 100 20 132 48 Q 100 76 66 76 Q 82 48 66 20 Z"
            fill="#131c31"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
        </g>
      )}

      {opId === "CMP" && (
        <g>
          <rect
            x="66"
            y="22"
            width="64"
            height="52"
            rx="10"
            fill="#131c31"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <text
            x="98"
            y="52"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="bold"
          >
            A-B
          </text>
        </g>
      )}

      {/* Output Wire */}
      <motion.line
        x1={opId === "CMA" ? "134" : "130"}
        y1="48"
        x2="184"
        y2="48"
        stroke={strokeOut}
        strokeWidth="3.2"
        strokeLinecap="round"
        animate={{ stroke: strokeOut }}
        transition={{ duration: 0.25 }}
      />
      <text
        x="188"
        y="52"
        fill={outHigh ? "#34d399" : "#64748b"}
        fontSize="12"
        fontFamily="monospace"
        fontWeight="bold"
      >
        {bitOut}
      </text>
    </svg>
  );
}

function TiltCard3D({ children, className = "" }) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 190, damping: 24 });
  const sy = useSpring(my, { stiffness: 190, damping: 24 });

  const rotateX = useTransform(sy, [0, 1], [5, -5]);
  const rotateY = useTransform(sx, [0, 1], [-6, 6]);
  const gx = useTransform(sx, [0, 1], ["0%", "100%"]);
  const gy = useTransform(sy, [0, 1], ["0%", "100%"]);
  const sheen = useMotionTemplate`radial-gradient(300px circle at ${gx} ${gy}, rgba(192,132,252,0.16), transparent 70%)`;

  return (
    <div style={{ perspective: "1200px" }} className="h-full">
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          if (!ref.current) return;
          const r = ref.current.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={`relative h-full overflow-hidden ${className}`}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: sheen }}
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 hover:opacity-100"
        />
        <div className="relative z-20 h-full">{children}</div>
      </motion.div>
    </div>
  );
}

export default function LogicalSimulator({
  cpuState,
  setCpuState,
  backendStatus,
  backendError,
}) {
  const [operation, setOperation] = useState("ANA");
  const [inputA, setInputA] = useState("F0");
  const [inputB, setInputB] = useState("0F");
  const [activeBitIdx, setActiveBitIdx] = useState(0); // 0 = D7 (MSB), 7 = D0 (LSB)

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedOperation = OPERATIONS.find((item) => item.id === operation);

  // Live preview even before backend execution for interactive bit inspection
  const previewA = (() => {
    try {
      return parseHex(inputA);
    } catch {
      return 0;
    }
  })();

  const previewB = (() => {
    try {
      return parseHex(inputB);
    } catch {
      return 0;
    }
  })();

  const computeLiveBitwise = (a, b, op) => {
    if (op === "ANA") return a & b;
    if (op === "ORA") return a | b;
    if (op === "XRA") return a ^ b;
    if (op === "CMA") return ~a & 0xff;
    if (op === "CMP") return (a - b + 256) & 0xff;
    return 0;
  };

  const handleExecute = async () => {
    setError("");
    setSuccess("");
    setResult(null);

    try {
      const a = parseHex(inputA);
      const b = parseHex(inputB);

      if (!setCpuState) {
        throw new Error("CPU state connection is missing. Check App.jsx.");
      }

      setLoading(true);

      await createSession();

      const existingRegisters = cpuState?.registers || {};

      const registers = {
        A: a,
        B: b,
        C: existingRegisters.C ?? 0,
        D: existingRegisters.D ?? 0,
        E: existingRegisters.E ?? 0,
        H: existingRegisters.H ?? 0,
        L: existingRegisters.L ?? 0,
      };

      await updateRegisters(registers, 0x2000, cpuState?.SP ?? 0xfffe);
      await loadProgram([selectedOperation.opcode, 0x76], "2000H");

      const response = await executeStep();
      const updatedCPU = response.cpu_state;

      if (!updatedCPU || !updatedCPU.registers) {
        throw new Error("Backend did not return updated CPU state.");
      }

      setCpuState((previous) => ({
        ...previous,
        ...updatedCPU,
        registers: {
          ...previous.registers,
          ...updatedCPU.registers,
        },
        flags: {
          ...previous.flags,
          ...updatedCPU.flags,
        },
      }));

      const displayedValue =
        operation === "CMP"
          ? (a - b + 256) & 0xff
          : updatedCPU.registers.A;

      setResult({
        value: displayedValue,
        accumulator: updatedCPU.registers.A,
        inputA: a,
        inputB: b,
        operation,
        flags: updatedCPU.flags,
      });

      setSuccess(
        `${selectedOperation.label} (${selectedOperation.opcodeHex}) executed successfully by 8085 CPU.`,
      );
    } catch (err) {
      setError(err.message || "Logical instruction execution failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInputA("F0");
    setInputB("0F");
    setOperation("ANA");
    setActiveBitIdx(0);
    setResult(null);
    setError("");
    setSuccess("");
  };

  const sourceA = result ? result.inputA : previewA;
  const sourceB = result ? result.inputB : previewB;
  const outputVal = result
    ? result.value
    : computeLiveBitwise(previewA, previewB, operation);

  const bitsA = toBinary(sourceA).split("");
  const bitsB = toBinary(sourceB).split("");
  const bitsOut = toBinary(outputVal).split("");

  const toggleBit = (which, idx) => {
    const bitMask = 1 << (7 - idx);
    if (which === "A") {
      const next = (previewA ^ bitMask) & 0xff;
      setInputA(toHex(next));
    } else {
      const next = (previewB ^ bitMask) & 0xff;
      setInputB(toHex(next));
    }
    setActiveBitIdx(idx);
    setResult(null);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#070B16] p-4 text-white md:p-7">
      {/* Ambient Logic Grid */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-purple-600/12 blur-[135px]" />
        <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-cyan-500/12 blur-[140px]" />
        <div
          className="absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.22) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl space-y-6">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D1426]/85 p-5 shadow-2xl backdrop-blur-xl md:flex-row md:items-center md:p-6">
          <div>
            <div className="mb-2 flex items-center gap-2 text-purple-400">
              <Binary size={19} />
              <span className="font-mono text-xs font-bold uppercase tracking-[0.25em]">
                8085 Logic Gate Workbench
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight md:text-4xl">
              Logical Simulator
            </h1>

            <p className="mt-1.5 text-sm text-slate-400">
              Inspect bit-by-bit gate signal flow, toggle individual bits, and
              execute 8085 logical instructions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/10 bg-[#070C17] px-3.5 py-2.5 text-right">
              <div className="font-mono text-[10px] font-bold tracking-widest text-slate-500">
                GATE · OPCODE
              </div>
              <div className="font-mono text-xs font-bold text-purple-300">
                {selectedOperation?.gate} · {selectedOperation?.opcodeHex}
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-purple-500/25 bg-purple-500/10 px-4 py-3">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  backendStatus === "connected"
                    ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                    : "bg-amber-400"
                }`}
              />
              <span className="text-xs font-bold text-slate-200">
                {backendStatus === "connected"
                  ? "BACKEND CONNECTED"
                  : "CHECK BACKEND CONNECTION"}
              </span>
            </div>
          </div>
        </div>

        {/* INSTRUCTION SELECTION */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="text-purple-400" size={18} />
              <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
                Select Logic Gate Instruction
              </h2>
            </div>
            <span className="hidden font-mono text-xs text-slate-500 sm:inline">
              BITWISE & COMPARE
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-5">
            {OPERATIONS.map((item) => {
              const Icon = item.icon;
              const active = operation === item.id;

              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -4, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2, ease: PREMIUM_EASE }}
                  onClick={() => {
                    setOperation(item.id);
                    setResult(null);
                    setError("");
                    setSuccess("");
                  }}
                  className={`group rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-purple-400 bg-gradient-to-br from-purple-500/15 via-[#131B31] to-cyan-500/10 shadow-xl shadow-purple-950/50"
                      : "border-white/10 bg-[#111827]/90 hover:border-purple-400/45"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`rounded-xl border p-2.5 transition ${
                        active
                          ? "border-purple-300/45 bg-purple-400/15 text-purple-200"
                          : "border-white/10 bg-white/[0.03] text-slate-400 group-hover:text-purple-300"
                      }`}
                    >
                      <Icon size={20} />
                    </div>
                    <span className="rounded-md border border-white/10 bg-[#070C17] px-2 py-0.5 font-mono text-[10px] font-bold text-purple-300">
                      {item.gate}
                    </span>
                  </div>

                  <div className="mt-3.5 flex items-baseline justify-between">
                    <h3 className="text-lg font-black text-white">
                      {item.label}
                    </h3>
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {item.symbol}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* INPUT AND RESULT */}
        <div className="grid gap-5 lg:grid-cols-2">
          {/* INPUT PANEL */}
          <TiltCard3D className="rounded-2xl border border-white/10 bg-[#111827]/95 p-5 shadow-xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="text-purple-400" size={19} />
                <h2 className="font-bold text-white">CPU Input Registers</h2>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-400">
                HEX (00H–FFH)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-[#080E1B] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-bold tracking-wider text-slate-400">
                    ACCUMULATOR A
                  </label>
                  <span className="font-mono text-xs font-bold text-purple-300">
                    {formatPreviewHex(inputA)}
                  </span>
                </div>

                <input
                  value={inputA}
                  onChange={(e) => {
                    setInputA(e.target.value);
                    setResult(null);
                  }}
                  maxLength={3}
                  className="w-full rounded-lg border border-white/10 bg-[#050912] px-3.5 py-3 font-mono text-2xl font-bold text-purple-300 outline-none transition focus:border-purple-400"
                  placeholder="F0"
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-[#080E1B] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-bold tracking-wider text-slate-400">
                    REGISTER B
                  </label>
                  <span className="font-mono text-xs font-bold text-cyan-300">
                    {operation === "CMA" ? "N/A" : formatPreviewHex(inputB)}
                  </span>
                </div>

                <input
                  value={inputB}
                  onChange={(e) => {
                    setInputB(e.target.value);
                    setResult(null);
                  }}
                  maxLength={3}
                  disabled={operation === "CMA"}
                  className="w-full rounded-lg border border-white/10 bg-[#050912] px-3.5 py-3 font-mono text-2xl font-bold text-cyan-300 outline-none transition focus:border-cyan-400 disabled:opacity-40"
                  placeholder="0F"
                />
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Enter hex values (00H–FFH) or click any bit below to flip signals
              live.
              {operation === "CMA" && " Register B is not used by CMA."}
            </p>

            <div className="mt-6 flex gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleExecute}
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-4 py-3.5 text-sm font-black text-white shadow-lg shadow-purple-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play size={17} />
                {loading ? "EXECUTING..." : "EXECUTE INSTRUCTION"}
              </motion.button>

              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 text-slate-300 transition hover:border-purple-300/35 hover:bg-white/[0.08] disabled:opacity-50"
                title="Reset simulator inputs"
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </TiltCard3D>

          {/* RESULT PANEL */}
          <TiltCard3D className="rounded-2xl border border-purple-500/25 bg-gradient-to-br from-[#12192E] via-[#0E1526] to-[#0B1726] p-5 shadow-xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="text-emerald-400" size={19} />
                <h2 className="font-bold text-white">Execution Result</h2>
              </div>
              <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                {result ? "CPU VERIFIED" : "LIVE PREVIEW"}
              </span>
            </div>

            {!result ? (
              <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#070C17]/70 p-5 text-center">
                <div className="mb-3 rounded-2xl border border-purple-400/25 bg-purple-400/10 p-3.5">
                  <Binary size={28} className="text-purple-300" />
                </div>

                <p className="font-bold text-slate-200">
                  Preview: {toHex(outputVal)}H
                </p>

                <p className="mt-1 max-w-xs text-xs text-slate-500">
                  Execute {selectedOperation?.label} to commit state to the 8085
                  CPU and update status flags.
                </p>
              </div>
            ) : (
              <div>
                <p className="font-mono text-xs font-bold tracking-widest text-slate-400">
                  {operation === "CMP"
                    ? "COMPARISON RESULT (A − B)"
                    : operation === "CMA"
                      ? "COMPLEMENTED ACCUMULATOR"
                      : "LOGICAL RESULT"}
                </p>

                <div className="mt-2 font-mono text-5xl font-black text-emerald-400">
                  {toHex(result.value)}H
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[#080D18] p-3">
                    <p className="text-xs text-slate-500">DECIMAL</p>
                    <p className="mt-1 font-mono text-xl font-bold tabular-nums">
                      {result.value}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#080D18] p-3">
                    <p className="text-xs text-slate-500">BINARY</p>
                    <p className="mt-1 font-mono text-sm font-bold text-purple-300 tabular-nums">
                      {toBinary(result.value)}
                    </p>
                  </div>
                </div>

                {operation === "CMP" && (
                  <div className="mt-3 rounded-xl border border-purple-500/20 bg-purple-500/5 p-3">
                    <p className="text-xs text-purple-300">
                      Accumulator A remains unchanged:
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold">
                      {toHex(result.accumulator)}H
                    </p>
                  </div>
                )}
              </div>
            )}
          </TiltCard3D>
        </div>

        {/* INTERACTIVE LOGIC GATE SIGNAL FLOW VISUALIZER */}
        <section className="rounded-2xl border border-white/10 bg-[#111827]/95 p-5 shadow-xl sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Binary className="text-purple-400" size={19} />
              <h2 className="font-bold text-white">
                Interactive Logic Gate Signal Flow (D7 → D0)
              </h2>
            </div>
            <span className="font-mono text-xs text-cyan-300">
              INSPECTING BIT D{7 - activeBitIdx} · CLICK ANY BIT TO TOGGLE
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            {/* Left: Interactive 8-Bit Lanes */}
            <div className="space-y-4 lg:col-span-7">
              {/* Bit index selector header */}
              <div className="grid grid-cols-8 gap-1.5 text-center font-mono text-[10px] font-bold text-slate-500">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveBitIdx(idx)}
                    className={`rounded py-1 transition ${
                      activeBitIdx === idx
                        ? "bg-cyan-400/20 text-cyan-200"
                        : "hover:text-slate-300"
                    }`}
                  >
                    D{7 - idx}
                  </button>
                ))}
              </div>

              {/* Input A Row */}
              <div>
                <div className="mb-1.5 flex justify-between text-xs text-slate-400">
                  <span>INPUT A (ACC)</span>
                  <span className="font-mono text-purple-300">
                    {toHex(sourceA)}H · {toBinary(sourceA)}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1.5">
                  {bitsA.map((bit, index) => {
                    const selected = activeBitIdx === index;
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => toggleBit("A", index)}
                        className={`rounded-lg border py-2 text-center font-mono text-sm font-bold transition ${
                          bit === "1"
                            ? "border-purple-400/45 bg-purple-500/20 text-purple-200"
                            : "border-white/[0.06] bg-white/[0.03] text-slate-500"
                        } ${selected ? "ring-2 ring-cyan-300/80" : ""}`}
                      >
                        {bit}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Input B Row */}
              <div className={operation === "CMA" ? "opacity-40" : ""}>
                <div className="mb-1.5 flex justify-between text-xs text-slate-400">
                  <span>INPUT B (REG B)</span>
                  <span className="font-mono text-cyan-300">
                    {operation === "CMA"
                      ? "BYPASSED"
                      : `${toHex(sourceB)}H · ${toBinary(sourceB)}`}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1.5">
                  {bitsB.map((bit, index) => {
                    const selected = activeBitIdx === index;
                    return (
                      <button
                        key={index}
                        type="button"
                        disabled={operation === "CMA"}
                        onClick={() => toggleBit("B", index)}
                        className={`rounded-lg border py-2 text-center font-mono text-sm font-bold transition ${
                          bit === "1"
                            ? "border-cyan-400/45 bg-cyan-500/20 text-cyan-200"
                            : "border-white/[0.06] bg-white/[0.03] text-slate-500"
                        } ${selected ? "ring-2 ring-cyan-300/80" : ""}`}
                      >
                        {bit}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Output Bits Row */}
              <div>
                <div className="mb-1.5 flex justify-between text-xs text-slate-400">
                  <span>{selectedOperation?.label} GATE OUTPUT</span>
                  <span className="font-mono text-emerald-300">
                    {toHex(outputVal)}H · {toBinary(outputVal)}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1.5">
                  {bitsOut.map((bit, index) => {
                    const selected = activeBitIdx === index;
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setActiveBitIdx(index)}
                        className={`rounded-lg border py-2 text-center font-mono text-sm font-bold transition ${
                          bit === "1"
                            ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.18)]"
                            : "border-white/[0.06] bg-[#080D18] text-slate-600"
                        } ${selected ? "ring-2 ring-emerald-300/80" : ""}`}
                      >
                        {bit}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Live Single-Bit Gate Circuit Card */}
            <div className="flex flex-col items-center justify-between rounded-2xl border border-purple-400/25 bg-[#080D18] p-4 text-center lg:col-span-5">
              <div className="flex w-full items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[11px]">
                <span className="font-bold text-purple-300">
                  {selectedOperation?.gate}
                </span>
                <span className="text-slate-400">BIT D{7 - activeBitIdx}</span>
              </div>

              <div className="my-3 flex w-full items-center justify-center">
                <GateDiagramSVG
                  opId={operation}
                  bitA={bitsA[activeBitIdx]}
                  bitB={bitsB[activeBitIdx]}
                  bitOut={bitsOut[activeBitIdx]}
                />
              </div>

              <div className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#0D1426] px-3.5 py-2.5 font-mono text-xs">
                <span className="text-slate-400">{selectedOperation?.symbol}</span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                  OUT: {bitsOut[activeBitIdx]}
                  <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FLAGS */}
        <section className="rounded-2xl border border-white/10 bg-[#111827]/95 p-5 shadow-xl">
          <h2 className="mb-4 font-bold">8085 Flag Register</h2>

          <div className="grid grid-cols-5 gap-2">
            {FLAG_NAMES.map((flag) => {
              const value = getFlag(result?.flags, flag);

              return (
                <div
                  key={flag}
                  className="rounded-xl border border-white/10 bg-[#080D18] p-3 text-center"
                >
                  <p className="text-xs font-bold text-slate-400">{flag}</p>

                  <p
                    className={`mt-2 text-2xl font-black ${
                      result && value ? "text-emerald-400" : "text-slate-600"
                    }`}
                  >
                    {result ? value : "—"}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-slate-500">
            S: Sign | Z: Zero | AC: Auxiliary Carry | P: Parity | CY: Carry
          </p>
        </section>

        {/* STATUS MESSAGES */}
        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} />
            <div>
              <p className="font-bold">Execution Error</p>
              <p className="mt-1">{error}</p>
              {backendError && (
                <p className="mt-1 text-xs opacity-75">{backendError}</p>
              )}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-slate-400">
          <strong className="text-purple-300">Execution note:</strong>{" "}
          Instructions are loaded into backend memory and executed by the 8085
          CPU engine. CMP updates flags without changing A. CMA complements A
          without changing flags.
        </div>
      </div>
    </div>
  );
}
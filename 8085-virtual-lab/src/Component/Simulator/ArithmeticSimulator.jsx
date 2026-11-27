import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Calculator,
  Plus,
  Minus,
  ArrowUp,
  ArrowDown,
  Play,
  RotateCcw,
  Cpu,
  Activity,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Equal,
  Binary,
} from "lucide-react";

import {
  createSession,
  updateRegisters,
  loadProgram,
  executeStep,
} from "../../services/cpuApi";

const OPERATIONS = [
  {
    id: "ADD",
    label: "ADD B",
    symbol: "+",
    opcode: 0x80,
    opcodeHex: "80H",
    description: "A ← A + B",
    detail: "Add register B to accumulator A",
    icon: Plus,
  },
  {
    id: "SUB",
    label: "SUB B",
    symbol: "−",
    opcode: 0x90,
    opcodeHex: "90H",
    description: "A ← A − B",
    detail: "Subtract register B from accumulator A",
    icon: Minus,
  },
  {
    id: "INR",
    label: "INR",
    symbol: "+1",
    opcodeHex: "3CH / 04H",
    description: "R ← R + 1",
    detail: "Increment selected register by 1",
    icon: ArrowUp,
  },
  {
    id: "DCR",
    label: "DCR",
    symbol: "−1",
    opcodeHex: "3DH / 05H",
    description: "R ← R − 1",
    detail: "Decrement selected register by 1",
    icon: ArrowDown,
  },
];

const FLAGS = [
  { key: "S", name: "Sign" },
  { key: "Z", name: "Zero" },
  { key: "AC", name: "Aux Carry" },
  { key: "P", name: "Parity" },
  { key: "CY", name: "Carry" },
];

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

const toDecimalPreview = (raw) => {
  const cleaned = (raw || "")
    .trim()
    .toUpperCase()
    .replace(/H$/, "")
    .replace(/^0X/, "");
  if (!cleaned || !/^[0-9A-F]{1,2}$/.test(cleaned)) return "—";
  return String(parseInt(cleaned, 16));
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

const INITIAL_RESULT = {
  value: null,
  register: "A",
  operation: "",
  flags: null,
};

function TiltPanel3D({
  children,
  className = "",
  glareColor = "rgba(34,211,238,0.14)",
}) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 190, damping: 24 });
  const sy = useSpring(my, { stiffness: 190, damping: 24 });

  const rotateX = useTransform(sy, [0, 1], [6, -6]);
  const rotateY = useTransform(sx, [0, 1], [-7, 7]);
  const gx = useTransform(sx, [0, 1], ["0%", "100%"]);
  const gy = useTransform(sy, [0, 1], ["0%", "100%"]);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${gx} ${gy}, ${glareColor}, transparent 70%)`;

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
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 hover:opacity-100"
        />
        <div className="relative z-20 h-full">{children}</div>
      </motion.div>
    </div>
  );
}

export default function ArithmeticSimulator({
  cpuState,
  setCpuState,
  backendStatus,
  backendError,
}) {
  const [operation, setOperation] = useState("ADD");
  const [register, setRegister] = useState("B");
  const [inputA, setInputA] = useState("25");
  const [inputB, setInputB] = useState("14");
  const [result, setResult] = useState(INITIAL_RESULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedOperation = OPERATIONS.find((item) => item.id === operation);
  const activeOpcodeHex =
    operation === "INR"
      ? register === "A"
        ? "3CH"
        : "04H"
      : operation === "DCR"
        ? register === "A"
          ? "3DH"
          : "05H"
        : selectedOperation?.opcodeHex || "80H";

  const handleExecute = async () => {
    setError("");
    setSuccess("");
    setResult(INITIAL_RESULT);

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

      let opcode;

      if (operation === "ADD") {
        opcode = 0x80;
      } else if (operation === "SUB") {
        opcode = 0x90;
      } else if (operation === "INR") {
        opcode = register === "A" ? 0x3c : 0x04;
      } else {
        opcode = register === "A" ? 0x3d : 0x05;
      }

      await updateRegisters(registers, 0x2000, cpuState?.SP ?? 0xfffe);

      await loadProgram([opcode, 0x76], "2000H");

      const response = await executeStep();

      const updatedCPU = response.cpu_state;

      if (!updatedCPU) {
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

      const resultRegister =
        operation === "INR" || operation === "DCR" ? register : "A";

      const value = updatedCPU.registers[resultRegister];

      setResult({
        value,
        register: resultRegister,
        operation,
        flags: updatedCPU.flags,
      });

      setSuccess(
        `${selectedOperation.label} (${activeOpcodeHex}) executed at 2000H.`,
      );
    } catch (err) {
      setError(err.message || "Instruction execution failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInputA("25");
    setInputB("14");
    setOperation("ADD");
    setRegister("B");
    setResult(INITIAL_RESULT);
    setError("");
    setSuccess("");
  };

  const resultBits =
    result.value !== null ? toBinary(result.value).split("") : null;

  const isUnary = operation === "INR" || operation === "DCR";
  const operandTarget = isUnary ? register : "A";

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#060A14] p-4 text-white md:p-7">
      {/* Subtle 3D Grid & Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-12 h-80 w-80 rounded-full bg-cyan-500/10 blur-[130px]" />
        <div className="absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-purple-600/10 blur-[140px]" />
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
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0C1324]/85 p-5 shadow-2xl backdrop-blur-xl md:flex-row md:items-center md:p-6">
          <div>
            <div className="mb-2 flex items-center gap-2 text-cyan-400">
              <Calculator size={18} />
              <span className="text-xs font-bold uppercase tracking-[0.25em]">
                8085 ALU Workbench
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight md:text-4xl">
              Arithmetic Simulator
            </h1>

            <p className="mt-1.5 text-sm text-slate-400">
              Compute 8-bit hexadecimal arithmetic expressions and inspect live
              register & status flag outputs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/10 bg-[#070C17] px-3.5 py-2.5 text-right">
              <div className="text-[10px] font-bold tracking-widest text-slate-500">
                OPCODE · ADDR
              </div>
              <div className="font-mono text-sm font-bold text-cyan-300">
                {activeOpcodeHex} · @2000H
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3">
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

        {/* OPERATIONS (CALCULATOR FUNCTION KEYS) */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="text-cyan-400" size={18} />
              <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
                ALU Function Keys
              </h2>
            </div>
            <span className="hidden font-mono text-xs text-slate-500 sm:inline">
              8-BIT HEX ARITHMETIC
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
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
                    setResult(INITIAL_RESULT);
                    setError("");
                    setSuccess("");
                  }}
                  className={`group rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-cyan-400 bg-gradient-to-br from-cyan-400/15 via-[#101B33] to-blue-500/10 shadow-xl shadow-cyan-950/50"
                      : "border-white/10 bg-[#101726]/90 hover:border-cyan-400/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`rounded-xl border p-2 transition ${
                          active
                            ? "border-cyan-300/40 bg-cyan-400/15 text-cyan-300"
                            : "border-white/10 bg-white/[0.03] text-slate-400 group-hover:text-cyan-300"
                        }`}
                      >
                        <Icon size={18} />
                      </div>
                      <span
                        className={`rounded-lg px-2 py-0.5 font-mono text-sm font-black ${
                          active
                            ? "bg-cyan-400/20 text-cyan-200"
                            : "bg-white/[0.04] text-slate-300"
                        }`}
                      >
                        {item.symbol}
                      </span>
                    </div>
                    <span className="rounded-md border border-white/10 bg-[#070C17] px-2 py-0.5 font-mono text-[11px] font-bold text-slate-300">
                      {item.opcodeHex}
                    </span>
                  </div>

                  <div className="mt-3.5 flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-black text-white">
                      {item.label}
                    </h3>
                    <span className="font-mono text-xs font-bold text-cyan-300/90">
                      {item.description}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {item.detail}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* CALCULATOR EXPRESSION DECK & 3D RESULT DISPLAY */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <TiltPanel3D className="rounded-2xl border border-white/10 bg-[#101726]/95 p-5 shadow-xl sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="text-cyan-400" size={19} />
                  <h2 className="font-bold text-white">Operand Keypad</h2>
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-400">
                  HEX (00H–FFH)
                </span>
              </div>

              {/* Live Expression Tape */}
              <div className="mb-4 flex items-center justify-between rounded-xl border border-cyan-400/20 bg-[#060B16] px-4 py-2.5 font-mono text-xs">
                <span className="text-slate-500">EXPR</span>
                <div className="flex items-center gap-2 font-bold text-slate-200">
                  {isUnary ? (
                    <>
                      <span className="text-cyan-300">
                        {formatPreviewHex(register === "A" ? inputA : inputB)}
                      </span>
                      <span className="rounded bg-cyan-400/15 px-1.5 py-0.5 text-cyan-200">
                        {selectedOperation?.symbol}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-cyan-300">
                        {formatPreviewHex(inputA)}
                      </span>
                      <span className="rounded bg-cyan-400/15 px-1.5 py-0.5 text-cyan-200">
                        {selectedOperation?.symbol}
                      </span>
                      <span className="text-purple-300">
                        {formatPreviewHex(inputB)}
                      </span>
                    </>
                  )}
                  <Equal size={13} className="text-slate-500" />
                  <span className="text-emerald-400">
                    {result.value !== null ? `${toHex(result.value)}H` : "??H"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div
                  className={`rounded-xl border p-3.5 transition ${
                    !isUnary || register === "A"
                      ? "border-cyan-400/35 bg-[#080E1B]"
                      : "border-white/[0.06] bg-[#070B15]/70 opacity-75"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="reg-a-input"
                      className="text-xs font-bold tracking-wider text-slate-400"
                    >
                      OPERAND A (ACC)
                    </label>
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {formatPreviewHex(inputA)} · DEC {toDecimalPreview(inputA)}
                    </span>
                  </div>
                  <input
                    id="reg-a-input"
                    value={inputA}
                    onChange={(e) => setInputA(e.target.value)}
                    maxLength={3}
                    className="w-full rounded-lg border border-white/10 bg-[#050912] px-3.5 py-3 font-mono text-2xl font-bold text-cyan-300 outline-none transition focus:border-cyan-400"
                    placeholder="25"
                  />
                </div>

                <div
                  className={`rounded-xl border p-3.5 transition ${
                    !isUnary || register === "B"
                      ? "border-purple-400/35 bg-[#080E1B]"
                      : "border-white/[0.06] bg-[#070B15]/70 opacity-75"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="reg-b-input"
                      className="text-xs font-bold tracking-wider text-slate-400"
                    >
                      OPERAND B (REG B)
                    </label>
                    <span className="font-mono text-xs font-bold text-purple-300">
                      {formatPreviewHex(inputB)} · DEC {toDecimalPreview(inputB)}
                    </span>
                  </div>
                  <input
                    id="reg-b-input"
                    value={inputB}
                    onChange={(e) => setInputB(e.target.value)}
                    maxLength={3}
                    className="w-full rounded-lg border border-white/10 bg-[#050912] px-3.5 py-3 font-mono text-2xl font-bold text-purple-300 outline-none transition focus:border-purple-400"
                    placeholder="14"
                  />
                </div>
              </div>

              {isUnary && (
                <div className="mt-4">
                  <label className="mb-2 block text-xs font-bold tracking-wider text-slate-400">
                    TARGET REGISTER FOR {operation}
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    {["A", "B"].map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setRegister(item)}
                        className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                          register === item
                            ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                            : "border-white/10 bg-[#080E1B] text-slate-400 hover:text-white"
                        }`}
                      >
                        Register {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExecute}
                  disabled={loading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-3.5 text-sm font-black text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Play size={17} />
                  {loading ? "COMPUTING..." : "= COMPUTE (EXECUTE)"}
                </motion.button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading}
                  className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 font-mono text-xs font-bold text-slate-300 transition hover:border-cyan-300/35 hover:bg-white/[0.08] disabled:opacity-50"
                  title="Clear / Reset inputs"
                  aria-label="Reset simulator inputs"
                >
                  <RotateCcw size={16} />
                  <span>AC</span>
                </button>
              </div>
            </TiltPanel3D>
          </div>

          {/* 3D CALCULATOR READOUT SCREEN */}
          <div className="lg:col-span-6">
            <TiltPanel3D
              glareColor="rgba(52,211,153,0.16)"
              className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#10192D] via-[#0E1526] to-[#15132B] p-5 shadow-2xl sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-emerald-400" size={18} />
                  <h2 className="font-bold text-white">Calculator Readout</h2>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                  <Binary size={11} />
                  <span>REG {operandTarget}</span>
                </div>
              </div>

              {result.value === null ? (
                <div className="flex min-h-[224px] flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#070C17]/80 p-6 text-center">
                  <div className="mb-3 rounded-2xl border border-cyan-400/25 bg-cyan-400/10 p-4 shadow-inner">
                    <Calculator size={30} className="text-cyan-300" />
                  </div>
                  <p className="font-bold text-slate-200">00H Ready</p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                    Pick an operator key, enter hex operands, and press{" "}
                    <span className="font-mono text-slate-300">= COMPUTE</span>{" "}
                    to evaluate.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between rounded-xl border border-emerald-400/25 bg-[#060B16] px-4 py-3.5">
                    <div>
                      <p className="font-mono text-[11px] font-bold tracking-widest text-slate-400">
                        RESULT · REGISTER {result.register}
                      </p>
                      <div className="mt-1 font-mono text-4xl font-black text-emerald-400 sm:text-5xl">
                        {toHex(result.value)}H
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[10px] font-bold tracking-wider text-slate-500">
                        FUNCTION
                      </span>
                      <div className="mt-0.5 font-mono text-sm font-bold text-cyan-300">
                        {selectedOperation?.label || result.operation}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-[#070C17] p-3">
                      <p className="text-[10px] font-bold tracking-wider text-slate-500">
                        DECIMAL (BASE 10)
                      </p>
                      <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                        {result.value}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#070C17] p-3">
                      <p className="text-[10px] font-bold tracking-wider text-slate-500">
                        BINARY (BASE 2)
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-cyan-300 tabular-nums">
                        {toBinary(result.value)}
                      </p>
                    </div>
                  </div>

                  {/* Interactive 8-Bit D7..D0 Bit Strip */}
                  {resultBits && (
                    <div className="rounded-xl border border-white/10 bg-[#070C17] p-3">
                      <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold tracking-wider text-slate-500">
                        <span>8-BIT REGISTER BUS</span>
                        <span>MSB (D7) → LSB (D0)</span>
                      </div>
                      <div className="grid grid-cols-8 gap-1.5">
                        {resultBits.map((bit, i) => {
                          const isHigh = bit === "1";
                          return (
                            <div
                              key={i}
                              className={`rounded-lg border py-1.5 text-center font-mono transition ${
                                isHigh
                                  ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                                  : "border-white/[0.06] bg-[#0B1222] text-slate-500"
                              }`}
                            >
                              <div className="text-[9px] opacity-70">
                                D{7 - i}
                              </div>
                              <div className="text-xs font-bold">{bit}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </TiltPanel3D>
          </div>
        </div>

        {/* FLAGS */}
        <section className="rounded-2xl border border-white/10 bg-[#101726]/95 p-5 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-white">8085 Flag Register</h2>
            <span className="font-mono text-xs text-slate-400">
              STATUS INDICATORS
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {FLAGS.map((flag) => {
              const value =
                result.flags?.[flag.key] ??
                result.flags?.[flag.key.toLowerCase()] ??
                0;
              const isSet = result.value !== null && Boolean(Number(value));

              return (
                <div
                  key={flag.key}
                  className={`rounded-xl border p-3.5 text-center transition ${
                    isSet
                      ? "border-emerald-400/45 bg-emerald-400/10 shadow-md shadow-emerald-950/30"
                      : "border-white/10 bg-[#080E1B]"
                  }`}
                >
                  <p className="font-mono text-xs font-bold text-slate-300">
                    {flag.key}
                  </p>
                  <p className="text-[10px] text-slate-500">{flag.name}</p>
                  <p
                    className={`mt-2 font-mono text-2xl font-black ${
                      isSet ? "text-emerald-400" : "text-slate-600"
                    }`}
                  >
                    {result.value === null ? "—" : Number(value)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* STATUS */}
        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <CheckCircle2 size={19} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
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
          <strong className="text-cyan-300">Execution note:</strong> This
          simulator loads the selected machine opcode into backend memory at{" "}
          <span className="font-mono text-slate-300">2000H</span> and executes
          it through the 8085 CPU engine.{" "}
          <span className="font-mono text-slate-300">INR</span> and{" "}
          <span className="font-mono text-slate-300">DCR</span> preserve the
          Carry (<span className="font-mono text-slate-300">CY</span>) flag.
        </div>
      </div>
    </div>
  );
}
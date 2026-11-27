
import { useState } from "react";
import { motion } from "framer-motion";
import {
  RotateCcw,
  Zap,
  Activity,
  Terminal,
  Waves,
  Sparkles,
  Play,
  Loader2,
} from "lucide-react";

import Tilt3DCard from "../Component/dashboard/Tilt3DCard";

import {
  createSession,
  updateRegisters,
  loadProgram,
  executeStep,
} from "../services/cpuApi";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const FLAG_META = [
  {
    key: "S",
    bit: "D7",
    weight: 128,
    name: "Sign Flag",
    accent: "cyan",
    rule: "HIGH (1) when bit D7 = 1 (negative in 2's complement).",
  },
  {
    key: "Z",
    bit: "D6",
    weight: 64,
    name: "Zero Flag",
    accent: "purple",
    rule: "HIGH (1) when ALU output equals 00H.",
  },
  {
    key: "AC",
    bit: "D4",
    weight: 16,
    name: "Aux Carry",
    accent: "orange",
    rule: "HIGH (1) on carry from bit D3 to D4 during arithmetic.",
  },
  {
    key: "P",
    bit: "D2",
    weight: 4,
    name: "Parity Flag",
    accent: "emerald",
    rule: "HIGH (1) when the number of set bits is even.",
  },
  {
    key: "CY",
    bit: "D0",
    weight: 1,
    name: "Carry Flag",
    accent: "cyan",
    rule: "HIGH (1) on unsigned overflow or borrow.",
  },
];

const FLAG_PRESETS = [
  {
    label: "OVERFLOW + CARRY (FFH + 01H)",
    op1: "FF",
    op2: "01",
    op: "ADD",
  },
  {
    label: "SIGN NEGATIVE (7FH + 01H)",
    op1: "7F",
    op2: "01",
    op: "ADD",
  },
  {
    label: "AUX CARRY D3→D4 (09H + 08H)",
    op1: "09",
    op2: "08",
    op: "ADD",
  },
  {
    label: "ZERO RESULT (44H - 44H)",
    op1: "44",
    op2: "44",
    op: "SUB",
  },
];

const ACCENT = {
  cyan: {
    border: "border-cyan-400/35",
    text: "text-cyan-300",
    bg: "bg-cyan-400/10",
    glow: "bg-cyan-400 shadow-[0_0_14px_#22d3ee]",
  },
  purple: {
    border: "border-purple-400/35",
    text: "text-purple-300",
    bg: "bg-purple-400/10",
    glow: "bg-purple-400 shadow-[0_0_14px_#c084fc]",
  },
  orange: {
    border: "border-orange-400/35",
    text: "text-orange-300",
    bg: "bg-orange-400/10",
    glow: "bg-orange-400 shadow-[0_0_14px_#fb923c]",
  },
  emerald: {
    border: "border-emerald-400/35",
    text: "text-emerald-300",
    bg: "bg-emerald-400/10",
    glow: "bg-emerald-400 shadow-[0_0_14px_#34d399]",
  },
};

const EMPTY_FLAGS = {
  S: 0,
  Z: 0,
  AC: 0,
  P: 0,
  CY: 0,
};

const OPCODES = {
  ADD: 0x80,
  SUB: 0x90,
  ANA: 0xa0,
  XRA: 0xa8,
  ORA: 0xb0,
};

const normalizeFlags = (flags = {}) => ({
  S: Number(flags.S ?? 0),
  Z: Number(flags.Z ?? 0),
  AC: Number(flags.AC ?? 0),
  P: Number(flags.P ?? 0),
  CY: Number(flags.CY ?? 0),
});

const clampByte = (hexStr) => {
  const value = String(hexStr ?? "").trim();

  if (!value) return null;

  const cleaned = value.replace(/^0X/i, "").replace(/H$/i, "");
  const parsed = parseInt(cleaned, 16);

  if (
    !/^[0-9A-Fa-f]{1,2}$/.test(cleaned) ||
    Number.isNaN(parsed) ||
    parsed < 0 ||
    parsed > 255
  ) {
    return null;
  }

  return parsed;
};

const toHex = (value, length = 2) =>
  ((Number(value) || 0) & (length === 4 ? 0xffff : 0xff))
    .toString(16)
    .toUpperCase()
    .padStart(length, "0");

/* ============================================================================
   LIVE LOGIC WAVEFORM SCOPE
============================================================================ */

function LogicWaveformScope({ flags, pswHex, pswBin }) {
  const activeCount = ["S", "Z", "AC", "P", "CY"].filter(
    (key) => flags[key] === 1,
  ).length;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#050912] p-5 shadow-2xl">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(34,211,238,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.22) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative z-10 flex items-center justify-between border-b border-slate-800/90 pb-3 font-mono text-[10px]">
        <span className="flex items-center gap-2 font-bold tracking-[2px] text-cyan-300">
          <Waves size={14} />
          PSW LOGIC SCOPE
        </span>

        <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-300">
          {activeCount}/5 ASSERTED
        </span>
      </div>

      <div className="relative z-10 my-4 rounded-2xl border border-slate-800/90 bg-[#080F1E]/90 p-3">
        <svg
          viewBox="0 0 320 68"
          className="h-16 w-full overflow-visible"
          role="img"
          aria-label="8-bit PSW binary square wave trace"
        >
          {pswBin.split("").map((bit, idx) => {
            const x0 = idx * 40;
            const x1 = x0 + 40;
            const yHigh = 14;
            const yLow = 52;
            const y = bit === "1" ? yHigh : yLow;
            const nextBit = pswBin[idx + 1];
            const nextY = nextBit
              ? nextBit === "1"
                ? yHigh
                : yLow
              : y;

            return (
              <g key={idx}>
                <line
                  x1={x0}
                  y1={y}
                  x2={x1}
                  y2={y}
                  stroke={bit === "1" ? "#34d399" : "#334155"}
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {nextBit && y !== nextY && (
                  <line
                    x1={x1}
                    y1={y}
                    x2={x1}
                    y2={nextY}
                    stroke="#22d3ee"
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}
        </svg>

        <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-500">
          <span>D7 (MSB)</span>
          <span>D4</span>
          <span>D0 (LSB)</span>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono">
        <div>
          <span className="block text-[9px] tracking-widest text-slate-500">
            PSW WORD
          </span>

          <span className="text-2xl font-black text-white">
            {pswHex}
            <span className="ml-0.5 text-sm text-cyan-300">H</span>
          </span>
        </div>

        <div className="text-right">
          <span className="block text-[9px] tracking-widest text-slate-500">
            BITSTREAM
          </span>

          <span className="text-xs font-bold tracking-wider text-emerald-300">
            {pswBin.slice(0, 4)}·{pswBin.slice(4)}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN FLAG VISUALIZER
============================================================================ */

export default function FlagVisualizer({ cpuState, setCpuState }) {
  const flags = normalizeFlags(cpuState?.flags);

  const [op1Hex, setOp1Hex] = useState("7F");
  const [op2Hex, setOp2Hex] = useState("01");
  const [operation, setOperation] = useState("ADD");

  const [lastResult, setLastResult] = useState(null);
  const [probeLog, setProbeLog] = useState(
    "PROBE BUS READY · CLICK ANY SIGNAL RAIL",
  );

  const [loading, setLoading] = useState(false);
  const [backendError, setBackendError] = useState("");
  const [backendMessage, setBackendMessage] = useState("");

  /* ------------------------------------------------------------------------
     SYNCHRONIZE REAL BACKEND CPU STATE WITH REACT APP STATE
  ------------------------------------------------------------------------ */

  const applyBackendCPUState = (response) => {
    const backendCPU = response?.cpu_state;

    if (!backendCPU) {
      throw new Error("Backend did not return CPU state.");
    }

    setCpuState((prev) => ({
      ...prev,
      ...backendCPU,

      registers: {
        ...(prev?.registers || {}),
        ...(backendCPU.registers || {}),
      },

      flags: backendCPU.flags
        ? normalizeFlags(backendCPU.flags)
        : normalizeFlags(prev?.flags),

      PC: backendCPU.PC ?? prev?.PC,
      SP: backendCPU.SP ?? prev?.SP,
    }));

    return backendCPU;
  };

  /* ------------------------------------------------------------------------
     REAL 8085 BACKEND EXECUTION
  ------------------------------------------------------------------------ */

  const applyALU = async (aHex, bHex, op) => {
    if (loading) return;

    const a = clampByte(aHex);
    const b = clampByte(bHex);

    if (a === null || b === null) {
      setBackendError(
        "Invalid hexadecimal input. Enter values from 00H to FFH.",
      );

      setBackendMessage("");
      setProbeLog("INVALID INPUT · ENTER A VALID 8-BIT HEX VALUE");

      return;
    }

    if (!Object.prototype.hasOwnProperty.call(OPCODES, op)) {
      setBackendError("Unsupported ALU operation.");
      return;
    }

    try {
      setLoading(true);
      setBackendError("");
      setBackendMessage("");
      setLastResult(null);

      setProbeLog(`INITIALIZING PYTHON 8085 ENGINE · ${op}`);

      // 1. Create or reuse the existing backend session.
      await createSession();

      // 2. Preserve other registers and update operands.
      const currentRegisters = cpuState?.registers || {};

      const nextRegisters = {
        A: a,
        B: b,
        C: Number(currentRegisters.C ?? 0),
        D: Number(currentRegisters.D ?? 0),
        E: Number(currentRegisters.E ?? 0),
        H: Number(currentRegisters.H ?? 0),
        L: Number(currentRegisters.L ?? 0),
      };

      const currentPC = Number(cpuState?.PC ?? 0x2000);
      const currentSP = Number(cpuState?.SP ?? 0xfffe);

      // 3. Synchronize registers with Python backend.
      await updateRegisters(nextRegisters, currentPC, currentSP);

      // 4. Load actual 8085 instruction followed by HLT.
      //    2000H = ALU instruction
      //    2001H = HLT

      await loadProgram([OPCODES[op], 0x76], "2000H");

      setProbeLog(`EXECUTING ${op} B · FETCH / DECODE / EXECUTE`);

      // 5. Execute the real instruction.
      const response = await executeStep();

      // 6. Update the entire shared CPU state.
      const backendCPU = applyBackendCPUState(response);

      const result = backendCPU.registers?.A;

      if (result === undefined || result === null) {
        throw new Error("Backend response is missing accumulator A.");
      }

      const resultHex = toHex(result);

      setLastResult(resultHex);

      setBackendMessage(
        `BACKEND SUCCESS · FLAGS UPDATED · ${op} B EXECUTED`,
      );

      const updatedFlags = normalizeFlags(backendCPU.flags);

      setProbeLog(
        `${op} ${toHex(a)}H, ${toHex(b)}H → A=${resultHex}H · ` +
          `S=${updatedFlags.S} Z=${updatedFlags.Z} ` +
          `AC=${updatedFlags.AC} P=${updatedFlags.P} CY=${updatedFlags.CY}`,
      );
    } catch (err) {
      setBackendError(
        err.message || "Unable to execute instruction on backend.",
      );

      setBackendMessage("");
      setProbeLog("BACKEND EXECUTION FAILED");
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------------
     MANUAL FLAG PROBE
     LOCAL VISUAL TEST ONLY - NOT A BACKEND CPU INSTRUCTION
  ------------------------------------------------------------------------ */

  const toggleFlag = (key) => {
    if (loading) return;

    const nextVal = flags[key] ? 0 : 1;

    setCpuState((prev) => ({
      ...prev,

      flags: {
        ...normalizeFlags(prev?.flags),
        [key]: nextVal,
      },
    }));

    setBackendMessage("LOCAL VISUAL PROBE · NOT A CPU INSTRUCTION");
    setBackendError("");

    setProbeLog(
      `MANUAL SIGNAL [${key}] DRIVEN ${
        nextVal === 1 ? "HIGH (+5V)" : "LOW (0V)"
      }`,
    );
  };

  /* ------------------------------------------------------------------------
     RESET LOCAL FLAG PROBE
  ------------------------------------------------------------------------ */

  const resetFlags = () => {
    if (loading) return;

    setCpuState((prev) => ({
      ...prev,
      flags: { ...EMPTY_FLAGS },
    }));

    setLastResult(null);
    setBackendError("");
    setBackendMessage("LOCAL FLAG PROBE RESET · BACKEND CPU NOT RESET");

    setProbeLog("ALL FLAG LINES PULLED LOW · LOCAL PROBE RESET");
  };

  /* ------------------------------------------------------------------------
     PSW REGISTER BITMAP
  ------------------------------------------------------------------------ */

  const pswBits = [
    { bit: "D7", label: "S", value: flags.S, active: true, weight: 128 },
    { bit: "D6", label: "Z", value: flags.Z, active: true, weight: 64 },
    { bit: "D5", label: "×", value: 0, active: false, weight: 32 },
    { bit: "D4", label: "AC", value: flags.AC, active: true, weight: 16 },
    { bit: "D3", label: "×", value: 0, active: false, weight: 8 },
    { bit: "D2", label: "P", value: flags.P, active: true, weight: 4 },
    { bit: "D1", label: "×", value: 0, active: false, weight: 2 },
    { bit: "D0", label: "CY", value: flags.CY, active: true, weight: 1 },
  ];

  const pswByte = pswBits.reduce(
    (acc, item) =>
      item.active && item.value === 1
        ? acc | item.weight
        : acc,
    0,
  );

  const pswHex = toHex(pswByte);
  const pswBin = pswByte.toString(2).padStart(8, "0");

  /* ==========================================================================
     RENDER
  ========================================================================== */

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: SMOOTH_EASE }}
      className="mx-auto max-w-[1550px] space-y-8 p-5 md:p-8"
    >
      {/* TOP HEADER + LIVE SCOPE */}

      <section className="grid grid-cols-1 gap-6 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#0B1B2E] via-[#0B111E] to-[#140E26] p-6 md:p-8 xl:grid-cols-12">
        <div className="flex flex-col justify-between space-y-5 xl:col-span-7">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[2px] text-cyan-300">
              <Activity size={13} />
              8085 STATUS SIGNAL RACK
            </div>

            <h1 className="mt-4 text-3xl font-black tracking-tight text-white md:text-5xl">
              Flag Signal{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-purple-400 bg-clip-text text-transparent">
                Oscilloscope
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
              Monitor the five 8085 status flags during arithmetic and logical
              operations. Execute real instructions through the Python CPU
              backend or use manual probe controls for visual testing.
            </p>
          </div>

          {/* QUICK PRESETS */}

          <div className="space-y-2">
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-slate-400">
              <Sparkles size={12} className="text-emerald-400" />
              QUICK FLAG PRESETS
            </span>

            <div className="flex flex-wrap gap-2">
              {FLAG_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setOp1Hex(preset.op1);
                    setOp2Hex(preset.op2);
                    setOperation(preset.op);
                    applyALU(preset.op1, preset.op2, preset.op);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#070C16] px-3 py-2 font-mono text-[11px] font-bold text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Play size={11} className="text-emerald-400" />
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* STATUS BAR */}

          <div className="space-y-2 rounded-2xl border border-slate-800 bg-[#060911] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-cyan-300">
                <Terminal size={14} />
                <span>{probeLog}</span>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={resetFlags}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-40"
              >
                <RotateCcw size={13} />
                CLEAR ALL
              </button>
            </div>

            <div
              className={`font-mono text-[10px] ${
                backendError
                  ? "text-rose-300"
                  : loading
                    ? "text-cyan-300"
                    : "text-emerald-300"
              }`}
            >
              {loading
                ? "PYTHON 8085 ENGINE · EXECUTING INSTRUCTION..."
                : backendError
                  ? `ERROR: ${backendError}`
                  : backendMessage || "BACKEND READY · WAITING FOR INSTRUCTION"}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center xl:col-span-5">
          <LogicWaveformScope
            flags={flags}
            pswHex={pswHex}
            pswBin={pswBin}
          />
        </div>
      </section>

      {/* FIVE FLAG SIGNAL CARDS */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {FLAG_META.map((flag) => {
          const isHigh = flags[flag.key] === 1;
          const style = ACCENT[flag.accent];

          return (
            <Tilt3DCard
              key={flag.key}
              as="button"
              accent={flag.accent}
              maxTilt={8}
              disabled={loading}
              onClick={() => toggleFlag(flag.key)}
              className={`group rounded-3xl border text-left transition-all disabled:cursor-not-allowed ${
                isHigh
                  ? `${style.border} bg-gradient-to-b from-[#112338] via-[#0B1424] to-[#070B14]`
                  : "border-slate-800/90 bg-gradient-to-b from-[#101726] to-[#070B14]"
              }`}
              innerClassName="flex h-full flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-center justify-between font-mono">
                  <span className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                    {flag.bit} · +{flag.weight}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                      isHigh
                        ? "bg-emerald-400/20 text-emerald-300"
                        : "bg-slate-900 text-slate-500"
                    }`}
                  >
                    {isHigh ? "1 · HIGH" : "0 · LOW"}
                  </span>
                </div>

                <div className="my-5 flex items-center gap-4">
                  <div className="relative flex h-24 w-4 flex-col justify-between rounded-full border border-slate-800 bg-slate-950 p-1">
                    <motion.div
                      animate={{
                        height: isHigh ? "100%" : "16%",
                      }}
                      transition={{
                        duration: 0.35,
                        ease: SMOOTH_EASE,
                      }}
                      className={`w-full rounded-full ${
                        isHigh ? style.glow : "bg-slate-700"
                      }`}
                    />
                  </div>

                  <div>
                    <div
                      className={`font-mono text-3xl font-black ${style.text}`}
                    >
                      {flag.key}
                    </div>

                    <div className="text-sm font-extrabold text-white">
                      {flag.name}
                    </div>
                  </div>
                </div>
              </div>

              <p className="border-t border-slate-800/80 pt-3 text-xs leading-5 text-slate-400">
                {flag.rule}
              </p>
            </Tilt3DCard>
          );
        })}
      </section>

      {/* PSW REGISTER BITMAP */}

      <section className="rounded-3xl border border-slate-800 bg-[#090F1C] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-bold tracking-widest text-slate-400">
          <span>FULL 8-BIT PSW BITMAP (CLICK ACTIVE BITS TO TOGGLE)</span>
          <span className="text-slate-500">× = UNUSED</span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {pswBits.map((item) => {
            const on = item.active && item.value === 1;

            return (
              <button
                key={item.bit}
                type="button"
                disabled={!item.active || loading}
                onClick={() => item.active && toggleFlag(item.label)}
                className={`rounded-xl border px-3 py-2.5 text-center font-mono transition ${
                  !item.active
                    ? "cursor-not-allowed border-slate-900 bg-slate-950/60 text-slate-700"
                    : on
                      ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                      : "border-slate-800 bg-[#0E1627] text-slate-300 hover:border-cyan-400/40"
                }`}
              >
                <div className="text-[9px] text-slate-500">
                  {item.bit}
                </div>

                <div className="text-sm font-black">
                  {item.label}
                </div>

                <div className="mt-0.5 text-xs font-bold">
                  {item.value}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* CUSTOM ALU INSTRUCTION TESTER */}

      <section className="rounded-3xl border border-purple-400/20 bg-gradient-to-br from-[#12182E] to-[#080C17] p-6">
        <div className="mb-5">
          <div className="font-mono text-[10px] font-bold tracking-[2px] text-purple-300">
            PYTHON BACKEND · 8085 INSTRUCTION ENGINE
          </div>

          <h2 className="mt-1 text-xl font-black text-white">
            ALU Instruction Tester
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Executes an actual 8085 register instruction using the backend
            instruction decoder and CPU engine.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <label className="block font-mono text-xs text-slate-400">
            OPERAND A (HEX)

            <input
              type="text"
              maxLength={2}
              value={op1Hex}
              disabled={loading}
              onChange={(e) =>
                setOp1Hex(
                  e.target.value.toUpperCase().replace(/[^0-9A-F]/g, ""),
                )
              }
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#050911] px-4 py-3 font-mono text-sm font-bold uppercase text-cyan-300 outline-none focus:border-cyan-400 disabled:opacity-50"
            />
          </label>

          <label className="block font-mono text-xs text-slate-400">
            INSTRUCTION

            <select
              value={operation}
              disabled={loading}
              onChange={(e) => setOperation(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#050911] px-4 py-3 font-mono text-sm font-bold text-white outline-none focus:border-purple-400 disabled:opacity-50"
            >
              <option value="ADD">ADD (A + B)</option>
              <option value="SUB">SUB (A - B)</option>
              <option value="ANA">ANA (A &amp; B)</option>
              <option value="ORA">ORA (A | B)</option>
              <option value="XRA">XRA (A ^ B)</option>
            </select>
          </label>

          <label className="block font-mono text-xs text-slate-400">
            OPERAND B (HEX)

            <input
              type="text"
              maxLength={2}
              value={op2Hex}
              disabled={loading}
              onChange={(e) =>
                setOp2Hex(
                  e.target.value.toUpperCase().replace(/[^0-9A-F]/g, ""),
                )
              }
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#050911] px-4 py-3 font-mono text-sm font-bold uppercase text-purple-300 outline-none focus:border-purple-400 disabled:opacity-50"
            />
          </label>

          <div className="flex items-end">
            <motion.button
              type="button"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              onClick={() => applyALU(op1Hex, op2Hex, operation)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-mono text-xs font-black tracking-wider text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  EXECUTING...
                </>
              ) : (
                <>
                  <Zap size={15} />
                  EXECUTE ALU
                </>
              )}
            </motion.button>
          </div>
        </div>

        {lastResult !== null && (
          <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-4">
            <p className="font-mono text-xs text-emerald-300">
              BACKEND EXECUTION RESULT
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-5 font-mono text-sm">
              <span className="text-white">
                ACCUMULATOR A ={" "}
                <strong className="text-emerald-300">
                  {lastResult}H
                </strong>
              </span>

              <span className="text-white">
                PSW ={" "}
                <strong className="text-cyan-300">
                  {pswHex}H
                </strong>
              </span>

              <span className="text-slate-400">
                {pswBin}
              </span>
            </div>
          </div>
        )}

        <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 font-mono text-[10px] leading-relaxed text-amber-200/80">
          NOTE: The tester loads a temporary two-byte program at 2000H
          (selected instruction followed by HLT). The backend program loader
          clears existing memory before loading this test program. Manual
          flag toggles are local visual overrides and do not execute CPU
          instructions.
        </div>
      </section>
    </motion.div>
  );
}

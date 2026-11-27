
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu,
  RotateCcw,
  Plus,
  Minus,
  Sparkles,
  ArrowRightLeft,
  RefreshCw,
  Sliders,
  Terminal,
  Eye,
} from "lucide-react";

import Tilt3DCard from "../Component/dashboard/Tilt3DCard";
import {
  createSession,
  updateRegisters,
} from "../services/cpuApi";

const REGISTERS_META = [
  { key: "A", name: "Accumulator", role: "Primary ALU Register", color: "cyan", pair: "PSW" },
  { key: "B", name: "Register B", role: "BC Pair · High Byte", color: "purple", pair: "BC" },
  { key: "C", name: "Register C", role: "BC Pair · Low Byte", color: "purple", pair: "BC" },
  { key: "D", name: "Register D", role: "DE Pair · High Byte", color: "emerald", pair: "DE" },
  { key: "E", name: "Register E", role: "DE Pair · Low Byte", color: "emerald", pair: "DE" },
  { key: "H", name: "Register H", role: "HL Pair · High Byte", color: "orange", pair: "HL" },
  { key: "L", name: "Register L", role: "HL Pair · Low Byte", color: "orange", pair: "HL" },
];

const toHex = (value, length = 2) =>
  ((Number(value) || 0) >>> 0)
    .toString(16)
    .toUpperCase()
    .slice(-length)
    .padStart(length, "0");

const toBin = (value) =>
  ((Number(value) || 0) & 0xff).toString(2).padStart(8, "0");

const toSigned8 = (value) =>
  value > 127 ? value - 256 : value;

const countSetBits = (value) =>
  toBin(value).split("").filter((bit) => bit === "1").length;

const colors = {
  cyan: {
    border: "border-cyan-400/30",
    text: "text-cyan-300",
    bg: "bg-cyan-400/10",
    led: "bg-cyan-400 shadow-[0_0_10px_#22d3ee]",
    glow: "shadow-[0_0_30px_rgba(34,211,238,0.14)]",
    active: "border-cyan-400/70 bg-cyan-500/20 text-cyan-200",
  },
  purple: {
    border: "border-purple-400/30",
    text: "text-purple-300",
    bg: "bg-purple-400/10",
    led: "bg-purple-400 shadow-[0_0_10px_#c084fc]",
    glow: "shadow-[0_0_30px_rgba(192,132,252,0.14)]",
    active: "border-purple-400/70 bg-purple-500/20 text-purple-200",
  },
  emerald: {
    border: "border-emerald-400/30",
    text: "text-emerald-300",
    bg: "bg-emerald-400/10",
    led: "bg-emerald-400 shadow-[0_0_10px_#34d399]",
    glow: "shadow-[0_0_30px_rgba(52,211,153,0.14)]",
    active: "border-emerald-400/70 bg-emerald-500/20 text-emerald-200",
  },
  orange: {
    border: "border-orange-400/30",
    text: "text-orange-300",
    bg: "bg-orange-400/10",
    led: "bg-orange-400 shadow-[0_0_10px_#fb923c]",
    glow: "shadow-[0_0_30px_rgba(251,146,60,0.14)]",
    active: "border-orange-400/70 bg-orange-500/20 text-orange-200",
  },
};

/* ============================================================================
   1. SILICON DIE & INTERNAL BUS SCHEMATIC
============================================================================ */

function SiliconDieSchematic({
  registers,
  selectedRegister,
  onSelectRegister,
}) {
  const busBits = toBin(registers[selectedRegister]).split("");

  return (
    <div className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#070D19] p-6 shadow-2xl">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(#22d3ee 1px, transparent 1px), linear-gradient(to right, rgba(34,211,238,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.15) 1px, transparent 1px)",
          backgroundSize: "24px 24px, 48px 48px, 48px 48px",
        }}
      />

      <div className="relative z-10 flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span className="font-mono text-[10px] font-bold tracking-[2px] text-emerald-400">
            8-BIT INTERNAL DATA BUS · ACTIVE
          </span>
        </div>

        <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
          DIE REV 8085A
        </span>
      </div>

      <div className="relative z-10 my-5 rounded-2xl border border-slate-800 bg-[#0B1324]/90 p-4">
        <div className="mb-2 flex items-center justify-between text-[9px] font-bold tracking-widest text-slate-400">
          <span>BUS SOURCE: REG [{selectedRegister}]</span>
          <span className="font-mono text-cyan-300">
            {toHex(registers[selectedRegister])}H
          </span>
        </div>

        <div className="grid grid-cols-8 gap-2">
          {busBits.map((bit, idx) => {
            const isHigh = bit === "1";

            return (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <span className="font-mono text-[9px] text-slate-500">
                  D{7 - idx}
                </span>

                <div className="relative h-10 w-2 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    initial={false}
                    animate={{
                      height: isHigh ? "100%" : "18%",
                      backgroundColor: isHigh ? "#22d3ee" : "#334155",
                    }}
                    className="absolute bottom-0 w-full rounded-full shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                  />
                </div>

                <span
                  className={`font-mono text-[10px] font-black ${
                    isHigh ? "text-cyan-300" : "text-slate-600"
                  }`}
                >
                  {bit}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-4 gap-2 sm:grid-cols-7">
        {REGISTERS_META.map((reg) => {
          const isSelected = selectedRegister === reg.key;
          const style = colors[reg.color];

          return (
            <button
              key={reg.key}
              type="button"
              onClick={() => onSelectRegister(reg.key)}
              className={`group flex flex-col items-center rounded-xl border p-2.5 transition-all ${
                isSelected
                  ? `${style.border} ${style.bg} scale-105 shadow-lg`
                  : "border-slate-800/90 bg-slate-900/60 hover:border-slate-700"
              }`}
            >
              <span
                className={`mb-1 h-1.5 w-1.5 rounded-full ${
                  registers[reg.key] > 0 ? style.led : "bg-slate-700"
                }`}
              />

              <span className={`font-mono text-xs font-black ${style.text}`}>
                {reg.key}
              </span>

              <span className="mt-0.5 font-mono text-[10px] text-slate-300">
                {toHex(registers[reg.key])}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   2. TACTILE DIP-SWITCH REGISTER CARD
============================================================================ */

function DipSwitchRegisterCard({
  reg,
  value,
  onToggleBit,
  onIncrement,
  onDecrement,
  onComplement,
  onRotateLeft,
  onSetHex,
  selected,
  onSelect,
  loading,
}) {
  const [editingHex, setEditingHex] = useState(false);
  const [hexDraft, setHexDraft] = useState(toHex(value));

  const binary = toBin(value);
  const style = colors[reg.color];

  const commitHex = () => {
    setEditingHex(false);

    const parsed = parseInt(hexDraft.trim(), 16);

    if (
      hexDraft.trim() !== "" &&
      !Number.isNaN(parsed) &&
      parsed >= 0 &&
      parsed <= 255
    ) {
      onSetHex(parsed);
    } else {
      setHexDraft(toHex(value));
    }
  };

  const accumulatorOnlyDisabled = reg.key !== "A" || loading;

  return (
    <Tilt3DCard
      accent={reg.color}
      maxTilt={5}
      className={`rounded-3xl border bg-gradient-to-b from-[#131D31] to-[#090E1A] transition-all ${
        selected
          ? `${style.border} ${style.glow} ring-1 ring-white/10`
          : "border-slate-800/90"
      }`}
      innerClassName="p-5"
    >
      <div
        className="flex items-center justify-between gap-2"
        style={{ transform: "translateZ(14px)" }}
      >
        <button
          type="button"
          onClick={onSelect}
          className="flex items-center gap-3 text-left"
        >
          <div
            className={`relative flex h-11 w-11 items-center justify-center rounded-2xl border ${style.border} ${style.bg} font-mono text-xl font-black ${style.text}`}
          >
            {reg.key}

            <span
              className={`absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#090E1A] ${
                value > 0 ? style.led : "bg-slate-700"
              }`}
            />
          </div>

          <div>
            <span className="text-sm font-black tracking-tight text-white">
              {reg.name}
            </span>

            <span className="block font-mono text-[10px] text-slate-400">
              {reg.role}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={loading}
            onClick={onDecrement}
            title="DCR (Decrement)"
            className="rounded-lg border border-slate-800 bg-slate-900/90 p-1.5 text-slate-400 transition hover:border-slate-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus size={12} />
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onIncrement}
            title="INR (Increment)"
            className="rounded-lg border border-slate-800 bg-slate-900/90 p-1.5 text-slate-400 transition hover:border-cyan-400/50 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={12} />
          </button>

          <button
            type="button"
            disabled={accumulatorOnlyDisabled}
            onClick={onComplement}
            title={
              reg.key === "A"
                ? "CMA (1's Complement)"
                : "CMA is only supported on Accumulator A"
            }
            className="rounded-lg border border-slate-800 bg-slate-900/90 px-2 py-1 font-mono text-[10px] font-bold text-slate-400 transition hover:border-purple-400/50 hover:text-purple-300 disabled:cursor-not-allowed disabled:opacity-30"
          >
            ~NOT
          </button>

          <button
            type="button"
            disabled={accumulatorOnlyDisabled}
            onClick={onRotateLeft}
            title={
              reg.key === "A"
                ? "RLC (Rotate Left)"
                : "RLC is only supported on Accumulator A"
            }
            className="rounded-lg border border-slate-800 bg-slate-900/90 p-1.5 text-slate-400 transition hover:border-emerald-400/50 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <RefreshCw size={12} />
          </button>
        </div>
      </div>

      <div
        className="mt-4 grid grid-cols-3 divide-x divide-slate-800 rounded-2xl border border-slate-800/90 bg-[#060A12] py-2.5"
        style={{ transform: "translateZ(16px)" }}
      >
        <div className="px-3">
          <span className="block text-[8px] font-bold tracking-widest text-slate-500">
            HEX (EDIT)
          </span>

          {editingHex ? (
            <input
              type="text"
              maxLength={2}
              autoFocus
              value={hexDraft}
              onChange={(e) =>
                setHexDraft(e.target.value.toUpperCase().replace(/[^0-9A-F]/g, ""))
              }
              onBlur={commitHex}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitHex();
                if (e.key === "Escape") {
                  setHexDraft(toHex(value));
                  setEditingHex(false);
                }
              }}
              className="mt-0.5 w-12 rounded bg-slate-800 px-1 font-mono text-lg font-black text-white outline-none ring-1 ring-cyan-400"
            />
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setHexDraft(toHex(value));
                setEditingHex(true);
              }}
              title="Click to type Hex value"
              className={`mt-0.5 font-mono text-xl font-black ${style.text} underline decoration-dotted underline-offset-4 disabled:opacity-40`}
            >
              {toHex(value)}H
            </button>
          )}
        </div>

        <div className="px-3 text-center">
          <span className="block text-[8px] font-bold tracking-widest text-slate-500">
            UNSIGNED
          </span>

          <span className="mt-0.5 block font-mono text-xl font-black text-white">
            {value}
          </span>
        </div>

        <div className="px-3 text-right">
          <span className="block text-[8px] font-bold tracking-widest text-slate-500">
            SIGNED 2&apos;S
          </span>

          <span className="mt-0.5 block font-mono text-xl font-black text-slate-300">
            {toSigned8(value)}
          </span>
        </div>
      </div>

      <div
        className="mt-4 rounded-2xl border border-slate-800/80 bg-[#080D17] p-3"
        style={{ transform: "translateZ(20px)" }}
      >
        <div className="mb-2 flex items-center justify-between text-[9px] font-bold tracking-widest text-slate-500">
          <span>DIP-8 BIT SWITCHES</span>

          <span className="font-mono text-slate-400">
            {binary.slice(0, 4)} {binary.slice(4)}
          </span>
        </div>

        <div className="grid grid-cols-8 gap-1.5">
          {binary.split("").map((bit, index) => {
            const position = 7 - index;
            const isOn = bit === "1";

            return (
              <button
                key={position}
                type="button"
                disabled={loading}
                onClick={() => onToggleBit(position)}
                aria-label={`Toggle bit D${position}`}
                aria-pressed={isOn}
                className={`group flex flex-col items-center rounded-xl border p-1.5 transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                  isOn
                    ? `${style.active} shadow-inner`
                    : "border-slate-800 bg-slate-950 text-slate-500 hover:border-slate-700"
                }`}
              >
                <span
                  className={`mb-1.5 h-1.5 w-3 rounded-full transition-all ${
                    isOn ? style.led : "bg-slate-800"
                  }`}
                />

                <div className="relative flex h-7 w-4 flex-col justify-between rounded bg-slate-950/90 p-0.5 ring-1 ring-slate-800">
                  <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 32 }}
                    className={`h-3 w-full rounded-sm ${
                      isOn
                        ? "translate-y-0 bg-white shadow"
                        : "translate-y-3 bg-slate-600"
                    }`}
                  />
                </div>

                <span className="mt-1.5 font-mono text-[8px] font-bold opacity-80">
                  D{position}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Tilt3DCard>
  );
}

/* ============================================================================
   3. MAIN REGISTER CONTROL CENTRE
============================================================================ */

export default function RegisterVisualizer({ cpuState, setCpuState }) {
  const [selectedRegister, setSelectedRegister] = useState("A");
  const [lastOpLog, setLastOpLog] = useState("SYSTEM READY · IDLE");

  const [loading, setLoading] = useState(false);
  const [backendMessage, setBackendMessage] = useState("");
  const [backendError, setBackendError] = useState("");

  const registers = {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    E: 0,
    H: 0,
    L: 0,
    ...(cpuState?.registers || {}),
  };

  // PC and SP are top-level properties in the backend CPU state.
  const PC = cpuState?.PC ?? 0x2000;
  const SP = cpuState?.SP ?? 0xfffe;

  /* ------------------------------------------------------------------------
     BACKEND SYNCHRONIZATION
  ------------------------------------------------------------------------ */

  const syncRegisters = async (
    nextRegisters,
    nextPC = PC,
    nextSP = SP
  ) => {
    if (loading) return null;

    try {
      setLoading(true);
      setBackendError("");
      setBackendMessage("");

      await createSession();

      const response = await updateRegisters(
        {
          A: nextRegisters.A & 0xff,
          B: nextRegisters.B & 0xff,
          C: nextRegisters.C & 0xff,
          D: nextRegisters.D & 0xff,
          E: nextRegisters.E & 0xff,
          H: nextRegisters.H & 0xff,
          L: nextRegisters.L & 0xff,
        },
        nextPC,
        nextSP
      );

      const backendCPU = response?.cpu_state;

      if (backendCPU) {
        setCpuState((prev) => ({
          ...prev,
          ...backendCPU,
          registers: {
            ...(prev?.registers || {}),
            ...(backendCPU.registers || {}),
          },
          PC: backendCPU.PC ?? nextPC,
          SP: backendCPU.SP ?? nextSP,
          flags: backendCPU.flags ?? prev?.flags ?? {},
        }));
      } else {
        // Fallback if the API response does not include cpu_state.
        setCpuState((prev) => ({
          ...prev,
          registers: {
            ...(prev?.registers || {}),
            ...nextRegisters,
          },
          PC: nextPC,
          SP: nextSP,
        }));
      }

      setBackendMessage("REGISTER STATE SYNCHRONIZED WITH 8085 CPU.");

      return response;
    } catch (err) {
      setBackendError(
        err.message || "Unable to synchronize CPU registers."
      );

      throw err;
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------------
     UPDATE SINGLE REGISTER
  ------------------------------------------------------------------------ */

  const updateReg = async (key, newValue, logMsg) => {
    if (loading) return;

    const clamped = Number(newValue) & 0xff;

    const nextRegisters = {
      ...registers,
      [key]: clamped,
    };

    try {
      await syncRegisters(nextRegisters);

      setSelectedRegister(key);

      if (logMsg) {
        setLastOpLog(logMsg);
      }
    } catch {
      setLastOpLog("REGISTER UPDATE FAILED");
    }
  };

  /* ------------------------------------------------------------------------
     TOGGLE REGISTER BIT
  ------------------------------------------------------------------------ */

  const toggleBit = async (key, bit) => {
    const next = registers[key] ^ (1 << bit);

    await updateReg(
      key,
      next,
      `BIT D${bit} UPDATED · REG ${key} → ${toHex(next)}H`
    );
  };

  /* ------------------------------------------------------------------------
     INR
  ------------------------------------------------------------------------ */

  const incrementRegister = (key) => {
    const next = (registers[key] + 1) & 0xff;

    updateReg(
      key,
      next,
      `INR ${key} → ${toHex(next)}H`
    );
  };

  /* ------------------------------------------------------------------------
     DCR
  ------------------------------------------------------------------------ */

  const decrementRegister = (key) => {
    const next = (registers[key] - 1) & 0xff;

    updateReg(
      key,
      next,
      `DCR ${key} → ${toHex(next)}H`
    );
  };

  /* ------------------------------------------------------------------------
     CMA - ACCUMULATOR ONLY
  ------------------------------------------------------------------------ */

  const complementAccumulator = () => {
    const next = (~registers.A) & 0xff;

    updateReg(
      "A",
      next,
      `CMA A → ${toHex(next)}H`
    );
  };

  /* ------------------------------------------------------------------------
     RLC - ACCUMULATOR ONLY
  ------------------------------------------------------------------------ */

  const rotateAccumulatorLeft = () => {
    const value = registers.A;
    const next = ((value << 1) | (value >> 7)) & 0xff;

    updateReg(
      "A",
      next,
      `RLC A → ${toHex(next)}H`
    );
  };

  /* ------------------------------------------------------------------------
     XCHG: EXCHANGE DE AND HL
  ------------------------------------------------------------------------ */

  const swapDEHL = async () => {
    if (loading) return;

    const nextRegisters = {
      ...registers,
      D: registers.H,
      E: registers.L,
      H: registers.D,
      L: registers.E,
    };

    try {
      await syncRegisters(nextRegisters);
      setLastOpLog("XCHG · DE ↔ HL EXCHANGE COMPLETE");
    } catch {
      setLastOpLog("XCHG FAILED");
    }
  };

  /* ------------------------------------------------------------------------
     RESET REGISTERS
  ------------------------------------------------------------------------ */

  const resetAll = async () => {
    if (loading) return;

    const nextRegisters = {
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      E: 0,
      H: 0,
      L: 0,
    };

    try {
      await syncRegisters(nextRegisters, 0x2000, 0xfffe);

      setSelectedRegister("A");
      setLastOpLog("REGISTER FILE RESET · ALL VALUES = 00H");
    } catch {
      setLastOpLog("RESET FAILED");
    }
  };

  /* ------------------------------------------------------------------------
     LOAD TEST VECTOR
  ------------------------------------------------------------------------ */

  const loadSample = async () => {
    if (loading) return;

    const nextRegisters = {
      A: 0x3f,
      B: 0x2a,
      C: 0x15,
      D: 0x40,
      E: 0x0c,
      H: 0x20,
      L: 0x50,
    };

    try {
      await syncRegisters(nextRegisters, 0x2005, 0xfffc);

      setSelectedRegister("A");

      setLastOpLog(
        "TEST VECTOR LOADED · A=3FH B=2AH C=15H"
      );
    } catch {
      setLastOpLog("TEST VECTOR LOAD FAILED");
    }
  };

  const selectedVal = registers[selectedRegister];
  const parityEven = countSetBits(selectedVal) % 2 === 0;

  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-[1600px] space-y-8 p-5 md:p-8"
    >
      {/* HERO SECTION */}

      <section className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#0D1E33] via-[#0D1322] to-[#150F28] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px]" />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[2px] text-cyan-300">
              <Cpu size={13} />
              INTEL 8085A · SILICON REGISTER LAB
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white md:text-5xl">
              Microprocessor{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-purple-400 bg-clip-text text-transparent">
                Register Workbench
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-300">
              Toggle hardware DIP switches, edit hexadecimal values, or
              explore register operations such as INR, DCR, CMA, RLC and XCHG.
              Register changes are synchronized with the Python 8085 backend.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#070B14] px-4 py-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-cyan-300">
                <Terminal size={14} />
                <span>{lastOpLog}</span>
              </div>

              <span className="text-[10px] text-slate-500">
                CLK: 3.07 MHz
              </span>
            </div>

            {/* BACKEND STATUS */}

            <div
              className={`rounded-xl border px-3 py-2 font-mono text-[10px] ${
                backendError
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  : loading
                    ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                    : "border-emerald-500/20 bg-emerald-500/5 text-emerald-300"
              }`}
            >
              {loading
                ? "SYNCING REGISTER FILE WITH 8085 BACKEND..."
                : backendError
                  ? `BACKEND ERROR: ${backendError}`
                  : backendMessage || "BACKEND READY · REGISTER SYNC AVAILABLE"}
            </div>

            {/* ACTION BUTTONS */}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={swapDEHL}
                className="inline-flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-500/15 px-4 py-2.5 font-mono text-xs font-bold text-purple-200 transition hover:bg-purple-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowRightLeft size={14} />
                XCHG (DE ↔ HL)
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={loadSample}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-4 py-2.5 font-mono text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles size={14} />
                LOAD TEST VECTOR
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={resetAll}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-2.5 font-mono text-xs font-bold text-rose-300 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw size={14} />
                RESET ALL
              </button>
            </div>
          </div>

          <div className="xl:col-span-6">
            <SiliconDieSchematic
              registers={registers}
              selectedRegister={selectedRegister}
              onSelectRegister={setSelectedRegister}
            />
          </div>
        </div>
      </section>

      {/* 16-BIT REGISTER PAIRS & POINTERS */}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {[
          {
            label: "BC PAIR",
            sub: "General 16-Bit",
            hi: registers.B,
            lo: registers.C,
            color: "purple",
          },
          {
            label: "DE PAIR",
            sub: "Data / XCHG",
            hi: registers.D,
            lo: registers.E,
            color: "emerald",
          },
          {
            label: "HL PAIR",
            sub: "Memory Pointer (M)",
            hi: registers.H,
            lo: registers.L,
            color: "orange",
          },
        ].map((pair) => {
          const style = colors[pair.color];
          const combined = (pair.hi << 8) | pair.lo;

          return (
            <div
              key={pair.label}
              className={`rounded-2xl border ${style.border} bg-[#0D1424] p-4 ${style.glow}`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-mono text-xs font-black ${style.text}`}>
                  {pair.label}
                </span>

                <span className="text-[10px] text-slate-500">
                  {pair.sub}
                </span>
              </div>

              <p className={`mt-2 font-mono text-2xl font-black ${style.text}`}>
                {toHex(pair.hi)}
                {toHex(pair.lo)}H
              </p>

              <p className="mt-1 font-mono text-[10px] text-slate-400">
                DEC: {combined.toLocaleString()}
              </p>
            </div>
          );
        })}

        {[
          { label: "PROGRAM COUNTER", tag: "PC", val: PC },
          { label: "STACK POINTER", tag: "SP", val: SP },
        ].map((ptr) => (
          <div
            key={ptr.tag}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0D1424] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold tracking-wider text-slate-400">
                {ptr.label}
              </span>

              <span className="rounded bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                {ptr.tag}
              </span>
            </div>

            <p className="mt-2 font-mono text-2xl font-black text-white">
              {toHex(ptr.val, 4)}H
            </p>

            <p className="mt-1 font-mono text-[10px] text-slate-500">
              16-BIT ADDRESS BUS
            </p>
          </div>
        ))}
      </section>

      {/* 8-BIT DIP-SWITCH REGISTER BANK */}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[2px] text-cyan-400">
              <Sliders size={13} />
              HARDWARE BIT MANIPULATION
            </p>

            <h2 className="mt-1 text-2xl font-black text-white">
              8-Bit Register File
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {REGISTERS_META.map((reg) => {
              const style = colors[reg.color];

              return (
                <button
                  key={reg.key}
                  type="button"
                  disabled={loading}
                  onClick={() => setSelectedRegister(reg.key)}
                  className={`rounded-xl border px-3.5 py-1.5 font-mono text-xs font-black transition disabled:opacity-40 ${
                    selectedRegister === reg.key
                      ? `${style.border} ${style.bg} ${style.text}`
                      : "border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white"
                  }`}
                >
                  {reg.key}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {REGISTERS_META.map((reg) => (
            <DipSwitchRegisterCard
              key={reg.key}
              reg={reg}
              value={registers[reg.key]}
              selected={selectedRegister === reg.key}
              loading={loading}
              onSelect={() => setSelectedRegister(reg.key)}
              onToggleBit={(bit) => toggleBit(reg.key, bit)}
              onIncrement={() => incrementRegister(reg.key)}
              onDecrement={() => decrementRegister(reg.key)}
              onComplement={complementAccumulator}
              onRotateLeft={rotateAccumulatorLeft}
              onSetHex={(val) =>
                updateReg(
                  reg.key,
                  val,
                  `REGISTER ${reg.key} UPDATED → ${toHex(val)}H`
                )
              }
            />
          ))}
        </div>
      </section>

      {/* LIVE ALU FLAG & BIT INSPECTOR */}

      <AnimatePresence mode="wait">
        <motion.section
          key={selectedRegister}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="rounded-3xl border border-cyan-400/20 bg-gradient-to-r from-[#0E1E32] via-[#101827] to-[#13192B] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                <Eye size={20} />
              </div>

              <div>
                <p className="font-mono text-[10px] font-bold tracking-[2px] text-cyan-400">
                  ALU FLAG &amp; BIT TELEMETRY
                </p>

                <h3 className="text-lg font-black text-white">
                  Inspecting Register {selectedRegister}
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 font-mono text-xs">
              <span
                className={`rounded-lg border px-3 py-1.5 font-bold ${
                  (selectedVal & 0x80) !== 0
                    ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                    : "border-slate-800 bg-slate-900 text-slate-500"
                }`}
              >
                S (SIGN): {(selectedVal & 0x80) !== 0 ? "1 (NEG)" : "0 (POS)"}
              </span>

              <span
                className={`rounded-lg border px-3 py-1.5 font-bold ${
                  selectedVal === 0
                    ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                    : "border-slate-800 bg-slate-900 text-slate-500"
                }`}
              >
                Z (ZERO): {selectedVal === 0 ? "1" : "0"}
              </span>

              <span
                className={`rounded-lg border px-3 py-1.5 font-bold ${
                  parityEven
                    ? "border-purple-400/40 bg-purple-400/10 text-purple-300"
                    : "border-slate-800 bg-slate-900 text-slate-500"
                }`}
              >
                P (PARITY): {parityEven ? "1 (EVEN)" : "0 (ODD)"}
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {toBin(selectedVal)
              .split("")
              .map((bit, index) => {
                const bitPos = 7 - index;
                const weight = 1 << bitPos;
                const isSet = bit === "1";

                return (
                  <button
                    key={bitPos}
                    type="button"
                    disabled={loading}
                    onClick={() => toggleBit(selectedRegister, bitPos)}
                    className={`rounded-2xl border p-3 text-center font-mono transition hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-40 ${
                      isSet
                        ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.12)]"
                        : "border-slate-800 bg-slate-950/70 text-slate-500"
                    }`}
                  >
                    <span className="block text-[9px] text-slate-400">
                      D{bitPos} · +{weight}
                    </span>

                    <span className="mt-1 block text-2xl font-black">
                      {bit}
                    </span>
                  </button>
                );
              })}
          </div>
        </motion.section>
      </AnimatePresence>
    </motion.main>
  );
}

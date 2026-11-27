import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Zap,
  Cpu,
  Radio,
  ArrowRight,
  Gauge,
  Activity,
  CircuitBoard,
} from "lucide-react";
import Tilt3DCard from "../dashboard/Tilt3DCard";

import BackendExecutionPanel from "./BackendExecutionPanel";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const PRESETS = [
  {
    name: "ADD B",
    tStates: "4T · 1 Machine Cycle (OF)",
    stages: [
      {
        stepLabel: "01",
        unit: "PC & MEMORY",
        nodeId: "MEM",
        title: "Opcode Fetch (T1–T3)",
        packet: "80H",
        byteVal: 0x80,
        detail:
          "Program Counter (2000H) places the address on the 16-bit Address Bus. Opcode 80H streams out of Memory into the Instruction Register.",
        activeUnit: "PC (2000H) ━━▶ Memory ━━▶ IR (80H)",
        signalTitle: "MEMORY READ STREAM",
        signalLines: ["ADDR BUS: 2000H", "DATA BUS: 80H (Opcode Fetch)"],
        pc: "2001H",
        ir: "80H",
        a: "25H",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 0,
      },
      {
        stepLabel: "02",
        unit: "IR & DECODER",
        nodeId: "DEC",
        title: "Instruction Decode (T4)",
        packet: "ADD B",
        byteVal: 0x80,
        detail:
          "The Instruction Decoder identifies opcode 80H as 'ADD B' and opens internal bus gates for Accumulator (A) and Register B.",
        activeUnit: "IR (80H) ━━▶ Decoder ━━▶ Control Gates",
        signalTitle: "CONTROL UNIT DECODE",
        signalLines: ["OPCODE: 80H -> ADD B", "SRC: B (14H) · DST: A (25H)"],
        pc: "2001H",
        ir: "80H (ADD B)",
        a: "25H",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 1,
      },
      {
        stepLabel: "03",
        unit: "ALU CORE",
        nodeId: "ALU",
        title: "8-Bit ALU Execution",
        packet: "39H",
        byteVal: 0x39,
        detail:
          "Current pulses through the 8-bit binary adder: A (25H) + B (14H) = 39H. Carry and parity lines settle across the ALU output.",
        activeUnit: "ALU (25H + 14H = 39H)",
        signalTitle: "BINARY ADDER MATRIX",
        signalLines: ["25H + 14H = 39H", "00100101 + 00010100 -> 00111001"],
        pc: "2001H",
        ir: "80H (ADD B)",
        a: "39H",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 2,
      },
      {
        stepLabel: "04",
        unit: "ACCUMULATOR & PSW",
        nodeId: "ACC",
        title: "Writeback & Flag Latch",
        packet: "P=1",
        byteVal: 0x39,
        detail:
          "Computed byte 39H latches into Accumulator (A), and the Status Flip-Flops lock P=1 (four 1-bits = even parity).",
        activeUnit: "A ◀━━ 39H · PSW Flags Latched",
        signalTitle: "PSW FLIP-FLOP LATCH",
        signalLines: ["ACC (A) <- 39H", "Even Parity Detected -> P = 1"],
        pc: "2001H",
        ir: "READY NEXT",
        a: "39H",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 3,
      },
    ],
  },
  {
    name: "ANA B",
    tStates: "4T · 1 Machine Cycle (OF)",
    stages: [
      {
        stepLabel: "01",
        unit: "PC & MEMORY",
        nodeId: "MEM",
        title: "Opcode Fetch (T1–T3)",
        packet: "A0H",
        byteVal: 0xa0,
        detail:
          "PC drives 2000H onto the Address Bus. Opcode A0H flows from Memory across the data bus into the Instruction Register.",
        activeUnit: "PC (2000H) ━━▶ Memory ━━▶ IR (A0H)",
        signalTitle: "MEMORY READ STREAM",
        signalLines: ["ADDR BUS: 2000H", "DATA BUS: A0H (Opcode Fetch)"],
        pc: "2001H",
        ir: "A0H",
        a: "3CH",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 0,
      },
      {
        stepLabel: "02",
        unit: "IR & DECODER",
        nodeId: "DEC",
        title: "Decode Logical AND (T4)",
        packet: "ANA B",
        byteVal: 0xa0,
        detail:
          "The Control Unit decodes A0H as bitwise logical AND between Accumulator (3CH) and Register B (0FH).",
        activeUnit: "IR (A0H) ━━▶ Decoder ━━▶ Logic Gates",
        signalTitle: "CONTROL UNIT DECODE",
        signalLines: ["OPCODE: A0H -> ANA B", "A (3CH) AND B (0FH)"],
        pc: "2001H",
        ir: "A0H (ANA B)",
        a: "3CH",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 1,
      },
      {
        stepLabel: "03",
        unit: "ALU CORE",
        nodeId: "ALU",
        title: "Bitwise AND Matrix",
        packet: "0CH",
        byteVal: 0x0c,
        detail:
          "Eight parallel AND gates evaluate 0011 1100 & 0000 1111 = 0000 1100 (0CH) simultaneously.",
        activeUnit: "ALU (3CH & 0FH = 0CH)",
        signalTitle: "PARALLEL BITWISE GATE",
        signalLines: ["3CH & 0FH = 0CH", "00111100 & 00001111 -> 00001100"],
        pc: "2001H",
        ir: "A0H (ANA B)",
        a: "0CH",
        flags: { S: 0, Z: 0, AC: 1, P: 1, CY: 0 },
        activeStepIdx: 2,
      },
      {
        stepLabel: "04",
        unit: "ACCUMULATOR & PSW",
        nodeId: "ACC",
        title: "8085 Flag Rule Applied",
        packet: "AC=1",
        byteVal: 0x0c,
        detail:
          "Result 0CH latches into A. Per Intel 8085 silicon design, ANA forces Auxiliary Carry AC=1 and resets Carry CY=0.",
        activeUnit: "A ◀━━ 0CH · AC=1, CY=0",
        signalTitle: "PSW FLIP-FLOP LATCH",
        signalLines: ["ACC (A) <- 0CH", "Hardware Forces AC = 1, CY = 0"],
        pc: "2001H",
        ir: "READY NEXT",
        a: "0CH",
        flags: { S: 0, Z: 0, AC: 1, P: 1, CY: 0 },
        activeStepIdx: 3,
      },
    ],
  },
  {
    name: "SUB C",
    tStates: "4T · 1 Machine Cycle (OF)",
    stages: [
      {
        stepLabel: "01",
        unit: "PC & MEMORY",
        nodeId: "MEM",
        title: "Opcode Fetch (T1–T3)",
        packet: "91H",
        byteVal: 0x91,
        detail:
          "PC (2000H) reads opcode 91H from Memory into the Instruction Register and increments PC to 2001H.",
        activeUnit: "PC (2000H) ━━▶ Memory ━━▶ IR (91H)",
        signalTitle: "MEMORY READ STREAM",
        signalLines: ["ADDR BUS: 2000H", "DATA BUS: 91H (Opcode Fetch)"],
        pc: "2001H",
        ir: "91H",
        a: "10H",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 0,
      },
      {
        stepLabel: "02",
        unit: "IR & DECODER",
        nodeId: "DEC",
        title: "2's Complement Setup (T4)",
        packet: "~C + 1",
        byteVal: 0xdb,
        detail:
          "The Decoder configures the ALU complementer to invert Register C (25H -> DAH) and inject Carry-In (+1).",
        activeUnit: "Decoder ━━▶ 2's Complementer",
        signalTitle: "COMPLEMENTER PATH",
        signalLines: ["OPCODE: 91H -> SUB C", "C=25H -> ~C + 1 = DBH"],
        pc: "2001H",
        ir: "91H (SUB C)",
        a: "10H",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 1,
      },
      {
        stepLabel: "03",
        unit: "ALU CORE",
        nodeId: "ALU",
        title: "ALU Subtraction",
        packet: "EBH",
        byteVal: 0xeb,
        detail:
          "ALU computes 10H - 25H = EBH. Unsigned underflow raises Borrow (CY=1) and bit D7=1 sets Sign (S=1).",
        activeUnit: "ALU (10H - 25H = EBH)",
        signalTitle: "SUBTRACTOR OUTPUT",
        signalLines: ["10H - 25H = EBH", "00010000 - 00100101 -> 11101011"],
        pc: "2001H",
        ir: "91H (SUB C)",
        a: "EBH",
        flags: { S: 1, Z: 0, AC: 0, P: 1, CY: 1 },
        activeStepIdx: 2,
      },
      {
        stepLabel: "04",
        unit: "ACCUMULATOR & PSW",
        nodeId: "ACC",
        title: "Borrow & Sign Latched",
        packet: "CY=1",
        byteVal: 0xeb,
        detail:
          "EBH latches into Accumulator (A), with CY=1 (borrow), S=1 (negative in 2's complement), and P=1 (six 1-bits).",
        activeUnit: "A ◀━━ EBH · CY=1, S=1",
        signalTitle: "PSW FLIP-FLOP LATCH",
        signalLines: ["ACC (A) <- EBH", "Borrow -> CY=1 · Sign -> S=1"],
        pc: "2001H",
        ir: "READY NEXT",
        a: "EBH",
        flags: { S: 1, Z: 0, AC: 0, P: 1, CY: 1 },
        activeStepIdx: 3,
      },
    ],
  },
  {
    name: "MVI A, 3FH",
    tStates: "7T · 2 Cycles (OF + MR)",
    stages: [
      {
        stepLabel: "01",
        unit: "PC & MEMORY",
        nodeId: "MEM",
        title: "Opcode Fetch (T1–T4)",
        packet: "3EH",
        byteVal: 0x3e,
        detail:
          "PC (2000H) fetches the first byte (opcode 3EH = MVI A) into the Instruction Register and advances PC to 2001H.",
        activeUnit: "PC (2000H) ━━▶ Memory ━━▶ IR (3EH)",
        signalTitle: "CYCLE 1: OPCODE FETCH",
        signalLines: ["ADDR BUS: 2000H", "DATA BUS: 3EH (MVI A, d8)"],
        pc: "2001H",
        ir: "3EH",
        a: "00H",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 0,
      },
      {
        stepLabel: "02",
        unit: "IR & DECODER",
        nodeId: "DEC",
        title: "Immediate Operand Decode",
        packet: "2-BYTE",
        byteVal: 0x3e,
        detail:
          "Decoder recognizes 3EH as a 2-byte immediate load and schedules a Memory Read (MR) cycle to fetch the data byte.",
        activeUnit: "Decoder ━━▶ Schedule Memory Read",
        signalTitle: "MULTI-CYCLE CONTROL",
        signalLines: ["LENGTH: 2 BYTES", "NEXT READ: PC (2001H)"],
        pc: "2001H",
        ir: "3EH (MVI A)",
        a: "00H",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 1,
      },
      {
        stepLabel: "03",
        unit: "MEMORY READ BUS",
        nodeId: "ALU",
        title: "Operand Fetch (T5–T7)",
        packet: "3FH",
        byteVal: 0x3f,
        detail:
          "PC (2001H) reads the immediate constant 3FH from Memory onto the 8-bit internal data bus and increments PC to 2002H.",
        activeUnit: "Memory [2001H] ━━▶ Data Bus (3FH)",
        signalTitle: "CYCLE 2: MEMORY READ",
        signalLines: ["ADDR BUS: 2001H", "OPERAND: 3FH (0011 1111)"],
        pc: "2002H",
        ir: "3EH (MVI A)",
        a: "3FH",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 2,
      },
      {
        stepLabel: "04",
        unit: "ACCUMULATOR",
        nodeId: "ACC",
        title: "Register Latch (Flags Unchanged)",
        packet: "A=3FH",
        byteVal: 0x3f,
        detail:
          "Constant 3FH latches directly into Accumulator (A). Data transfer instructions never alter any status flags.",
        activeUnit: "A ◀━━ 3FH · Flags Unchanged",
        signalTitle: "WRITEBACK COMPLETE",
        signalLines: ["ACC (A) <- 3FH", "FLAGS: UNCHANGED (DATA TRANSFER)"],
        pc: "2002H",
        ir: "READY NEXT",
        a: "3FH",
        flags: { S: 0, Z: 0, AC: 0, P: 1, CY: 0 },
        activeStepIdx: 3,
      },
    ],
  },
];

const SVG_TRACES = [
  { id: "pc-mem", d: "M 95 52 L 285 52", minStep: 0, color: "#22d3ee" },
  {
    id: "mem-dec",
    d: "M 285 52 C 365 52, 395 115, 475 115",
    minStep: 1,
    color: "#c084fc",
  },
  { id: "dec-alu", d: "M 475 115 L 665 115", minStep: 2, color: "#22d3ee" },
  {
    id: "alu-acc",
    d: "M 665 115 C 740 115, 765 52, 835 52",
    minStep: 3,
    color: "#34d399",
  },
  {
    id: "alu-psw",
    d: "M 665 115 C 740 115, 765 150, 835 150",
    minStep: 3,
    color: "#fb923c",
  },
];

const SVG_NODES = [
  { id: "PC", label: "PC", sub: "Address Bus", x: 95, y: 52, stepTarget: 0 },
  { id: "MEM", label: "MEM", sub: "Program ROM", x: 285, y: 52, stepTarget: 0 },
  {
    id: "DEC",
    label: "DEC",
    sub: "IR & Control",
    x: 475,
    y: 115,
    stepTarget: 1,
  },
  { id: "ALU", label: "ALU", sub: "8-Bit Core", x: 665, y: 115, stepTarget: 2 },
  { id: "ACC", label: "ACC", sub: "Reg (A)", x: 835, y: 52, stepTarget: 3 },
  { id: "PSW", label: "PSW", sub: "Flags", x: 835, y: 150, stepTarget: 3 },
];

const BUS_SIGNALS = [
  { name: "CLK", activeSteps: [0, 1, 2, 3], color: "bg-cyan-400" },
  { name: "ALE", activeSteps: [0], color: "bg-purple-400" },
  { name: "RD#", activeSteps: [0, 2], color: "bg-emerald-400" },
  { name: "ALU_EN", activeSteps: [2, 3], color: "bg-orange-400" },
];

function SignalReadoutCard({
  stage,
  isCurrent,
  isDone,
  isHovered,
  alignRight,
  onHover,
}) {
  const bits = stage.byteVal.toString(2).padStart(8, "0").split("");
  const lit = isCurrent || isHovered;

  return (
    <Tilt3DCard
      accent={
        isCurrent
          ? "cyan"
          : isHovered
            ? "purple"
            : isDone
              ? "emerald"
              : "purple"
      }
      maxTilt={6}
      initial={{ opacity: 0, x: alignRight ? 18 : -18 }}
      animate={{
        opacity: lit ? 1 : isDone ? 0.85 : 0.52,
        x: 0,
        transition: { duration: 0.7, ease: SMOOTH_EASE },
      }}
      onMouseEnter={() => onHover(stage.activeStepIdx)}
      onMouseLeave={() => onHover(null)}
      className={`w-full rounded-2xl border transition-colors duration-700 ease-out ${
        isCurrent
          ? "border-cyan-400/50 bg-[#0A1629]/95 shadow-[0_0_28px_rgba(34,211,238,0.16)]"
          : isHovered
            ? "border-purple-400/50 bg-[#12162E]/95 shadow-[0_0_24px_rgba(192,132,252,0.16)]"
            : isDone
              ? "border-emerald-400/25 bg-[#0B1623]/90"
              : "border-slate-800/80 bg-[#090F1D]/80"
      }`}
      innerClassName="p-5"
    >
      <div
        className="flex items-center justify-between gap-2"
        style={{ transform: "translateZ(16px)" }}
      >
        <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-purple-300">
          <ArrowRight size={12} />
          {stage.signalTitle}
        </span>
        <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
          {stage.packet}
        </span>
      </div>

      <div
        className="mt-3 space-y-1.5 font-mono text-xs"
        style={{ transform: "translateZ(14px)" }}
      >
        {stage.signalLines.map((line) => (
          <div
            key={line}
            className="rounded-lg border border-slate-800/80 bg-[#060B15]/90 px-3 py-2 text-slate-200"
          >
            {line}
          </div>
        ))}
      </div>

      {/* Live 8-Bit Binary LED Strip */}
      <div
        className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-800/70 pt-3"
        style={{ transform: "translateZ(18px)" }}
      >
        <span className="font-mono text-[9px] font-bold tracking-wider text-slate-500">
          BUS BITS (D7–D0)
        </span>
        <div className="flex gap-1">
          {bits.map((b, i) => (
            <span
              key={i}
              className={`flex h-5 w-5 items-center justify-center rounded border font-mono text-[10px] font-black transition-all duration-500 ${
                b === "1"
                  ? lit
                    ? "border-cyan-400/60 bg-cyan-400/20 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.3)]"
                    : "border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
                  : "border-slate-800 bg-[#050912] text-slate-600"
              }`}
            >
              {b}
            </span>
          ))}
        </div>
      </div>
    </Tilt3DCard>
  );
}

export default function ExecutionVisualizer({
  cpuState,
  setCpuState,
  backendStatus,
  backendError,
}) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [flowSpeed, setFlowSpeed] = useState(2200);
  const [hoveredStep, setHoveredStep] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);

  const preset = PRESETS[presetIdx];
  const displayStep = hoveredStep !== null ? hoveredStep : step;
  const previewStage = preset.stages[displayStep];

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= preset.stages.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, flowSpeed);
    return () => clearInterval(timer);
  }, [playing, flowSpeed, preset.stages.length]);

  const changePreset = (idx) => {
    setPlaying(false);
    setPresetIdx(idx);
    setStep(0);
    setHoveredStep(null);
  };

  const getNodeTooltip = (nodeId) => {
    switch (nodeId) {
      case "PC":
        return `PC: ${previewStage.pc} (16-Bit Address)`;
      case "MEM":
        return `MEM Byte: ${previewStage.packet}`;
      case "DEC":
        return `IR: ${previewStage.ir}`;
      case "ALU":
        return `ALU Output: ${previewStage.a}`;
      case "ACC":
        return `Accumulator A = ${previewStage.a}`;
      case "PSW":
        return `CY=${previewStage.flags.CY} · P=${previewStage.flags.P} · Z=${previewStage.flags.Z}`;
      default:
        return "";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: SMOOTH_EASE }}
      className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-8"
    >
      {/* Header + Controls */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-800 bg-[#101829]/90 p-6 xl:flex-row xl:items-center">
        <div>
          <p className="text-xs font-bold tracking-[2px] text-cyan-400">
            INTERACTIVE EXECUTION ROADMAP
          </p>
          <h1 className="mt-1.5 text-3xl font-black text-white">
            3D Execution Pipeline Roadmap
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Hover any silicon chip, roadmap stage, or bottom register card to
            trace live electron currents across the 8085 architecture.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {PRESETS.map((p, idx) => (
            <motion.button
              key={p.name}
              type="button"
              whileHover={{
                y: -2,
                transition: { duration: 0.45, ease: SMOOTH_EASE },
              }}
              whileTap={{ scale: 0.97 }}
              onClick={() => changePreset(idx)}
              className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-bold transition-colors duration-500 ease-out ${
                presetIdx === idx
                  ? "border-purple-400/40 bg-purple-400/15 text-purple-300 shadow-[0_0_16px_rgba(192,132,252,0.18)]"
                  : "border-slate-700 bg-slate-900/70 text-slate-400 hover:text-white"
              }`}
            >
              {p.name}
            </motion.button>
          ))}

          <button
            type="button"
            onClick={() => setFlowSpeed((s) => (s === 2200 ? 3300 : 2200))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors duration-500 hover:border-cyan-400/40 hover:text-cyan-300"
          >
            <Gauge size={14} />
            {flowSpeed === 2200 ? "Normal Flow" : "Slow Flow"}
          </button>

          <motion.button
            type="button"
            whileHover={{
              scale: 1.03,
              transition: { duration: 0.45, ease: SMOOTH_EASE },
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              if (step >= preset.stages.length - 1) setStep(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black text-slate-950 transition-colors duration-500 ease-out hover:bg-cyan-300"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? "Pause" : "Auto Flow"}
          </motion.button>

          <motion.button
            type="button"
            whileHover={{
              scale: 1.03,
              transition: { duration: 0.45, ease: SMOOTH_EASE },
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setPlaying(false);
              setStep((s) => (s + 1) % preset.stages.length);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-2 text-xs font-bold text-cyan-300 transition-colors duration-500 ease-out hover:bg-cyan-400/20"
          >
            <StepForward size={14} />
            Next Stage
          </motion.button>

          <motion.button
            type="button"
            whileHover={{
              scale: 1.03,
              transition: { duration: 0.45, ease: SMOOTH_EASE },
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setPlaying(false);
              setStep(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-slate-300 transition-colors duration-500 ease-out hover:text-white"
          >
            <RotateCcw size={14} />
            Reset
          </motion.button>
        </div>
      </div>

      {/* 1. Dynamic Active Signal Box */}

      {/* REAL BACKEND EXECUTION CONSOLE */}
      <BackendExecutionPanel
        cpuState={cpuState}
        setCpuState={setCpuState}
        backendStatus={backendStatus}
        backendError={backendError}
      />

      <Tilt3DCard
        accent={hoveredStep !== null ? "purple" : "cyan"}
        maxTilt={3}
        className="rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-[#0D1628] via-[#101A31] to-[#0A101E] shadow-2xl transition-colors duration-700 hover:border-cyan-400/45"
        innerClassName="p-6"
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3"
          style={{ transform: "translateZ(18px)" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-black text-cyan-300">
              <Radio size={14} className="animate-pulse" />
              {hoveredStep !== null ? "HOVER PREVIEW" : "LIVE SIGNAL STREAM"}
            </span>
            <span className="font-mono text-sm font-bold text-white">
              {previewStage.activeUnit}
            </span>
          </div>

          <span className="rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 font-mono text-xs text-slate-300">
            {preset.tStates}
          </span>
        </div>

        {/* Multi-Path Curved PCB Schematic */}
        <div
          className="mt-5 overflow-hidden rounded-2xl border border-slate-800/90 bg-[#060B15] p-4"
          style={{ transform: "translateZ(22px)" }}
        >
          <svg
            viewBox="0 0 920 195"
            className="h-44 w-full md:h-48"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <pattern
                id="pcb-grid"
                width="28"
                height="28"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 28 0 L 0 0 0 28"
                  fill="none"
                  stroke="rgba(34,211,238,0.06)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="920" height="195" fill="url(#pcb-grid)" rx="12" />

            {SVG_TRACES.map((trace) => {
              const isEnergized = displayStep >= trace.minStep;
              const isCurrentTrace = displayStep === trace.minStep;

              return (
                <g key={trace.id}>
                  <path
                    d={trace.d}
                    stroke="#1e293b"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                  />

                  {isEnergized && (
                    <motion.path
                      d={trace.d}
                      stroke={trace.color}
                      strokeWidth={isCurrentTrace ? 4.5 : 3}
                      strokeLinecap="round"
                      fill="none"
                      initial={{ pathLength: 0, opacity: 0.4 }}
                      animate={{
                        pathLength: 1,
                        opacity: isCurrentTrace ? 1 : 0.65,
                      }}
                      transition={{ duration: 0.85, ease: SMOOTH_EASE }}
                    />
                  )}

                  {isEnergized && (
                    <motion.path
                      d={trace.d}
                      stroke="#ffffff"
                      strokeWidth="2.5"
                      strokeDasharray="6 16"
                      strokeLinecap="round"
                      fill="none"
                      animate={{ strokeDashoffset: [0, -44] }}
                      transition={{
                        duration: isCurrentTrace ? 1.2 : 2.1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  )}
                </g>
              );
            })}

            {SVG_NODES.map((node) => {
              const isHovered =
                hoveredNode === node.id ||
                (hoveredStep !== null &&
                  preset.stages[hoveredStep]?.nodeId === node.id);
              const isReached =
                node.id === "PC" ||
                (node.id === "MEM" && displayStep >= 0) ||
                (node.id === "DEC" && displayStep >= 1) ||
                (node.id === "ALU" && displayStep >= 2) ||
                ((node.id === "ACC" || node.id === "PSW") && displayStep >= 3);

              const isHead = previewStage.nodeId === node.id;

              return (
                <g
                  key={node.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => {
                    setPlaying(false);
                    setStep(node.stepTarget);
                  }}
                >
                  {(isHead || isHovered) && (
                    <motion.circle
                      cx={node.x}
                      cy={node.y}
                      r={30}
                      fill={
                        isHovered
                          ? "rgba(192, 132, 252, 0.2)"
                          : "rgba(34, 211, 238, 0.16)"
                      }
                      animate={{ r: [24, 33, 24], opacity: [0.35, 0.75, 0.35] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}

                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r={isHovered ? 23 : 20}
                    fill={isReached ? "#0d2438" : "#0f172a"}
                    stroke={
                      isHovered
                        ? "#c084fc"
                        : isHead
                          ? "#22d3ee"
                          : isReached
                            ? "#34d399"
                            : "#334155"
                    }
                    strokeWidth={isHovered || isHead ? 3 : 2}
                    transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                  />

                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className="fill-white font-mono text-[11px] font-black"
                  >
                    {node.label}
                  </text>

                  <text
                    x={node.x}
                    y={node.y + 36}
                    textAnchor="middle"
                    className="fill-slate-400 font-sans text-[10px]"
                  >
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Activity size={14} className="text-cyan-400" />
              <span className="font-mono text-cyan-300">
                {hoveredNode
                  ? getNodeTooltip(hoveredNode)
                  : `Stage ${previewStage.stepLabel}: ${previewStage.title} — Click any chip above to jump`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {BUS_SIGNALS.map((sig) => {
                const isHigh = sig.activeSteps.includes(displayStep);
                return (
                  <div
                    key={sig.name}
                    className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900/90 px-2 py-1 font-mono text-[10px]"
                  >
                    <motion.span
                      animate={
                        isHigh
                          ? { opacity: [0.5, 1, 0.5], scale: [0.9, 1.2, 0.9] }
                          : { opacity: 0.25, scale: 1 }
                      }
                      transition={{ duration: 1.4, repeat: Infinity }}
                      className={`h-2 w-2 rounded-full ${sig.color}`}
                    />
                    <span
                      className={
                        isHigh ? "font-bold text-white" : "text-slate-500"
                      }
                    >
                      {sig.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Tilt3DCard>

      {/* 2. PCB-Styled Electron Pipeline Roadmap (Matches Active Signal Box) */}
      <div className="rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#0D1628] via-[#101A31] to-[#0A101E] p-6 shadow-2xl">
        {/* Top PCB Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-400/10 px-3 py-1 text-xs font-black text-purple-300">
              <CircuitBoard size={14} />
              PIPELINE PCB ROADMAP
            </span>
            <span className="hidden text-xs text-slate-400 sm:inline">
              Click or hover any stage node to trace execution flow
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {preset.stages.map((s, i) => (
              <button
                key={s.stepLabel}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep(i);
                }}
                className={`rounded-md border px-2 py-1 font-mono text-[10px] font-bold transition-colors duration-500 ${
                  i === displayStep
                    ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                    : i < step
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      : "border-slate-800 bg-slate-900 text-slate-500"
                }`}
              >
                {s.stepLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Inner PCB Grid Board */}
        <div
          className="relative mt-5 overflow-hidden rounded-2xl border border-slate-800/90 bg-[#060B15] p-5 md:p-8"
          style={{
            backgroundImage:
              "linear-gradient(rgba(34,211,238,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.05) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        >
          {/* Mobile Left Vertical Rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-10 left-8 top-10 w-1 overflow-hidden rounded-full bg-slate-800 lg:hidden"
          >
            <motion.div
              initial={false}
              animate={{
                height: `${((displayStep + 1) / preset.stages.length) * 100}%`,
              }}
              transition={{ duration: 0.85, ease: SMOOTH_EASE }}
              className="w-full rounded-full bg-gradient-to-b from-emerald-400 via-cyan-400 to-cyan-300"
            />
          </div>

          {/* Desktop Central Vertical Silicon Highway */}
          <div
            aria-hidden="true"
            className="absolute bottom-12 left-1/2 top-12 hidden w-2.5 -translate-x-1/2 overflow-hidden rounded-full bg-slate-800/90 lg:block"
          >
            <motion.div
              initial={false}
              animate={{
                height: `${((displayStep + 1) / preset.stages.length) * 100}%`,
              }}
              transition={{ duration: 0.9, ease: SMOOTH_EASE }}
              className="relative w-full overflow-hidden rounded-full bg-gradient-to-b from-emerald-400/60 via-cyan-400/70 to-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.45)]"
            >
              {[0, 0.7, 1.4].map((delay) => (
                <motion.span
                  key={delay}
                  animate={{ top: ["-10%", "110%"], opacity: [0, 1, 1, 0] }}
                  transition={{
                    duration: 2.2,
                    delay,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute left-1/2 h-7 w-2.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_12px_#22d3ee]"
                />
              ))}
            </motion.div>
          </div>

          <div className="space-y-8 lg:space-y-10">
            {preset.stages.map((stage, idx) => {
              const isCurrent = step === idx;
              const isHovered = hoveredStep === idx;
              const isDone = idx < step;
              const isLeftCard = idx % 2 === 0;
              const energized = isCurrent || isHovered;

              const stageCard = (
                <Tilt3DCard
                  as="button"
                  accent={
                    isCurrent
                      ? "cyan"
                      : isHovered
                        ? "purple"
                        : isDone
                          ? "emerald"
                          : "purple"
                  }
                  maxTilt={6}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.75,
                      delay: idx * 0.08,
                      ease: SMOOTH_EASE,
                    },
                  }}
                  onMouseEnter={() => setHoveredStep(idx)}
                  onMouseLeave={() => setHoveredStep(null)}
                  onClick={() => {
                    setPlaying(false);
                    setStep(idx);
                  }}
                  className={`w-full rounded-2xl border text-left transition-colors duration-700 ease-out ${
                    isCurrent
                      ? "border-cyan-400/70 bg-gradient-to-br from-[#0E223A] via-[#0F1B30] to-[#0A1120] shadow-[0_0_38px_rgba(34,211,238,0.2)]"
                      : isHovered
                        ? "border-purple-400/60 bg-gradient-to-br from-[#161936] to-[#0B1120] shadow-[0_0_28px_rgba(192,132,252,0.18)]"
                        : isDone
                          ? "border-emerald-400/35 bg-[#0C1A29]"
                          : "border-slate-800 bg-[#0B1221]/80 opacity-75 hover:opacity-100"
                  }`}
                  innerClassName="p-6"
                >
                  <div
                    className="flex flex-wrap items-center justify-between gap-2"
                    style={{ transform: "translateZ(18px)" }}
                  >
                    <span
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-black tracking-widest ${
                        isCurrent
                          ? "border-cyan-400/40 bg-cyan-400/15 text-cyan-300"
                          : isHovered
                            ? "border-purple-400/40 bg-purple-400/15 text-purple-300"
                            : isDone
                              ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                              : "border-slate-700 bg-slate-900 text-slate-400"
                      }`}
                    >
                      STAGE {stage.stepLabel} · {stage.unit}
                    </span>

                    <span
                      className={`font-mono text-xs font-bold ${
                        isCurrent
                          ? "text-cyan-300"
                          : isHovered
                            ? "text-purple-300"
                            : isDone
                              ? "text-emerald-400"
                              : "text-slate-500"
                      }`}
                    >
                      {isCurrent
                        ? "⚡ ENERGIZED"
                        : isHovered
                          ? "◎ PREVIEW"
                          : isDone
                            ? "✓ COMPLETED"
                            : "STANDBY"}
                    </span>
                  </div>

                  <h3
                    className="mt-4 text-xl font-black text-white"
                    style={{ transform: "translateZ(16px)" }}
                  >
                    {stage.title}
                  </h3>

                  <p
                    className="mt-2.5 text-sm leading-6 text-slate-300"
                    style={{ transform: "translateZ(12px)" }}
                  >
                    {stage.detail}
                  </p>

                  {/* Mobile inline hardware signal */}
                  <div
                    className="mt-4 rounded-xl border border-slate-800 bg-[#050912] p-3 font-mono text-[11px] text-cyan-300 lg:hidden"
                    style={{ transform: "translateZ(10px)" }}
                  >
                    {stage.signalLines.join("  |  ")}
                  </div>
                </Tilt3DCard>
              );

              const readoutCard = (
                <div className="hidden lg:block">
                  <SignalReadoutCard
                    stage={stage}
                    isCurrent={isCurrent}
                    isDone={isDone}
                    isHovered={isHovered}
                    alignRight={isLeftCard}
                    onHover={setHoveredStep}
                  />
                </div>
              );

              return (
                <div
                  key={stage.title}
                  className="relative grid grid-cols-1 items-center gap-4 pl-10 lg:grid-cols-[1fr_110px_1fr] lg:gap-0 lg:pl-0"
                >
                  {/* Mobile Node Dot */}
                  <div
                    className={`absolute left-1.5 top-8 flex h-6 w-6 items-center justify-center rounded-full border-2 font-mono text-[10px] font-black lg:hidden ${
                      isCurrent
                        ? "border-cyan-300 bg-cyan-950 text-cyan-300 shadow-[0_0_16px_#22d3ee]"
                        : isDone
                          ? "border-emerald-400 bg-emerald-950 text-emerald-300"
                          : "border-slate-700 bg-slate-900 text-slate-500"
                    }`}
                  >
                    {idx + 1}
                  </div>

                  {/* Left Column */}
                  <div className="lg:pr-2">
                    {isLeftCard ? stageCard : readoutCard}
                  </div>

                  {/* Center Curved SVG PCB Branch Traces + Junction Hub */}
                  <div className="relative hidden h-28 items-center justify-center lg:flex">
                    <svg
                      viewBox="0 0 110 120"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      preserveAspectRatio="none"
                    >
                      {/* Curved Left & Right PCB Traces */}
                      <path
                        d="M 55 60 C 35 60, 26 52, 0 52"
                        stroke="#1e293b"
                        strokeWidth="5"
                        fill="none"
                      />
                      <path
                        d="M 55 60 C 75 60, 84 68, 110 68"
                        stroke="#1e293b"
                        strokeWidth="5"
                        fill="none"
                      />

                      {(energized || isDone) && (
                        <>
                          <path
                            d="M 55 60 C 35 60, 26 52, 0 52"
                            stroke={
                              isHovered
                                ? "#c084fc"
                                : isCurrent
                                  ? "#22d3ee"
                                  : "#34d399"
                            }
                            strokeWidth="3"
                            fill="none"
                          />
                          <path
                            d="M 55 60 C 75 60, 84 68, 110 68"
                            stroke={
                              isHovered
                                ? "#c084fc"
                                : isCurrent
                                  ? "#22d3ee"
                                  : "#34d399"
                            }
                            strokeWidth="3"
                            fill="none"
                          />
                        </>
                      )}

                      {energized && (
                        <>
                          <motion.path
                            d="M 55 60 C 35 60, 26 52, 0 52"
                            stroke="#ffffff"
                            strokeWidth="2"
                            strokeDasharray="5 10"
                            fill="none"
                            animate={{ strokeDashoffset: [0, -30] }}
                            transition={{
                              duration: 1.2,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                          />
                          <motion.path
                            d="M 55 60 C 75 60, 84 68, 110 68"
                            stroke="#ffffff"
                            strokeWidth="2"
                            strokeDasharray="5 10"
                            fill="none"
                            animate={{ strokeDashoffset: [0, -30] }}
                            transition={{
                              duration: 1.2,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                          />
                        </>
                      )}
                    </svg>

                    <motion.button
                      type="button"
                      onMouseEnter={() => setHoveredStep(idx)}
                      onMouseLeave={() => setHoveredStep(null)}
                      onClick={() => {
                        setPlaying(false);
                        setStep(idx);
                      }}
                      whileHover={{ scale: 1.14 }}
                      transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                      className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 font-mono text-sm font-black transition-colors duration-500 ${
                        isCurrent
                          ? "border-cyan-300 bg-[#082032] text-cyan-200 shadow-[0_0_25px_rgba(34,211,238,0.55)]"
                          : isHovered
                            ? "border-purple-400 bg-[#1c1238] text-purple-200 shadow-[0_0_24px_rgba(192,132,252,0.45)]"
                            : isDone
                              ? "border-emerald-400 bg-[#08241C] text-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.3)]"
                              : "border-slate-700 bg-[#0F172A] text-slate-500 hover:border-purple-400 hover:text-purple-300"
                      }`}
                    >
                      {stage.stepLabel}
                      {energized && (
                        <motion.span
                          aria-hidden="true"
                          animate={{
                            scale: [1, 1.45, 1],
                            opacity: [0.5, 0, 0.5],
                          }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className={`absolute inset-0 rounded-full border-2 ${
                            isHovered ? "border-purple-300" : "border-cyan-300"
                          }`}
                        />
                      )}
                    </motion.button>
                  </div>

                  {/* Right Column */}
                  <div className="lg:pl-2">
                    {isLeftCard ? readoutCard : stageCard}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Matching PCB Live Hardware Register Bus Dock */}
      <div className="rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#0D1628] via-[#101A31] to-[#0A101E] p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-black text-emerald-300">
              <Cpu size={14} />
              LIVE HARDWARE REGISTER BUS
            </span>
            <span className="text-xs text-slate-400">
              Hover any register chip to highlight it in the signal map above
            </span>
          </div>
          <span className="font-mono text-xs text-cyan-300">
            STAGE {previewStage.stepLabel} STATE
          </span>
        </div>

        <div
          className="relative mt-5 rounded-2xl border border-slate-800/90 bg-[#060B15] p-5"
          style={{
            backgroundImage:
              "linear-gradient(rgba(34,211,238,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.05) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        >
          {/* Glowing horizontal silicon trace behind the 4 register chips */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-10 right-10 top-1/2 hidden h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-slate-800/90 md:block"
          >
            <motion.div
              animate={{ x: ["-25%", "125%"] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              className="h-full w-1/4 rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-purple-400 shadow-[0_0_12px_#22d3ee]"
            />
          </div>

          <motion.div
            key={`${presetIdx}-${displayStep}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: SMOOTH_EASE }}
            className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4"
          >
            <Tilt3DCard
              accent="cyan"
              maxTilt={8}
              onMouseEnter={() => setHoveredNode("PC")}
              onMouseLeave={() => setHoveredNode(null)}
              className="rounded-2xl border border-slate-800 bg-[#0D1628]/95 shadow-lg transition-colors duration-500 hover:border-cyan-400/50"
              innerClassName="p-5"
            >
              <span
                className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-400"
                style={{ transform: "translateZ(12px)" }}
              >
                <Cpu size={12} className="text-cyan-400" /> PROGRAM COUNTER
              </span>
              <p
                className="mt-2 font-mono text-2xl font-black text-white"
                style={{ transform: "translateZ(20px)" }}
              >
                {previewStage.pc}
              </p>
            </Tilt3DCard>

            <Tilt3DCard
              accent="purple"
              maxTilt={8}
              onMouseEnter={() => setHoveredNode("DEC")}
              onMouseLeave={() => setHoveredNode(null)}
              className="rounded-2xl border border-slate-800 bg-[#0D1628]/95 shadow-lg transition-colors duration-500 hover:border-purple-400/50"
              innerClassName="p-5"
            >
              <span
                className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-400"
                style={{ transform: "translateZ(12px)" }}
              >
                <Zap size={12} className="text-purple-400" /> INSTRUCTION REG
              </span>
              <p
                className="mt-2 font-mono text-2xl font-black text-purple-300"
                style={{ transform: "translateZ(20px)" }}
              >
                {previewStage.ir}
              </p>
            </Tilt3DCard>

            <Tilt3DCard
              accent="cyan"
              maxTilt={8}
              onMouseEnter={() => setHoveredNode("ACC")}
              onMouseLeave={() => setHoveredNode(null)}
              className="rounded-2xl border border-slate-800 bg-[#0D1628]/95 shadow-lg transition-colors duration-500 hover:border-cyan-400/50"
              innerClassName="p-5"
            >
              <span
                className="text-[10px] font-bold tracking-wider text-slate-400"
                style={{ transform: "translateZ(12px)" }}
              >
                ACCUMULATOR (A)
              </span>
              <p
                className="mt-2 font-mono text-2xl font-black text-cyan-300"
                style={{ transform: "translateZ(20px)" }}
              >
                {previewStage.a}
              </p>
            </Tilt3DCard>

            <Tilt3DCard
              accent="emerald"
              maxTilt={8}
              onMouseEnter={() => setHoveredNode("PSW")}
              onMouseLeave={() => setHoveredNode(null)}
              className="rounded-2xl border border-slate-800 bg-[#0D1628]/95 shadow-lg transition-colors duration-500 hover:border-emerald-400/50"
              innerClassName="p-5"
            >
              <span
                className="text-[10px] font-bold tracking-wider text-slate-400"
                style={{ transform: "translateZ(12px)" }}
              >
                FLAGS (PSW)
              </span>
              <div
                className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[10px] font-black"
                style={{ transform: "translateZ(20px)" }}
              >
                {Object.entries(previewStage.flags).map(([flag, val]) => (
                  <span
                    key={flag}
                    className={`rounded-md border px-2 py-0.5 transition-colors duration-500 ${
                      val === 1
                        ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.2)]"
                        : "border-slate-800 bg-[#050912] text-slate-500"
                    }`}
                  >
                    {flag}={val}
                  </span>
                ))}
              </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

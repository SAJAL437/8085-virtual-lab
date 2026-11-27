
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Cpu,
  Layers,
  Zap,
  RotateCcw,
  Play,
  Pause,
  Database,
  Activity,
  GitBranch,
  Box,
  Radio,
  Compass,
  ArrowDownUp,
} from "lucide-react";
import Tilt3DCard from "../Component/dashboard/Tilt3DCard";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const SUBSYSTEMS = {
  accumulator: {
    id: "accumulator",
    title: "Accumulator (A)",
    subtitle: "8-Bit Primary ALU Register",
    zone: "Execution Engine",
    depth: 26,
    accent: "cyan",
    icon: Cpu,
    width: "8-Bit",
    bus: "Internal Data Bus <-> ALU Input A",
    signals: ["D7–D0", "ALU_IN_A", "ACC_LATCH"],
    description:
      "Primary 8-bit register that supplies the first operand to the ALU during arithmetic/logical instructions and latches the resulting byte back.",
  },
  flags: {
    id: "flags",
    title: "Flag Flip-Flops (PSW)",
    subtitle: "S · Z · AC · P · CY",
    zone: "Execution Engine",
    depth: 24,
    accent: "emerald",
    icon: Activity,
    width: "5 Condition Flip-Flops",
    bus: "ALU Status Lines -> Flag Register",
    signals: ["S (D7)", "Z (D6)", "AC (D4)", "P (D2)", "CY (D0)"],
    description:
      "Five independent hardware flip-flops set or reset automatically after ALU execution to reflect sign, zero, auxiliary carry, parity, and carry/borrow.",
  },
  alu: {
    id: "alu",
    title: "8-Bit ALU Core",
    subtitle: "Arithmetic & Logic Unit",
    zone: "Execution Engine",
    depth: 36,
    accent: "purple",
    icon: Zap,
    width: "8-Bit Parallel",
    bus: "Acc + Temp Reg -> Flags & Data Bus",
    signals: ["ADD/SUB", "AND/OR/XOR", "DAA", "SHIFT"],
    description:
      "Central computational engine combining an 8-bit binary adder, 2's complement subtractor, bitwise logic gates, and decimal adjust circuitry.",
  },
  decoder: {
    id: "decoder",
    title: "IR & Instruction Decoder",
    subtitle: "Opcode Latch & Decode",
    zone: "Control Brain",
    depth: 26,
    accent: "cyan",
    icon: Layers,
    width: "8-Bit Opcode",
    bus: "Internal Data Bus -> Timing & Control",
    signals: ["IR[7:0]", "OPCODE_DEC", "T_STATE_GEN"],
    description:
      "Captures the fetched instruction opcode from the internal data bus into the Instruction Register (IR) and decodes it for the Timing & Control unit.",
  },
  control: {
    id: "control",
    title: "Timing & Control Unit",
    subtitle: "Clock & Bus Synchronization",
    zone: "Control Brain",
    depth: 30,
    accent: "purple",
    icon: GitBranch,
    width: "Control Matrix",
    signals: ["CLK OUT", "ALE", "RD#", "WR#", "IO/M#"],
    bus: "System Control & Status Bus",
    description:
      "Generates synchronized clock states (T1–T6) and external read/write/latch control signals to coordinate every fetch and execute machine cycle.",
  },
  interrupts: {
    id: "interrupts",
    title: "Interrupt & Serial I/O",
    subtitle: "Hardware Traps & Serial Port",
    zone: "Control Brain",
    depth: 22,
    accent: "orange",
    icon: Radio,
    width: "5 Interrupts + 2 Serial",
    bus: "Internal Data Bus <-> Pin Interface",
    signals: ["TRAP", "RST 7.5/6.5/5.5", "INTR", "SID / SOD"],
    description:
      "Handles priority hardware interrupts (TRAP non-maskable, RST vectors, INTR) and bit-serial communication via SID and SOD pins.",
  },
  registers: {
    id: "registers",
    title: "Register Array",
    subtitle: "B, C, D, E, H, L, SP, PC",
    zone: "Storage & Addressing",
    depth: 28,
    accent: "orange",
    icon: Database,
    width: "6 × 8-Bit + 2 × 16-Bit",
    bus: "Internal Data Bus <-> Address Buffer",
    signals: ["BC", "DE", "HL", "SP (16b)", "PC (16b)"],
    description:
      "Scratchpad 8-bit registers (pairable as 16-bit BC, DE, HL) alongside the 16-bit Stack Pointer (SP) and Program Counter (PC).",
  },
  busBuffer: {
    id: "busBuffer",
    title: "Address / Data Buffer",
    subtitle: "A15–A8 & AD7–AD0 Drivers",
    zone: "Storage & Addressing",
    depth: 24,
    accent: "emerald",
    icon: ArrowDownUp,
    width: "16-Bit Addr + 8-Bit Data",
    bus: "Internal Bus <-> External Memory/IO",
    signals: ["A15–A8", "AD7–AD0", "TRI-STATE"],
    description:
      "Tri-state output buffers driving the upper 8-bit address lines (A15–A8) and the multiplexed lower address/data bus (AD7–AD0).",
  },
};

const TOUR_ORDER = [
  "accumulator",
  "alu",
  "flags",
  "decoder",
  "control",
  "interrupts",
  "registers",
  "busBuffer",
];

const BLOCK_STYLES = {
  cyan: {
    active:
      "border-cyan-400/70 bg-gradient-to-br from-[#0F2742] to-[#0B1526] text-cyan-300 shadow-[0_0_32px_rgba(34,211,238,0.22)] ring-1 ring-cyan-300/40",
    idle: "border-slate-700/80 bg-[#0D1628]/90 text-slate-300 hover:border-cyan-400/45",
    badge: "border-cyan-400/35 bg-cyan-400/15 text-cyan-300",
  },
  purple: {
    active:
      "border-purple-400/70 bg-gradient-to-br from-[#1C163B] to-[#0D1326] text-purple-300 shadow-[0_0_32px_rgba(192,132,252,0.22)] ring-1 ring-purple-300/40",
    idle: "border-slate-700/80 bg-[#0D1628]/90 text-slate-300 hover:border-purple-400/45",
    badge: "border-purple-400/35 bg-purple-400/15 text-purple-300",
  },
  emerald: {
    active:
      "border-emerald-400/70 bg-gradient-to-br from-[#0E2926] to-[#0B1524] text-emerald-300 shadow-[0_0_32px_rgba(52,211,153,0.22)] ring-1 ring-emerald-300/40",
    idle: "border-slate-700/80 bg-[#0D1628]/90 text-slate-300 hover:border-emerald-400/45",
    badge: "border-emerald-400/35 bg-emerald-400/15 text-emerald-300",
  },
  orange: {
    active:
      "border-orange-400/70 bg-gradient-to-br from-[#2B1D14] to-[#0E1424] text-orange-300 shadow-[0_0_32px_rgba(251,146,60,0.22)] ring-1 ring-orange-300/40",
    idle: "border-slate-700/80 bg-[#0D1628]/90 text-slate-300 hover:border-orange-400/45",
    badge: "border-orange-400/35 bg-orange-400/15 text-orange-300",
  },
};

const toHex = (val, pad = 2) => {
  const num = Number(val ?? 0);

  if (!Number.isFinite(num)) {
    return "0".repeat(pad);
  }

  return Math.trunc(num)
    .toString(16)
    .toUpperCase()
    .padStart(pad, "0");
};

function ArchUnit({
  unit,
  isSelected,
  isHovered,
  boardHovered,
  onSelect,
  onHover,
  children,
  className = "",
}) {
  const Icon = unit.icon;
  const style = BLOCK_STYLES[unit.accent];
  const energized = isSelected || isHovered;
  const zDepth = boardHovered ? (energized ? unit.depth + 12 : unit.depth) : 0;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(unit.id)}
      onMouseEnter={() => onHover(unit.id)}
      onMouseLeave={() => onHover(null)}
      initial={false}
      animate={{
        z: zDepth,
        transition: { duration: 0.65, ease: SMOOTH_EASE },
      }}
      whileHover={{
        z: unit.depth + 18,
        scale: 1.025,
        transition: { duration: 0.55, ease: SMOOTH_EASE },
      }}
      whileTap={{ scale: 0.985 }}
      style={{ transformStyle: "preserve-3d" }}
      className={`relative w-full rounded-2xl border p-4 text-left backdrop-blur-md transition-colors duration-700 ease-out ${
        energized ? style.active : style.idle
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon size={17} className="shrink-0" />
          <span className="text-xs font-black text-white">{unit.title}</span>
        </div>
        <span className="rounded border border-slate-700/80 bg-slate-950/70 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
          {unit.width}
        </span>
      </div>

      <p className="mt-1 text-[11px] text-slate-400">{unit.subtitle}</p>
      {children}
    </motion.button>
  );
}

export default function Architecture3D({ cpuState }) {
  const [selectedId, setSelectedId] = useState("alu");
  const [hoveredId, setHoveredId] = useState(null);
  const [boardHovered, setBoardHovered] = useState(false);
  const [busActive, setBusActive] = useState(true);
  const [autoTour, setAutoTour] = useState(false);
  const [basePitch, setBasePitch] = useState(0);
  const [baseYaw, setBaseYaw] = useState(0);

  // Safe CPU state normalization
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

  const flags = {
    S: 0,
    Z: 0,
    AC: 0,
    P: 0,
    CY: 0,
    ...(cpuState?.flags || {}),
  };

  // Backend provides PC and SP at top level.
  const PC = cpuState?.PC ?? registers.PC ?? 0x2000;
  const SP = cpuState?.SP ?? registers.SP ?? 0xFFFE;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 50, damping: 20, mass: 1.1 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20, mass: 1.1 });

  const tiltX = useTransform(
    springY,
    [-0.5, 0.5],
    [basePitch + 10, basePitch - 10]
  );
  const tiltY = useTransform(
    springX,
    [-0.5, 0.5],
    [baseYaw - 12, baseYaw + 12]
  );

  useEffect(() => {
    if (!autoTour) return undefined;

    const timer = setInterval(() => {
      setSelectedId((prev) => {
        const nextIndex = (TOUR_ORDER.indexOf(prev) + 1) % TOUR_ORDER.length;
        return TOUR_ORDER[nextIndex];
      });
    }, 2600);

    return () => clearInterval(timer);
  }, [autoTour]);

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);

    event.currentTarget.style.setProperty("--board-x", `${px * 100}%`);
    event.currentTarget.style.setProperty("--board-y", `${py * 100}%`);
  };

  const handleMouseLeave = () => {
    setBoardHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const activeKey = hoveredId || selectedId;
  const activeUnit = SUBSYSTEMS[activeKey] || SUBSYSTEMS.alu;
  const ActiveIcon = activeUnit.icon;
  const activeStyle = BLOCK_STYLES[activeUnit.accent];

  const handleSelect = (id) => {
    setAutoTour(false);
    setSelectedId(id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: SMOOTH_EASE }}
      className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-8"
    >
      {/* Presentation Header + 3D Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#101829]/90 p-6 xl:flex-row xl:items-center">
        <div>
          <p className="text-xs font-bold tracking-[2px] text-cyan-400">
            SILICON ARCHITECTURE PRESENTATION
          </p>
          <h1 className="mt-1.5 text-3xl font-black text-white">
            8085 <span>Microprocessor Architecture</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Hover over the chip board to visualize 3D depth and interactive
            bus tilt, or click any subsystem to inspect its architecture.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3.5 py-2 text-xs">
            <span className="text-slate-400">Pitch</span>
            <input
              type="range"
              min="-16"
              max="24"
              value={basePitch}
              onChange={(e) => setBasePitch(Number(e.target.value))}
              className="w-20 accent-cyan-400"
            />
            <span className="text-slate-400">Yaw</span>
            <input
              type="range"
              min="-20"
              max="20"
              value={baseYaw}
              onChange={(e) => setBaseYaw(Number(e.target.value))}
              className="w-20 accent-purple-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setAutoTour((t) => !t)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors duration-500 ${
              autoTour
                ? "border-purple-400/50 bg-purple-400/20 text-purple-200 shadow-[0_0_16px_rgba(192,132,252,0.2)]"
                : "border-slate-700 bg-slate-900/70 text-slate-300 hover:border-purple-400/40 hover:text-purple-300"
            }`}
          >
            <Compass size={15} />
            {autoTour ? "Stop Tour" : "Auto Tour"}
          </button>

          <button
            type="button"
            onClick={() => setBusActive((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-2.5 text-xs font-bold text-cyan-300 transition-colors duration-500 hover:bg-cyan-400/20"
          >
            {busActive ? <Pause size={15} /> : <Play size={15} />}
            {busActive ? "Pause Bus" : "Start Bus"}
          </button>

          <button
            type="button"
            onClick={() => {
              setBasePitch(0);
              setBaseYaw(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition-colors duration-500 hover:border-cyan-400/40 hover:text-white"
          >
            <RotateCcw size={14} />
            Reset 3D
          </button>
        </div>
      </div>

      {/* Main 3D IC Architecture Board + Subsystem Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div
          onMouseEnter={() => setBoardHovered(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="group relative flex items-center justify-center overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#080F1E] via-[#0D1629] to-[#130D26] p-5 md:p-8 xl:col-span-8"
          style={{ perspective: "1400px" }}
        >
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl" />

          <motion.div
            style={{
              rotateX: tiltX,
              rotateY: tiltY,
              transformStyle: "preserve-3d",
            }}
            animate={{ scale: boardHovered ? 1.012 : 1 }}
            transition={{ duration: 0.7, ease: SMOOTH_EASE }}
            className="relative w-full rounded-3xl border-2 border-cyan-400/30 bg-[#060C18]/95 p-5 shadow-[0_35px_95px_rgba(0,0,0,0.75)] md:p-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
            >
              <div
                className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(480px circle at var(--board-x, 50%) var(--board-y, 50%), rgba(34,211,238,0.12), transparent 70%)",
                }}
              />
            </div>

            {/* Top IC Package Edge Pins */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-8 right-8 flex justify-between"
            >
              {Array.from({ length: 14 }).map((_, i) => (
                <motion.span
                  key={`pin-t-${i}`}
                  animate={
                    busActive ? { opacity: [0.4, 1, 0.4] } : { opacity: 0.45 }
                  }
                  transition={{
                    duration: 1.8,
                    delay: i * 0.1,
                    repeat: Infinity,
                  }}
                  className="h-2.5 w-2 rounded-t-sm bg-cyan-400/80 shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                />
              ))}
            </div>

            {/* PCB Grid */}
            <div
              className="pointer-events-none absolute inset-0 rounded-3xl opacity-15"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(34,211,238,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.35) 1px, transparent 1px)",
                backgroundSize: "26px 26px",
              }}
            />

            {/* Internal Data Bus */}
            <motion.div
              animate={{ z: boardHovered ? 18 : 0 }}
              transition={{ duration: 0.65, ease: SMOOTH_EASE }}
              className="relative mb-5 rounded-xl border border-cyan-400/30 bg-cyan-950/35 px-4 py-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold tracking-widest text-cyan-300">
                <span>8-BIT INTERNAL DATA BUS (BIDIRECTIONAL)</span>
                <span className="font-mono text-slate-400">
                  D7 — D0 · INTEL 8085A DIE
                </span>
              </div>
              <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-slate-800/90">
                {busActive && (
                  <>
                    <motion.div
                      animate={{ x: ["-25%", "125%"] }}
                      transition={{
                        duration: 2.3,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute inset-y-0 w-1/4 rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_12px_#22d3ee]"
                    />
                    <motion.div
                      animate={{ x: ["125%", "-25%"] }}
                      transition={{
                        duration: 2.9,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute inset-y-0 w-1/5 rounded-full bg-gradient-to-r from-transparent via-purple-400 to-transparent"
                    />
                  </>
                )}
              </div>
            </motion.div>

            {/* Architectural Zones */}
            <div
              className="relative grid grid-cols-1 gap-5 lg:grid-cols-3"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Execution Engine */}
              <div
                className="flex flex-col justify-between gap-3 rounded-2xl border border-cyan-400/15 bg-[#0A1324]/70 p-3.5"
                style={{ transformStyle: "preserve-3d" }}
              >
                <span className="font-mono text-[9px] font-black tracking-[2px] text-cyan-400">
                  EXECUTION ENGINE
                </span>

                <ArchUnit
                  unit={SUBSYSTEMS.accumulator}
                  isSelected={selectedId === "accumulator"}
                  isHovered={hoveredId === "accumulator"}
                  boardHovered={boardHovered}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                >
                  <div className="mt-2.5 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 font-mono text-xs">
                    <span className="text-slate-500">REG A</span>
                    <span className="font-black text-cyan-300">
                      0x{toHex(registers.A)}
                    </span>
                  </div>
                </ArchUnit>

                <div className="relative mx-auto flex h-5 w-1 overflow-hidden rounded-full bg-slate-800">
                  {busActive && (
                    <motion.span
                      animate={{ top: ["-30%", "120%"] }}
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute left-0 h-3 w-full rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee]"
                    />
                  )}
                </div>

                <ArchUnit
                  unit={SUBSYSTEMS.alu}
                  isSelected={selectedId === "alu"}
                  isHovered={hoveredId === "alu"}
                  boardHovered={boardHovered}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                />

                <div className="relative mx-auto flex h-5 w-1 overflow-hidden rounded-full bg-slate-800">
                  {busActive && (
                    <motion.span
                      animate={{ top: ["-30%", "120%"] }}
                      transition={{
                        duration: 1.4,
                        delay: 0.4,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute left-0 h-3 w-full rounded-full bg-emerald-300 shadow-[0_0_8px_#34d399]"
                    />
                  )}
                </div>

                <ArchUnit
                  unit={SUBSYSTEMS.flags}
                  isSelected={selectedId === "flags"}
                  isHovered={hoveredId === "flags"}
                  boardHovered={boardHovered}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                >
                  <div className="mt-2.5 flex flex-wrap gap-1 font-mono text-[9px] font-black">
                    {Object.entries(flags).map(([k, v]) => (
                      <span
                        key={k}
                        className={`rounded px-1.5 py-0.5 ${
                          Number(v) === 1
                            ? "bg-emerald-400/20 text-emerald-300"
                            : "bg-slate-900 text-slate-500"
                        }`}
                      >
                        {k}:{v}
                      </span>
                    ))}
                  </div>
                </ArchUnit>
              </div>

              {/* Control Brain */}
              <div
                className="flex flex-col justify-between gap-3 rounded-2xl border border-purple-400/15 bg-[#101228]/70 p-3.5"
                style={{ transformStyle: "preserve-3d" }}
              >
                <span className="font-mono text-[9px] font-black tracking-[2px] text-purple-400">
                  CONTROL BRAIN
                </span>

                <ArchUnit
                  unit={SUBSYSTEMS.decoder}
                  isSelected={selectedId === "decoder"}
                  isHovered={hoveredId === "decoder"}
                  boardHovered={boardHovered}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                />

                <div className="relative mx-auto flex h-5 w-1 overflow-hidden rounded-full bg-slate-800">
                  {busActive && (
                    <motion.span
                      animate={{ top: ["-30%", "120%"] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute left-0 h-3 w-full rounded-full bg-purple-300 shadow-[0_0_8px_#c084fc]"
                    />
                  )}
                </div>

                <ArchUnit
                  unit={SUBSYSTEMS.control}
                  isSelected={selectedId === "control"}
                  isHovered={hoveredId === "control"}
                  boardHovered={boardHovered}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                >
                  <div className="mt-2.5 flex flex-wrap gap-1 font-mono text-[9px]">
                    {["ALE", "RD#", "WR#", "IO/M#"].map((pin) => (
                      <span
                        key={pin}
                        className="rounded border border-purple-400/25 bg-purple-950/40 px-1.5 py-0.5 text-purple-200"
                      >
                        {pin}
                      </span>
                    ))}
                  </div>
                </ArchUnit>

                <div className="relative mx-auto flex h-5 w-1 overflow-hidden rounded-full bg-slate-800">
                  {busActive && (
                    <motion.span
                      animate={{ top: ["120%", "-30%"] }}
                      transition={{
                        duration: 1.7,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute left-0 h-3 w-full rounded-full bg-orange-300 shadow-[0_0_8px_#fb923c]"
                    />
                  )}
                </div>

                <ArchUnit
                  unit={SUBSYSTEMS.interrupts}
                  isSelected={selectedId === "interrupts"}
                  isHovered={hoveredId === "interrupts"}
                  boardHovered={boardHovered}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                />
              </div>

              {/* Storage & Addressing */}
              <div
                className="flex flex-col justify-between gap-3 rounded-2xl border border-orange-400/15 bg-[#121628]/70 p-3.5"
                style={{ transformStyle: "preserve-3d" }}
              >
                <span className="font-mono text-[9px] font-black tracking-[2px] text-orange-300">
                  STORAGE &amp; ADDRESSING
                </span>

                <ArchUnit
                  unit={SUBSYSTEMS.registers}
                  isSelected={selectedId === "registers"}
                  isHovered={hoveredId === "registers"}
                  boardHovered={boardHovered}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                >
                  <div className="mt-3 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
                    {["B", "C", "D", "E", "H", "L"].map((r) => (
                      <div
                        key={r}
                        className="rounded border border-slate-800 bg-slate-950/80 px-1.5 py-1 text-center"
                      >
                        <span className="text-slate-500">{r}:</span>
                        <span className="ml-1 font-bold text-orange-300">
                          {toHex(registers[r])}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-1.5 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                    <div className="rounded border border-slate-800 bg-slate-950/80 px-2 py-1 text-center">
                      <span className="text-slate-500">SP:</span>
                      <span className="ml-1 font-bold text-cyan-300">
                        {toHex(SP, 4)}
                      </span>
                    </div>
                    <div className="rounded border border-slate-800 bg-slate-950/80 px-2 py-1 text-center">
                      <span className="text-slate-500">PC:</span>
                      <span className="ml-1 font-bold text-purple-300">
                        {toHex(PC, 4)}
                      </span>
                    </div>
                  </div>
                </ArchUnit>

                <div className="relative mx-auto flex h-5 w-1 overflow-hidden rounded-full bg-slate-800">
                  {busActive && (
                    <motion.span
                      animate={{ top: ["-30%", "120%"] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute left-0 h-3 w-full rounded-full bg-emerald-300 shadow-[0_0_8px_#34d399]"
                    />
                  )}
                </div>

                <ArchUnit
                  unit={SUBSYSTEMS.busBuffer}
                  isSelected={selectedId === "busBuffer"}
                  isHovered={hoveredId === "busBuffer"}
                  boardHovered={boardHovered}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                />
              </div>
            </div>

            {/* Bottom System Bus */}
            <motion.div
              animate={{ z: boardHovered ? 16 : 0 }}
              transition={{ duration: 0.65, ease: SMOOTH_EASE }}
              className="relative mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-purple-400/25 bg-purple-950/25 px-4 py-3 text-[11px]"
            >
              <span className="font-bold tracking-wider text-purple-300">
                EXTERNAL SYSTEM BUS · A15–A8 (ADDR) &amp; AD7–AD0 (MUX)
              </span>
              <span className="font-mono text-slate-300">
                PC: {toHex(PC, 4)}H · SP: {toHex(SP, 4)}H
              </span>
            </motion.div>

            {/* Bottom IC Package Edge Pins */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2.5 left-8 right-8 flex justify-between"
            >
              {Array.from({ length: 14 }).map((_, i) => (
                <motion.span
                  key={`pin-b-${i}`}
                  animate={
                    busActive ? { opacity: [0.4, 1, 0.4] } : { opacity: 0.45 }
                  }
                  transition={{
                    duration: 1.8,
                    delay: (13 - i) * 0.1,
                    repeat: Infinity,
                  }}
                  className="h-2.5 w-2 rounded-b-sm bg-purple-400/80 shadow-[0_0_8px_rgba(192,132,252,0.4)]"
                />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Architectural Inspector */}
        <div className="xl:col-span-4">
          <Tilt3DCard
            accent={activeUnit.accent}
            maxTilt={7}
            className="h-full rounded-3xl border border-slate-800 bg-gradient-to-br from-[#141E33] to-[#0B111E] shadow-2xl"
            innerClassName="flex flex-col justify-between p-6"
          >
            <div>
              <div
                className="flex items-center justify-between gap-2"
                style={{ transform: "translateZ(16px)" }}
              >
                <span
                  className={`rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-widest ${activeStyle.badge}`}
                >
                  {activeUnit.zone.toUpperCase()}
                </span>
                <span className="text-[10px] font-semibold text-slate-500">
                  {hoveredId ? "HOVER INSPECT" : "SELECTED"}
                </span>
              </div>

              <div
                className="mt-5 flex items-center gap-3.5"
                style={{ transform: "translateZ(22px)" }}
              >
                <div className={`rounded-2xl border p-3.5 ${activeStyle.badge}`}>
                  <ActiveIcon size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-white">
                    {activeUnit.title}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {activeUnit.subtitle}
                  </p>
                </div>
              </div>

              <p
                className="mt-5 text-sm leading-7 text-slate-300"
                style={{ transform: "translateZ(14px)" }}
              >
                {activeUnit.description}
              </p>

              <div
                className="mt-5 space-y-3 rounded-2xl border border-slate-800 bg-slate-950/75 p-4 text-xs"
                style={{ transform: "translateZ(16px)" }}
              >
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Architecture</span>
                  <span className="font-mono font-bold text-cyan-300">
                    {activeUnit.width}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Bus Path</span>
                  <span className="text-right font-semibold text-purple-300">
                    {activeUnit.bus}
                  </span>
                </div>
                <div className="border-t border-slate-800 pt-3">
                  <span className="text-[10px] font-bold tracking-wider text-slate-500">
                    HARDWARE SIGNAL LINES
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activeUnit.signals.map((sig) => (
                      <span
                        key={sig}
                        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[10px] font-bold text-slate-200"
                      >
                        {sig}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live CPU Snapshot */}
            <div
              className="mt-6 border-t border-slate-800 pt-5"
              style={{ transform: "translateZ(18px)" }}
            >
              <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400">
                <Box size={14} className="text-cyan-400" />
                LIVE CPU SNAPSHOT
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 text-center">
                  <div className="text-[10px] text-slate-500">ACC (A)</div>
                  <div className="mt-1 font-bold text-cyan-300">
                    {toHex(registers.A)}H
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 text-center">
                  <div className="text-[10px] text-slate-500">HL PAIR</div>
                  <div className="mt-1 font-bold text-purple-300">
                    {toHex(registers.H)}
                    {toHex(registers.L)}H
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 text-center">
                  <div className="text-[10px] text-slate-500">CARRY</div>
                  <div className="mt-1 font-bold text-emerald-300">
                    {flags.CY}
                  </div>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>
    </motion.div>
  );
}

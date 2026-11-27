
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  StepForward,
  RotateCcw,
  Flag,
  HardDrive,
  Sliders,
  Activity,
  Sparkles,
  ArrowRight,
  Terminal,
  Loader2,
} from "lucide-react";

import {
  createSession,
  updateRegisters,
  loadProgram,
  executeStep,
} from "../../services/cpuApi";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const DEFAULT_CPU_STATE = {
  registers: {
    A: 0x00,
    B: 0x00,
    C: 0x00,
    D: 0x00,
    E: 0x00,
    H: 0x20,
    L: 0x50,
  },
  PC: 0x2000,
  SP: 0xfffe,
  flags: {
    S: 0,
    Z: 0,
    AC: 0,
    P: 0,
    CY: 0,
  },
  memory: {},
};

/*
  Backend-supported instruction demo.

  2000H  80H  ADD B
  2001H  A0H  ANA B
  2002H  A8H  XRA B
  2003H  B0H  ORA B
  2004H  90H  SUB B
  2005H  04H  INR B
  2006H  05H  DCR B
  2007H  76H  HLT
*/

const SAMPLE_PROGRAM = [
  0x80,
  0xa0,
  0xa8,
  0xb0,
  0x90,
  0x04,
  0x05,
  0x76,
];

const SAMPLE_REGISTERS = {
  A: 0x25,
  B: 0x14,
  C: 0x0f,
  D: 0x40,
  E: 0x0c,
  H: 0x20,
  L: 0x50,
};

const toHex = (val, len = 2) =>
  ((Number(val) || 0) & (len === 4 ? 0xffff : 0xff))
    .toString(16)
    .toUpperCase()
    .padStart(len, "0");

const toBin = (val) =>
  ((Number(val) || 0) & 0xff).toString(2).padStart(8, "0");

const normalizeFlags = (flags = {}) => ({
  S: Number(flags.S ?? 0),
  Z: Number(flags.Z ?? 0),
  AC: Number(flags.AC ?? 0),
  P: Number(flags.P ?? 0),
  CY: Number(flags.CY ?? 0),
});

const normalizeCPU = (cpu = {}, previousMemory = {}) => ({
  ...DEFAULT_CPU_STATE,
  ...cpu,

  registers: {
    ...DEFAULT_CPU_STATE.registers,
    ...(cpu.registers || {}),
  },

  flags: normalizeFlags(cpu.flags),

  PC: Number(cpu.PC ?? DEFAULT_CPU_STATE.PC),
  SP: Number(cpu.SP ?? DEFAULT_CPU_STATE.SP),

  // Preserve memory when backend response does not include it.
  memory: {
    ...previousMemory,
    ...(cpu.memory || {}),
  },
});

/* ============================================================================
   INSTRUCTION DECODER - FRONTEND DISPLAY ONLY
   Actual execution is handled by the Python backend.
============================================================================ */

const INSTRUCTION_INFO = {
  0x80: {
    mnemonic: "ADD B",
    bytes: 1,
    tStates: "4T",
    activePath: ["REG_A", "REG_B", "ALU", "FLAGS"],
    detail: "Add Register B to Accumulator A. All five arithmetic flags are updated.",
    category: "ARITHMETIC",
  },
  0x90: {
    mnemonic: "SUB B",
    bytes: 1,
    tStates: "4T",
    activePath: ["REG_A", "REG_B", "ALU", "FLAGS"],
    detail: "Subtract Register B from Accumulator A. Carry flag indicates borrow.",
    category: "ARITHMETIC",
  },
  0xa0: {
    mnemonic: "ANA B",
    bytes: 1,
    tStates: "4T",
    activePath: ["REG_A", "REG_B", "ALU", "FLAGS"],
    detail: "Perform bitwise AND between Accumulator A and Register B.",
    category: "LOGICAL",
  },
  0xa8: {
    mnemonic: "XRA B",
    bytes: 1,
    tStates: "4T",
    activePath: ["REG_A", "REG_B", "ALU", "FLAGS"],
    detail: "Perform bitwise XOR between Accumulator A and Register B.",
    category: "LOGICAL",
  },
  0xb0: {
    mnemonic: "ORA B",
    bytes: 1,
    tStates: "4T",
    activePath: ["REG_A", "REG_B", "ALU", "FLAGS"],
    detail: "Perform bitwise OR between Accumulator A and Register B.",
    category: "LOGICAL",
  },
  0x04: {
    mnemonic: "INR B",
    bytes: 1,
    tStates: "5T",
    activePath: ["REG_B", "ALU", "FLAGS"],
    detail: "Increment Register B by one. Carry flag remains unchanged.",
    category: "ARITHMETIC",
  },
  0x05: {
    mnemonic: "DCR B",
    bytes: 1,
    tStates: "5T",
    activePath: ["REG_B", "ALU", "FLAGS"],
    detail: "Decrement Register B by one. Carry flag remains unchanged.",
    category: "ARITHMETIC",
  },
  0x76: {
    mnemonic: "HLT",
    bytes: 1,
    tStates: "7T",
    activePath: ["PC", "MEM"],
    detail: "Halt the processor. Execution stops until the CPU is reset.",
    category: "CONTROL",
  },
};

function decodeAtPC(memory, pc) {
  const opcode = memory[pc] ?? 0x00;

  return (
    INSTRUCTION_INFO[opcode] || {
      mnemonic: `DB ${toHex(opcode)}H`,
      bytes: 1,
      tStates: "4T",
      activePath: ["PC", "MEM"],
      detail: "Unknown or unsupported instruction byte.",
      category: "UNKNOWN",
    }
  );
}

/* ============================================================================
   MAIN INSTRUCTION WORKBENCH
============================================================================ */

export default function MicroprocessorWorkbench({
  cpuState,
  setCpuState,
}) {
  const [fallbackState, setFallbackState] = useState(DEFAULT_CPU_STATE);

  const [activeTab, setActiveTab] = useState("exec");
  const [halted, setHalted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [traceLog, setTraceLog] = useState([
    "8085 VIRTUAL LAB · Ready to load sample program.",
  ]);

  const [memBase, setMemBase] = useState(0x2000);
  const [selectedAddr, setSelectedAddr] = useState(0x2000);

  const activeCpuState = normalizeCPU(cpuState ?? fallbackState);

  const registers = activeCpuState.registers;
  const flags = activeCpuState.flags;
  const memory = activeCpuState.memory || {};

  const currentPC = activeCpuState.PC;

  const currentInstr = useMemo(
    () => decodeAtPC(memory, currentPC),
    [memory, currentPC]
  );

  const pushLog = (message) => {
    setTraceLog((prev) => [message, ...prev.slice(0, 7)]);
  };

  /* ------------------------------------------------------------------------
     UPDATE SHARED CPU STATE
  ------------------------------------------------------------------------ */

  const applyCPUUpdate = (updater) => {
    if (typeof setCpuState === "function") {
      setCpuState((prev) => updater(normalizeCPU(prev || DEFAULT_CPU_STATE)));
    } else {
      setFallbackState((prev) =>
        updater(normalizeCPU(prev || DEFAULT_CPU_STATE))
      );
    }
  };

  const applyBackendResponse = (response) => {
  const backendCPU = response?.cpu_state || response;

  if (!backendCPU?.registers) {
    throw new Error(
      "Backend response does not contain CPU registers."
    );
  }

  let normalized;

  applyCPUUpdate((prev) => {
    normalized = normalizeCPU(backendCPU, prev.memory);

    return {
      ...prev,
      ...normalized,

      registers: {
        ...prev.registers,
        ...normalized.registers,
      },

      flags: normalized.flags,
      PC: normalized.PC,
      SP: normalized.SP,

      memory: normalized.memory,
    };
  });

  return normalizeCPU(backendCPU, activeCpuState.memory);
};

  /* ------------------------------------------------------------------------
     LOAD SAMPLE PROGRAM
  ------------------------------------------------------------------------ */

  const loadProgramAndReset = async () => {
    if (loading) return;

    try {
      setLoading(true);

      await createSession();

      setTraceLog(["INITIALIZING 8085 CPU · LOADING SAMPLE PROGRAM..."]);

      // First synchronize initial registers.
      await updateRegisters(
        SAMPLE_REGISTERS,
        0x2000,
        0xfffe
      );

      // Then load the program.
      // loadProgram resets memory and the execution runner.
      const response = await loadProgram(
        SAMPLE_PROGRAM,
        "2000H"
      );

      const backendCPU = applyBackendResponse(response);

      // Local memory representation for the instruction display.
      const programMemory = {};

      SAMPLE_PROGRAM.forEach((byte, index) => {
        programMemory[0x2000 + index] = byte;
      });

      applyCPUUpdate((prev) => ({
        ...prev,
        ...backendCPU,
        registers: {
          ...prev.registers,
          ...backendCPU.registers,
        },
        flags: backendCPU.flags,
        PC: backendCPU.PC,
        SP: backendCPU.SP,
        memory: {
          ...programMemory,
        },
      }));

      setHalted(false);
      setMemBase(0x2000);
      setSelectedAddr(0x2000);

      setTraceLog([
        "PROGRAM LOADED · 2000H–2007H · BACKEND READY",
        "INITIAL REGISTERS · A=25H · B=14H",
        "NEXT INSTRUCTION · ADD B · OPCODE 80H",
      ]);
    } catch (error) {
      pushLog(`LOAD ERROR · ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------------
     EXECUTE ONE REAL BACKEND INSTRUCTION
  ------------------------------------------------------------------------ */

  const stepOneInstruction = async () => {
    if (halted || loading) return;

    try {
      setLoading(true);

      await createSession();

      const pc = currentPC;
      const opcode = memory[pc] ?? 0x00;
      const instruction = decodeAtPC(memory, pc);

      if (!INSTRUCTION_INFO[opcode]) {
        throw new Error(
          `Unsupported demo opcode ${toHex(opcode)}H at ${toHex(pc, 4)}H. Reload the sample program.`
        );
      }

      setTraceLog((prev) => [
        `FETCH · ${toHex(pc, 4)}H · OPCODE ${toHex(opcode)}H · ${instruction.mnemonic}`,
        ...prev.slice(0, 7),
      ]);

      // Python backend fetches, decodes and executes the instruction.
      const response = await executeStep();

      const backendCPU = applyBackendResponse(response);

      const execution = response?.execution || {};

      const didHalt =
        response?.halted === true ||
        execution?.halted === true ||
        instruction.mnemonic === "HLT";

      setHalted(didHalt);

      const nextPC = backendCPU.PC;

      const a = backendCPU.registers.A;
      const b = backendCPU.registers.B;

      const flagText = `S=${backendCPU.flags.S} Z=${backendCPU.flags.Z} AC=${backendCPU.flags.AC} P=${backendCPU.flags.P} CY=${backendCPU.flags.CY}`;

      let resultMessage;

      if (instruction.mnemonic === "HLT") {
        resultMessage = `${toHex(pc, 4)}H · HLT · PROCESSOR HALTED`;
      } else {
        resultMessage =
          `${toHex(pc, 4)}H · ${instruction.mnemonic} · ` +
          `A=${toHex(a)}H · B=${toHex(b)}H · PC=${toHex(nextPC, 4)}H · ${flagText}`;
      }

      pushLog(resultMessage);

      if (didHalt) {
        pushLog("EXECUTION COMPLETE · HLT DETECTED");
      }
    } catch (error) {
      setTraceLog((prev) => [
        `EXECUTION ERROR · ${error.message}`,
        ...prev.slice(0, 7),
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------------
     REGISTER BIT EDITING
     Updates backend register state. This resets the backend runner history.
  ------------------------------------------------------------------------ */

  const toggleBit = async (regKey, bitPos) => {
    if (loading) return;

    const nextValue =
      ((registers[regKey] ?? 0) ^ (1 << bitPos)) & 0xff;

    const nextRegisters = {
      ...registers,
      [regKey]: nextValue,
    };

    try {
      setLoading(true);
      await createSession();

      const response = await updateRegisters(
        nextRegisters,
        currentPC,
        activeCpuState.SP
      );

      const backendCPU = applyBackendResponse(response);

      setHalted(false);

      pushLog(
        `REGISTER EDIT · ${regKey} = ${toHex(backendCPU.registers[regKey])}H · BACKEND SYNCHRONIZED`
      );
    } catch (error) {
      pushLog(`REGISTER UPDATE ERROR · ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------------
     MANUAL FLAG OVERRIDE
     Educational visual control only; does not modify backend CPU flags.
  ------------------------------------------------------------------------ */

  const toggleFlag = (flagKey) => {
    if (loading) return;

    applyCPUUpdate((prev) => {
      const currentFlags = normalizeFlags(prev.flags);

      return {
        ...prev,
        flags: {
          ...currentFlags,
          [flagKey]: currentFlags[flagKey] ? 0 : 1,
        },
      };
    });

    pushLog(
      `MANUAL FLAG OVERRIDE · ${flagKey} · LOCAL VISUAL TEST ONLY`
    );
  };

  /* ------------------------------------------------------------------------
     MEMORY DISPLAY
  ------------------------------------------------------------------------ */

  const memoryWindow = Array.from({ length: 16 }, (_, index) => ({
    addr: (memBase + index) & 0xffff,
    val: memory[(memBase + index) & 0xffff] ?? 0x00,
  }));

  const isNodeActive = (nodeId) =>
    currentInstr.activePath.includes(nodeId);

  /* ==========================================================================
     RENDER
  ========================================================================== */

  return (
    <div className="mx-auto max-w-[1560px] space-y-6 p-5 md:p-8">

      {/* HEADER */}

      <header className="flex flex-col justify-between gap-4 rounded-3xl border border-cyan-400/20 bg-gradient-to-r from-[#0C1B2F] via-[#0B1221] to-[#140E27] p-6 lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[2px] text-cyan-300">
            <Activity size={12} />
            8085 INTERACTIVE CONSOLE
          </div>

          <h1 className="mt-3 text-3xl font-black tracking-tight text-white md:text-4xl">
            Microprocessor{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-purple-400 bg-clip-text text-transparent">
              Step Workbench
            </span>
          </h1>

          <p className="mt-2 text-xs text-slate-400">
            Real instruction execution · Python CPU backend · Live register updates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            type="button"
            disabled={loading}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={loadProgramAndReset}
            className="inline-flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-500/15 px-4 py-2.5 font-mono text-xs font-bold text-purple-200 transition hover:bg-purple-500/25 disabled:opacity-40"
          >
            <Sparkles size={14} />
            LOAD ADD DEMO
          </motion.button>

          <motion.button
            type="button"
            disabled={halted || loading}
            whileHover={halted || loading ? undefined : { scale: 1.03 }}
            whileTap={halted || loading ? undefined : { scale: 0.97 }}
            onClick={stepOneInstruction}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 font-mono text-xs font-black text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <StepForward size={15} />
            )}
            {loading ? "EXECUTING..." : `STEP (${currentInstr.tStates})`}
          </motion.button>

          <button
            type="button"
            disabled={loading}
            onClick={loadProgramAndReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#070C16] px-3.5 py-2.5 font-mono text-xs font-bold text-slate-300 transition hover:border-rose-400/40 hover:text-rose-300 disabled:opacity-40"
          >
            <RotateCcw size={14} />
            RESET
          </button>
        </div>
      </header>

      {/* BACKEND STATUS */}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/5 px-4 py-3 font-mono text-[10px]">
        <span className="flex items-center gap-2 text-emerald-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          PYTHON 8085 ENGINE · INSTRUCTION EXECUTION MODE
        </span>

        <span className={halted ? "text-amber-300" : "text-slate-400"}>
          {halted
            ? "CPU HALTED · RELOAD TO EXECUTE AGAIN"
            : `PC: ${toHex(currentPC, 4)}H`}
        </span>
      </div>

      {/* TABS */}

      <div className="flex flex-wrap gap-2">
        {[
          { id: "exec", label: "Datapath & Execution", icon: Play },
          { id: "regs", label: "Registers & DIP Bits", icon: Sliders },
          { id: "flags", label: "PSW Flags", icon: Flag },
          { id: "mem", label: "Memory Window", icon: HardDrive },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 font-mono text-xs font-bold transition ${
                active
                  ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.14)]"
                  : "border-slate-800 bg-[#0A101E] text-slate-400 hover:border-slate-700 hover:text-white"
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">

        {/* ==================================================================
            EXECUTION TAB
        ================================================================== */}

        {activeTab === "exec" && (
          <motion.section
            key="exec"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: SMOOTH_EASE }}
            className="grid grid-cols-1 gap-6 xl:grid-cols-12"
          >
            <div className="space-y-5 rounded-3xl border border-slate-800 bg-[#080E1B] p-6 xl:col-span-7">

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4 font-mono">
                <div>
                  <span className="text-[10px] font-bold tracking-[2px] text-cyan-400">
                    NEXT INSTRUCTION AT {toHex(currentPC, 4)}H
                  </span>

                  <h2 className="mt-1 text-2xl font-black text-white">
                    {currentInstr.mnemonic}
                  </h2>
                </div>

                <span className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
                  {halted
                    ? "HALTED"
                    : `${currentInstr.bytes}B · ${currentInstr.tStates}`}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-lg border border-purple-400/20 bg-purple-500/10 px-3 py-1 font-mono text-[10px] font-bold text-purple-300">
                  {currentInstr.category}
                </span>

                <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-[10px] text-slate-400">
                  OPCODE {toHex(memory[currentPC] ?? 0)}H
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-400">
                {currentInstr.detail}
              </p>

              {/* CPU COMPONENT CARDS */}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  {
                    id: "PC",
                    title: "PROGRAM COUNTER",
                    value: `${toHex(currentPC, 4)}H`,
                    sub: "16-Bit Pointer",
                  },
                  {
                    id: "REG_A",
                    title: "ACCUMULATOR (A)",
                    value: `${toHex(registers.A)}H`,
                    sub: `DEC ${registers.A}`,
                  },
                  {
                    id: "REG_B",
                    title: "REGISTER B",
                    value: `${toHex(registers.B)}H`,
                    sub: `DEC ${registers.B}`,
                  },
                  {
                    id: "ALU",
                    title: "8-BIT ALU",
                    value: currentInstr.mnemonic.split(" ")[0],
                    sub: "Arithmetic / Logic",
                  },
                  {
                    id: "FLAGS",
                    title: "PSW FLAGS",
                    value: `S${flags.S} Z${flags.Z} C${flags.CY}`,
                    sub: `AC=${flags.AC} P=${flags.P}`,
                  },
                  {
                    id: "MEM",
                    title: "STACK POINTER",
                    value: `${toHex(activeCpuState.SP, 4)}H`,
                    sub: "16-Bit Stack",
                  },
                ].map((block) => {
                  const lit = isNodeActive(block.id);

                  return (
                    <div
                      key={block.id}
                      className={`rounded-2xl border p-4 font-mono transition-all ${
                        lit
                          ? "border-cyan-400 bg-cyan-400/15 shadow-[0_0_24px_rgba(34,211,238,0.18)]"
                          : "border-slate-800 bg-[#0C1324]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-slate-400">
                          {block.title}
                        </span>

                        <span
                          className={`h-2 w-2 rounded-full ${
                            lit
                              ? "bg-cyan-300 shadow-[0_0_8px_#22d3ee]"
                              : "bg-slate-800"
                          }`}
                        />
                      </div>

                      <div className="mt-2 break-all text-xl font-black text-white">
                        {block.value}
                      </div>

                      <div className="mt-0.5 text-[10px] text-slate-500">
                        {block.sub}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* PROGRAM BYTES */}

              <div className="rounded-2xl border border-slate-800 bg-[#060A13] p-4">
                <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                  <span>PROGRAM BYTES (2000H – 2007H)</span>
                  <span>PC = {toHex(currentPC, 4)}H</span>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {Array.from({ length: 8 }, (_, index) => {
                    const addr = 0x2000 + index;
                    const isPC = currentPC === addr;

                    return (
                      <div
                        key={addr}
                        className={`rounded-xl border p-2 text-center font-mono ${
                          isPC
                            ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                            : "border-slate-800 bg-[#0B1221] text-slate-300"
                        }`}
                      >
                        <span className="block text-[9px] text-slate-500">
                          {toHex(addr, 4)}
                        </span>

                        <span className="mt-0.5 block text-sm font-black">
                          {toHex(memory[addr] ?? 0)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* INSTRUCTION SEQUENCE */}

              <div className="rounded-2xl border border-slate-800 bg-[#060A13] p-4">
                <div className="mb-3 font-mono text-[10px] font-bold tracking-widest text-slate-400">
                  SAMPLE INSTRUCTION SEQUENCE
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    "ADD B",
                    "ANA B",
                    "XRA B",
                    "ORA B",
                    "SUB B",
                    "INR B",
                    "DCR B",
                    "HLT",
                  ].map((name, index) => {
                    const active = currentPC === 0x2000 + index;
                    const completed = currentPC > 0x2000 + index || halted;

                    return (
                      <span
                        key={name}
                        className={`rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-bold ${
                          active
                            ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                            : completed
                              ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                              : "border-slate-800 bg-slate-900 text-slate-500"
                        }`}
                      >
                        {name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* EXECUTION LOG */}

            <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-[#080E1B] p-6 xl:col-span-5">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-purple-300">
                  <Terminal size={15} />
                  EXECUTION TRACE LOG
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  Records actual instruction execution returned by the Python backend.
                </p>

                <div className="mt-4 space-y-2 font-mono text-xs">
                  {traceLog.map((entry, index) => (
                    <div
                      key={`${entry}-${index}`}
                      className={`flex items-start gap-2 rounded-xl border p-3 ${
                        index === 0
                          ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-200"
                          : "border-slate-800/80 bg-[#060A13] text-slate-400"
                      }`}
                    >
                      <ArrowRight
                        size={13}
                        className="mt-0.5 shrink-0 text-cyan-400"
                      />

                      <span className="break-words">{entry}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-800 bg-[#060A13] p-4 font-mono text-[11px] text-slate-400">
                <div className="flex justify-between gap-2">
                  <span>BINARY (A):</span>
                  <span className="font-bold text-cyan-300">
                    {toBin(registers.A)}
                  </span>
                </div>

                <div className="mt-1.5 flex justify-between gap-2">
                  <span>BINARY (B):</span>
                  <span className="font-bold text-purple-300">
                    {toBin(registers.B)}
                  </span>
                </div>

                <div className="mt-1.5 flex justify-between gap-2">
                  <span>PC:</span>
                  <span className="font-bold text-emerald-300">
                    {toHex(currentPC, 4)}H
                  </span>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* ==================================================================
            REGISTERS TAB
        ================================================================== */}

        {activeTab === "regs" && (
          <motion.section
            key="regs"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: SMOOTH_EASE }}
            className="space-y-4"
          >
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/5 p-4 font-mono text-[10px] text-cyan-200">
              REGISTER EDITOR · Click any bit to toggle it. Changes synchronize
              with the backend and reset the current execution runner.
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {["A", "B", "C", "D", "E", "H", "L"].map((key) => {
                const value = registers[key] ?? 0;

                return (
                  <div
                    key={key}
                    className="rounded-3xl border border-slate-800 bg-[#090F1D] p-5"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-xl font-black text-cyan-300">
                        REG {key}
                      </span>

                      <span className="text-lg font-black text-white">
                        {toHex(value)}H{" "}
                        <span className="text-xs font-normal text-slate-500">
                          ({value})
                        </span>
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-8 gap-1">
                      {toBin(value)
                        .split("")
                        .map((bit, index) => {
                          const bitPos = 7 - index;
                          const on = bit === "1";

                          return (
                            <button
                              key={bitPos}
                              type="button"
                              disabled={loading}
                              onClick={() => toggleBit(key, bitPos)}
                              className={`rounded-lg border py-2 font-mono text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                on
                                  ? "border-cyan-400/60 bg-cyan-400/20 text-cyan-200"
                                  : "border-slate-800 bg-[#060A13] text-slate-500"
                              }`}
                            >
                              <span className="block text-[8px] opacity-70">
                                D{bitPos}
                              </span>
                              {bit}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  label: "PROGRAM COUNTER",
                  value: toHex(currentPC, 4),
                },
                {
                  label: "STACK POINTER",
                  value: toHex(activeCpuState.SP, 4),
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-800 bg-[#090F1D] p-5 font-mono"
                >
                  <div className="text-[10px] text-slate-500">
                    {item.label}
                  </div>

                  <div className="mt-2 text-3xl font-black text-white">
                    {item.value}H
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* ==================================================================
            FLAGS TAB
        ================================================================== */}

        {activeTab === "flags" && (
          <motion.section
            key="flags"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: SMOOTH_EASE }}
            className="space-y-4"
          >
            <div className="rounded-2xl border border-amber-400/20 bg-amber-500/5 p-4 font-mono text-[10px] text-amber-200">
              FLAG VALUES ARE UPDATED BY BACKEND INSTRUCTIONS. Manual toggles
              below are local educational overrides only.
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {[
                { key: "S", label: "Sign (D7)" },
                { key: "Z", label: "Zero (D6)" },
                { key: "AC", label: "Aux Carry (D4)" },
                { key: "P", label: "Parity (D2)" },
                { key: "CY", label: "Carry (D0)" },
              ].map((flag) => {
                const high = flags[flag.key] === 1;

                return (
                  <button
                    key={flag.key}
                    type="button"
                    disabled={loading}
                    onClick={() => toggleFlag(flag.key)}
                    className={`rounded-3xl border p-5 text-left font-mono transition disabled:opacity-50 ${
                      high
                        ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                        : "border-slate-800 bg-[#090F1D] text-slate-400"
                    }`}
                  >
                    <div className="text-xs text-slate-500">
                      {flag.label}
                    </div>

                    <div className="mt-2 text-3xl font-black text-white">
                      {flag.key}
                    </div>

                    <div className="mt-2 text-xs font-bold">
                      {high ? "ASSERTED (1)" : "CLEARED (0)"}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* ==================================================================
            MEMORY TAB
        ================================================================== */}

        {activeTab === "mem" && (
          <motion.section
            key="mem"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: SMOOTH_EASE }}
            className="space-y-4 rounded-3xl border border-slate-800 bg-[#090F1D] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="font-bold text-purple-300">
                WINDOW {toHex(memBase, 4)}H – {toHex(memBase + 15, 4)}H
              </span>

              <div className="flex gap-2">
                {[0x2000].map((base) => (
                  <button
                    key={base}
                    type="button"
                    onClick={() => setMemBase(base)}
                    className={`rounded-lg border px-3 py-1 font-bold ${
                      memBase === base
                        ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                        : "border-slate-800 bg-[#060A13] text-slate-400"
                    }`}
                  >
                    {toHex(base, 4)}H
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {memoryWindow.map(({ addr, val }) => (
                <button
                  key={addr}
                  type="button"
                  onClick={() => setSelectedAddr(addr)}
                  className={`rounded-2xl border p-4 text-left font-mono transition ${
                    selectedAddr === addr
                      ? "border-cyan-400 bg-cyan-400/15"
                      : "border-slate-800 bg-[#060A13] hover:border-slate-700"
                  }`}
                >
                  <span className="block text-[10px] text-slate-500">
                    {toHex(addr, 4)}H
                  </span>

                  <span className="mt-1 block text-2xl font-black text-white">
                    {toHex(val)}H
                  </span>

                  {addr >= 0x2000 && addr < 0x2008 && (
                    <span className="mt-1 block text-[9px] text-cyan-300">
                      {INSTRUCTION_INFO[val]?.mnemonic || "INSTRUCTION"}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#060A13] p-4 font-mono text-xs">
              <span className="text-slate-500">SELECTED ADDRESS: </span>
              <span className="font-bold text-cyan-300">
                {toHex(selectedAddr, 4)}H
              </span>
              <span className="ml-3 text-slate-500">VALUE: </span>
              <span className="font-bold text-white">
                {toHex(memory[selectedAddr] ?? 0)}H
              </span>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* FOOTER NOTE */}

      <div className="rounded-2xl border border-slate-800 bg-[#080E1B] p-4 font-mono text-[10px] leading-relaxed text-slate-500">
        <span className="font-bold text-cyan-300">EXECUTION NOTE:</span>{" "}
        STEP executes one complete 8085 instruction through the Python
        backend. It does not represent an individual T-state or internal
        micro-operation. The sample program is loaded into backend memory at
        2000H and uses the currently supported instruction decoder.
      </div>
    </div>
  );
}

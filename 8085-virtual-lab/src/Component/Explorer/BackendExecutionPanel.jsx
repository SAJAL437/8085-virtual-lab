
import { useEffect, useState } from "react";

import {
  createSession,
  updateRegisters,
  loadProgram,
  executeStep,
  runProgram,
  resetCPU,
  getCPUState,
  getExecutionHistory,
} from "../../services/cpuApi";

import {
  Play,
  StepForward,
  RotateCcw,
  Download,
  Cpu,
  AlertCircle,
  CheckCircle2,
  Loader2,
  History,
} from "lucide-react";

const PROGRAMS = [
  {
    name: "ADD B",
    description: "Add register B to accumulator A.",
    opcode: "80H",
    bytes: [0x80, 0x76],
    registers: { A: 0x25, B: 0x14, C: 0x00 },
  },
  {
    name: "ANA B",
    description: "Perform bitwise AND between A and B.",
    opcode: "A0H",
    bytes: [0xa0, 0x76],
    registers: { A: 0x3c, B: 0x0f, C: 0x00 },
  },
  {
    name: "SUB C",
    description: "Subtract register C from accumulator A.",
    opcode: "91H",
    bytes: [0x91, 0x76],
    registers: { A: 0x10, B: 0x00, C: 0x25 },
  },
];

function toHex(value, digits = 2) {
  const number = Number(value ?? 0);

  return `${number
    .toString(16)
    .toUpperCase()
    .padStart(digits, "0")}H`;
}

function inputHex(value) {
  return Number(value ?? 0)
    .toString(16)
    .toUpperCase()
    .padStart(2, "0");
}

function parseHexInput(value) {
  const cleaned = String(value)
    .trim()
    .toUpperCase()
    .replace(/^0X/, "")
    .replace(/H$/, "");

  if (!/^[0-9A-F]{1,2}$/.test(cleaned)) {
    throw new Error(
      "Enter a valid hexadecimal value between 00H and FFH."
    );
  }

  const number = parseInt(cleaned, 16);

  if (number < 0 || number > 255) {
    throw new Error("Register value must be between 00H and FFH.");
  }

  return number;
}

function getActualCPUState(data) {
  if (!data) return null;

  const state =
    data.cpu_state ||
    data.state ||
    data.result?.cpu_state ||
    data.result?.state ||
    data;

  if (!state.registers || !state.flags) {
    return null;
  }

  return state;
}

function StatusBadge({ status }) {
  const connected = status === "connected";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
        connected
          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
          : "border-red-400/30 bg-red-400/10 text-red-300"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          connected ? "bg-emerald-400" : "bg-red-400"
        }`}
      />

      {connected ? "BACKEND CONNECTED" : "BACKEND DISCONNECTED"}
    </span>
  );
}

export default function BackendExecutionPanel({
  cpuState,
  setCpuState,
  backendStatus,
  backendError,
}) {
  const [selectedProgram, setSelectedProgram] = useState(0);

  const [inputRegisters, setInputRegisters] = useState({
    A: inputHex(PROGRAMS[0].registers.A),
    B: inputHex(PROGRAMS[0].registers.B),
    C: inputHex(PROGRAMS[0].registers.C),
  });

  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [programLoaded, setProgramLoaded] = useState(false);
  const [halted, setHalted] = useState(false);

  const program = PROGRAMS[selectedProgram];

  const refreshCPU = async () => {
    const data = await getCPUState();
    const actualState = getActualCPUState(data);

    if (actualState && typeof setCpuState === "function") {
      setCpuState((previous) => ({
        ...previous,
        ...actualState,

        registers: {
          ...previous?.registers,
          ...actualState.registers,
        },

        flags: {
          ...previous?.flags,
          ...actualState.flags,
        },

        memory: {
          ...previous?.memory,
          ...(actualState.memory || {}),
        },
      }));
    }

    setHalted(Boolean(data.halted ?? data.cpu_state?.halted));

    return data;
  };

  const refreshHistory = async () => {
    const data = await getExecutionHistory();

    const records =
      data.history ||
      data.execution_history ||
      data.records ||
      [];

    setHistory(Array.isArray(records) ? records : []);
  };

  useEffect(() => {
    if (backendStatus !== "connected") return;

    let active = true;

    const initialize = async () => {
      try {
        await createSession();

        const data = await getCPUState();
        const actualState = getActualCPUState(data);

        if (!active) return;

        if (actualState && typeof setCpuState === "function") {
          setCpuState((previous) => ({
            ...previous,
            ...actualState,

            registers: {
              ...previous?.registers,
              ...actualState.registers,
            },

            flags: {
              ...previous?.flags,
              ...actualState.flags,
            },

            memory: {
              ...previous?.memory,
              ...(actualState.memory || {}),
            },
          }));
        }

        await refreshHistory();
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to initialize CPU.");
        }
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, [backendStatus]);

  const handleProgramSelect = (index) => {
    const selected = PROGRAMS[index];

    setSelectedProgram(index);

    setInputRegisters({
      A: inputHex(selected.registers.A),
      B: inputHex(selected.registers.B),
      C: inputHex(selected.registers.C),
    });

    setProgramLoaded(false);
    setHalted(false);
    setMessage("");
    setError("");
  };

  const handleRegisterChange = (register, value) => {
    const cleaned = value
      .toUpperCase()
      .replace(/[^0-9A-FH]/g, "")
      .slice(0, 3);

    setInputRegisters((previous) => ({
      ...previous,
      [register]: cleaned,
    }));

    setProgramLoaded(false);
    setMessage("");
    setError("");
  };

  const handleLoadProgram = async () => {
    if (backendStatus !== "connected") {
      setError("Backend is not connected. Start Flask server first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const initialRegisters = {
        A: parseHexInput(inputRegisters.A),
        B: parseHexInput(inputRegisters.B),
        C: parseHexInput(inputRegisters.C),
      };

      await createSession();

      // Reset previous CPU execution and memory.
      await resetCPU();

      // Load user-entered initial register values.
      await updateRegisters(initialRegisters, 0x2000);

      // Load actual machine-code program.
      await loadProgram(program.bytes, "2000H");

      await refreshCPU();
      await refreshHistory();

      setProgramLoaded(true);
      setHalted(false);

      setMessage(
        `${program.name} loaded successfully with custom register values.`
      );
    } catch (err) {
      setError(err.message || "Unable to load program.");
      setProgramLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteStep = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (!programLoaded) {
        throw new Error("Load a program before executing an instruction.");
      }

      if (halted) {
        throw new Error("CPU has halted. Load a new program first.");
      }

      const result = await executeStep();

      await refreshCPU();
      await refreshHistory();

      const instruction =
        result.instruction ||
        result.execution?.instruction ||
        "Instruction executed";

      setHalted(
        Boolean(result.halted ?? result.cpu_state?.halted)
      );

      setMessage(`${instruction} executed successfully.`);
    } catch (err) {
      setError(err.message || "Instruction execution failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleRunProgram = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (!programLoaded) {
        throw new Error("Load a program before running it.");
      }

      if (halted) {
        throw new Error("CPU has already halted. Load a new program first.");
      }

      const result = await runProgram(1000);

      await refreshCPU();
      await refreshHistory();

      const stopped = Boolean(
        result.halted ?? result.cpu_state?.halted
      );

      setHalted(stopped);

      setMessage(
        `Program execution completed. ${
          result.steps_executed ?? result.total_steps ?? "Execution"
        } step(s) processed.`
      );
    } catch (err) {
      setError(err.message || "Program execution failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetCPU = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await createSession();
      await resetCPU();

      await refreshCPU();
      await refreshHistory();

      setProgramLoaded(false);
      setHalted(false);

      setMessage("CPU and memory have been reset successfully.");
    } catch (err) {
      setError(err.message || "CPU reset failed.");
    } finally {
      setLoading(false);
    }
  };

  const registers = cpuState?.registers || {};
  const flags = cpuState?.flags || {};

  const registerNames = ["A", "B", "C", "D", "E", "H", "L"];

  return (
    <section className="space-y-5 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#0D1628] via-[#101A31] to-[#0A101E] p-5 shadow-2xl md:p-6">

      {/* Panel Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-black tracking-[2px] text-cyan-400">
            <Cpu size={15} />
            REAL CPU EXECUTION
          </div>

          <h2 className="mt-2 text-2xl font-black text-white">
            Backend Execution Console
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Execute actual 8085 machine instructions using the Python CPU engine.
          </p>
        </div>

        <StatusBadge status={backendStatus} />
      </div>

      {backendError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {backendError}
        </div>
      )}

      {/* Program Selection */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {PROGRAMS.map((item, index) => (
          <button
            key={item.name}
            type="button"
            disabled={loading}
            onClick={() => handleProgramSelect(index)}
            className={`rounded-2xl border p-4 text-left transition-all ${
              selectedProgram === index
                ? "border-cyan-400/50 bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.1)]"
                : "border-slate-800 bg-[#080F1D] hover:border-slate-600"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-lg font-black text-white">
                {item.name}
              </span>

              <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-xs text-cyan-300">
                {item.opcode}
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              {item.description}
            </p>

            <p className="mt-3 font-mono text-xs text-emerald-300">
              Machine code: {item.bytes.map((byte) => toHex(byte)).join(" ")}
            </p>
          </button>
        ))}
      </div>

      {/* Editable Initial Registers */}
      <div className="rounded-2xl border border-cyan-400/20 bg-[#080F1D] p-4">
        <div className="mb-4">
          <h3 className="text-sm font-black tracking-wider text-white">
            INITIAL REGISTER VALUES
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Edit A, B and C before loading the selected program.
            Values are hexadecimal (00H–FFH).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {["A", "B", "C"].map((register) => (
            <label key={register} className="block">
              <span className="mb-2 block text-xs font-bold text-cyan-300">
                REGISTER {register}
              </span>

              <div className="flex items-center rounded-xl border border-slate-700 bg-[#060B15] px-3 transition focus-within:border-cyan-400">
                <input
                  type="text"
                  maxLength={3}
                  value={inputRegisters[register]}
                  disabled={loading}
                  onChange={(event) =>
                    handleRegisterChange(register, event.target.value)
                  }
                  placeholder="00"
                  className="w-full bg-transparent py-3 font-mono text-lg font-black text-white outline-none"
                />

                <span className="text-xs font-bold text-slate-500">
                  HEX
                </span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Machine Code */}
      <div className="rounded-2xl border border-slate-800 bg-[#060B15] p-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400">
          <Download size={14} className="text-purple-400" />
          MACHINE CODE · MEMORY START ADDRESS: 2000H
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {program.bytes.map((byte, index) => (
            <div
              key={`${byte}-${index}`}
              className="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 font-mono text-sm font-black text-cyan-300"
            >
              {toHex(byte)}
            </div>
          ))}
        </div>

        <p className="mt-3 text-xs text-slate-500">
          The final 76H byte is HLT. It stops the program after the selected instruction executes.
        </p>
      </div>

      {/* Execution Controls */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loading || backendStatus !== "connected"}
          onClick={handleLoadProgram}
          className="inline-flex items-center gap-2 rounded-xl bg-purple-400 px-4 py-3 text-sm font-black text-slate-950 transition hover:bg-purple-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Download size={16} />
          )}
          Load Program
        </button>

        <button
          type="button"
          disabled={
            loading ||
            !programLoaded ||
            halted ||
            backendStatus !== "connected"
          }
          onClick={handleExecuteStep}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <StepForward size={16} />
          Execute Step
        </button>

        <button
          type="button"
          disabled={
            loading ||
            !programLoaded ||
            halted ||
            backendStatus !== "connected"
          }
          onClick={handleRunProgram}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm font-black text-emerald-300 transition hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Play size={16} />
          Run Program
        </button>

        <button
          type="button"
          disabled={loading || backendStatus !== "connected"}
          onClick={handleResetCPU}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-3 text-sm font-bold text-slate-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={16} />
          Reset CPU
        </button>
      </div>

      {/* Status Message */}
      {message && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-300">
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          {message}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Live Register State */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Cpu size={16} className="text-cyan-400" />

          <h3 className="text-sm font-black tracking-wider text-white">
            LIVE CPU REGISTERS
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {registerNames.map((name) => (
            <div
              key={name}
              className="rounded-xl border border-slate-800 bg-[#080F1D] p-3"
            >
              <p className="text-[10px] font-bold tracking-wider text-slate-500">
                REGISTER {name}
              </p>

              <p className="mt-1 font-mono text-xl font-black text-cyan-300">
                {toHex(registers[name])}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* PC, SP and Flags */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-[#080F1D] p-4">
          <p className="text-xs font-bold tracking-wider text-slate-500">
            PROGRAM COUNTER / STACK POINTER
          </p>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-500">PC</p>

              <p className="mt-1 font-mono text-xl font-black text-purple-300">
                {toHex(cpuState?.PC, 4)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">SP</p>

              <p className="mt-1 font-mono text-xl font-black text-purple-300">
                {toHex(cpuState?.SP, 4)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#080F1D] p-4">
          <p className="text-xs font-bold tracking-wider text-slate-500">
            STATUS FLAGS
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {["S", "Z", "AC", "P", "CY"].map((flag) => (
              <div
                key={flag}
                className={`rounded-lg border px-3 py-2 font-mono text-xs font-black ${
                  flags[flag] === 1
                    ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                    : "border-slate-700 bg-slate-900 text-slate-500"
                }`}
              >
                {flag}={flags[flag] ?? 0}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Execution History */}
      <div className="rounded-2xl border border-slate-800 bg-[#080F1D] p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History size={16} className="text-purple-400" />

            <h3 className="text-sm font-black tracking-wider text-white">
              EXECUTION HISTORY
            </h3>
          </div>

          <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-400">
            {history.length} RECORDS
          </span>
        </div>

        {history.length === 0 ? (
          <p className="py-5 text-center text-sm text-slate-500">
            No instructions executed yet. Load a program to begin.
          </p>
        ) : (
          <div className="max-h-64 space-y-2 overflow-y-auto">
            {history.map((record, index) => (
              <div
                key={record.id ?? index}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#060B15] px-3 py-3"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-cyan-300">
                    {record.instruction ||
                      record.decoded?.instruction ||
                      record.opcode_hex ||
                      `STEP ${index + 1}`}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Opcode: {record.opcode_hex || "—"}
                  </p>
                </div>

                <span className="font-mono text-xs text-slate-400">
                  {record.execution?.result !== undefined
                    ? `Result: ${toHex(record.execution.result)}`
                    : record.result !== undefined
                      ? `Result: ${toHex(record.result)}`
                      : `#${index + 1}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Halt State */}
      <div
        className={`rounded-xl border p-3 text-sm font-bold ${
          halted
            ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
            : "border-slate-800 bg-[#080F1D] text-slate-400"
        }`}
      >
        CPU STATUS:{" "}
        {halted
          ? "HALTED (HLT)"
          : programLoaded
            ? "PROGRAM LOADED / READY"
            : "IDLE"}
      </div>
    </section>
  );
}

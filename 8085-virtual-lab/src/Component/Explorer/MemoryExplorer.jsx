import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  HardDrive,
  Edit3,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Compass,
  Search,
} from "lucide-react";

import Tilt3DCard from "../dashboard/Tilt3DCard";

import {
  createSession,
  getMemory,
  writeMemory,
  updateRegisters,
  loadProgram,
} from "../../services/cpuApi";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const OPCODE_HINTS = {
  0x3e: "MVI A, d8",
  0x06: "MVI B, d8",
  0x0e: "MVI C, d8",
  0x80: "ADD B",
  0x81: "ADD C",
  0x90: "SUB B",
  0xa0: "ANA B",
  0xb0: "ORA B",
  0xa8: "XRA B",
  0x32: "STA addr",
  0x3a: "LDA addr",
  0xc3: "JMP addr",
  0x76: "HLT",
  0x00: "NOP",
};

const QUICK_PAGES = [
  { label: "2000H · Code", base: 0x2000 },
  { label: "2050H · Data", base: 0x2050 },
  { label: "FFF0H · Stack", base: 0xfff0 },
];

const toHex = (value, length = 2) => {
  const mask = length === 4 ? 0xffff : 0xff;

  return (value & mask).toString(16).toUpperCase().padStart(length, "0");
};

const parseMemoryNumber = (value) => {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const cleaned = value.trim().toUpperCase();

    if (!cleaned) return NaN;

    if (cleaned.endsWith("H")) {
      return parseInt(cleaned.slice(0, -1), 16);
    }

    if (cleaned.startsWith("0X")) {
      return parseInt(cleaned.slice(2), 16);
    }

    return parseInt(cleaned, 10);
  }

  return NaN;
};

const normalizeMemory = (response, startAddress) => {
  const raw = response?.memory ?? response;
  const result = {};

  if (Array.isArray(raw)) {
    raw.forEach((item, index) => {
      if (typeof item === "object" && item !== null) {
        const address = parseMemoryNumber(
          item.address ?? item.addr ?? startAddress + index,
        );

        const value = parseMemoryNumber(item.value ?? item.data ?? item.byte);

        if (
          Number.isInteger(address) &&
          Number.isInteger(value) &&
          address >= 0 &&
          address <= 0xffff
        ) {
          result[address] = value & 0xff;
        }
      } else {
        const value = parseMemoryNumber(item);

        if (Number.isInteger(value)) {
          result[startAddress + index] = value & 0xff;
        }
      }
    });

    return result;
  }

  if (raw && typeof raw === "object") {
    Object.entries(raw).forEach(([key, item]) => {
      const address = parseMemoryNumber(key);

      const value =
        typeof item === "object" && item !== null
          ? parseMemoryNumber(item.value ?? item.data ?? item.byte)
          : parseMemoryNumber(item);

      if (
        Number.isInteger(address) &&
        Number.isInteger(value) &&
        address >= 0 &&
        address <= 0xffff
      ) {
        result[address] = value & 0xff;
      }
    });
  }

  return result;
};

export default function MemoryExplorer({ cpuState, setCpuState }) {
  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const memory = cpuState?.memory || {};

  const [baseAddress, setBaseAddress] = useState(0x2000);
  const [selectedAddr, setSelectedAddr] = useState(0x2000);
  const [jumpInput, setJumpInput] = useState("2000");
  const [editHex, setEditHex] = useState(toHex(memory[0x2000] ?? 0));

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // --------------------------------------------------
  // BACKEND MEMORY FETCH
  // --------------------------------------------------

  const refreshMemory = async (address = baseAddress) => {
    try {
      const response = await getMemory(`${toHex(address, 4)}H`, 16);

      const updatedMemory = normalizeMemory(response, address);

      setCpuState((prev) => ({
        ...prev,
        memory: {
          ...(prev.memory || {}),
          ...updatedMemory,
        },
      }));

      return updatedMemory;
    } catch (err) {
      setError(err.message || "Unable to fetch memory.");
      throw err;
    }
  };

  // --------------------------------------------------
  // INITIAL MEMORY LOAD + PAGE CHANGE
  // --------------------------------------------------

  useEffect(() => {
    let active = true;

    const fetchMemory = async () => {
      try {
        setLoading(true);
        setError("");

        await createSession();

        const response = await getMemory(`${toHex(baseAddress, 4)}H`, 16);

        if (!active) return;

        const updatedMemory = normalizeMemory(response, baseAddress);

        setCpuState((prev) => ({
          ...prev,
          memory: {
            ...(prev.memory || {}),
            ...updatedMemory,
          },
        }));
      } catch (err) {
        if (active) {
          setError(err.message || "Backend memory connection failed.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchMemory();

    return () => {
      active = false;
    };
  }, [baseAddress, setCpuState]);

  // Keep the editor synchronized with the selected memory byte.
  useEffect(() => {
    setEditHex(toHex(memory[selectedAddr] ?? 0));
  }, [selectedAddr, memory[selectedAddr]]);

  // --------------------------------------------------
  // MEMORY WINDOW
  // --------------------------------------------------

  const cells = Array.from(
    { length: 16 },
    (_, index) => (baseAddress + index) & 0xffff,
  );

  const selectedByte = memory[selectedAddr] ?? 0x00;

  // --------------------------------------------------
  // 64 KB MEMORY REGION MAP
  // --------------------------------------------------

  const segments = Array.from({ length: 16 }, (_, index) => {
    const segStart = index * 0x1000;
    const segEnd = segStart + 0x0fff;

    const hasNonZero = Object.entries(memory).some(([addrKey, byteVal]) => {
      const address = Number(addrKey);

      return address >= segStart && address <= segEnd && (byteVal ?? 0) !== 0;
    });

    return {
      idx: index,
      segStart,
      hasNonZero,
    };
  });

  // --------------------------------------------------
  // SELECT MEMORY CELL
  // --------------------------------------------------

  const handleSelectCell = (address) => {
    setSelectedAddr(address);
    setEditHex(toHex(memory[address] ?? 0));
  };

  // --------------------------------------------------
  // PAGE NAVIGATION
  // --------------------------------------------------

  const stepPage = (deltaBytes) => {
    const nextBase = (baseAddress + deltaBytes + 0x10000) & 0xfff0;

    setBaseAddress(nextBase);
    setJumpInput(toHex(nextBase, 4));
    handleSelectCell(nextBase);
  };

  // --------------------------------------------------
  // JUMP TO ADDRESS
  // --------------------------------------------------

  const handleJump = (event) => {
    event.preventDefault();

    const cleaned = jumpInput.trim();

    if (!/^[0-9a-fA-F]{1,4}$/.test(cleaned)) {
      setError("Enter a valid hexadecimal address.");
      return;
    }

    const address = parseInt(cleaned, 16);
    const aligned = address & 0xfff0;

    setError("");
    setMessage("");

    setBaseAddress(aligned);
    setJumpInput(toHex(address, 4));
    handleSelectCell(address);
  };

  // --------------------------------------------------
  // WRITE BYTE TO BACKEND MEMORY
  // --------------------------------------------------

  const handleSaveByte = async (event) => {
    event.preventDefault();

    const cleaned = editHex.trim();

    if (!/^[0-9a-fA-F]{1,2}$/.test(cleaned)) {
      setError("Enter a valid hexadecimal byte between 00H and FFH.");
      return;
    }

    const byteValue = parseInt(cleaned, 16);

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await createSession();

      await writeMemory(`${toHex(selectedAddr, 4)}H`, byteValue);

      await refreshMemory(baseAddress);

      setEditHex(toHex(byteValue));

      setMessage(
        `Memory ${toHex(selectedAddr, 4)}H updated to ${toHex(byteValue)}H.`,
      );
    } catch (err) {
      setError(err.message || "Memory write failed.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // LOAD SAMPLE PROGRAM INTO BACKEND
  // --------------------------------------------------

  const loadSampleProgram = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      await createSession();

      // Initial CPU register values.
      const registerResponse = await updateRegisters(
        {
          A: 0x25,
          B: 0x14,
        },
        0x2000,
      );

      // Program:
      // 2000H -> 80H -> ADD B
      // 2001H -> 76H -> HLT

      await loadProgram([0x80, 0x76], "2000H");

      // Separate data byte for memory inspection.
      await writeMemory("2050H", 0x39);

      setCpuState((prev) => ({
        ...prev,

        registers: {
          ...(prev.registers || {}),
          ...(registerResponse.cpu_state?.registers || {}),
          A: 0x25,
          B: 0x14,
        },

        PC: 0x2000,

        // Backend memory was cleared by loadProgram.
        memory: {
          [0x2000]: 0x80,
          [0x2001]: 0x76,
          [0x2050]: 0x39,
        },
      }));

      setBaseAddress(0x2000);
      setJumpInput("2000");
      setSelectedAddr(0x2000);
      setEditHex("80");

      setMessage("Sample program loaded: ADD B followed by HLT. A=25H, B=14H.");
    } catch (err) {
      setError(err.message || "Unable to load sample program.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // ZERO SELECTED MEMORY BYTE
  // --------------------------------------------------

  const handleZeroByte = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      await createSession();

      await writeMemory(`${toHex(selectedAddr, 4)}H`, 0x00);

      await refreshMemory(baseAddress);

      setEditHex("00");

      setMessage(`Memory ${toHex(selectedAddr, 4)}H cleared successfully.`);
    } catch (err) {
      setError(err.message || "Unable to clear memory byte.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.65,
        ease: SMOOTH_EASE,
      }}
      className="mx-auto max-w-[1550px] space-y-8 p-5 md:p-8"
    >
      {/* HERO HEADER */}

      <section className="relative overflow-hidden rounded-3xl border border-purple-400/25 bg-gradient-to-br from-[#12162E] via-[#0B1120] to-[#081929] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-purple-500/10 blur-[100px]" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[2px] text-purple-300">
              <Compass size={13} />
              64 KB ADDRESS SPACE · 0000H – FFFFH
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white md:text-5xl">
              Memory{" "}
              <span className="bg-gradient-to-r from-purple-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                Address Explorer
              </span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              Scrub across 4 KB address regions, step through 16-byte
              paragraphs, inspect decoded 8085 opcodes, and write custom hex
              bytes directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: loading ? 1 : 1.03 }}
              whileTap={{ scale: loading ? 1 : 0.97 }}
              disabled={loading}
              onClick={loadSampleProgram}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-4 py-2.5 font-mono text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles size={14} />
              {loading ? "PLEASE WAIT..." : "LOAD SAMPLE PROGRAM"}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: loading ? 1 : 1.03 }}
              whileTap={{ scale: loading ? 1 : 0.97 }}
              disabled={loading}
              onClick={handleZeroByte}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 font-mono text-xs font-bold text-rose-300 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={14} />
              ZERO BYTE
            </motion.button>
          </div>
        </div>

        {/* MEMORY REGION MAP */}

        <div className="relative z-10 mt-6 rounded-2xl border border-slate-800/90 bg-[#060A13]/90 p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
            <span className="font-bold tracking-widest text-cyan-300">
              64 KB REGION MAP (4 KB SECTORS)
            </span>

            <span className="text-slate-500">
              CURRENT CURSOR: <strong>{toHex(selectedAddr, 4)}H</strong>
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 lg:grid-cols-16">
            {segments.map(({ idx, segStart, hasNonZero }) => {
              const isCurrentSector = (baseAddress & 0xf000) === segStart;

              return (
                <button
                  key={segStart}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setBaseAddress(segStart);
                    setJumpInput(toHex(segStart, 4));
                    handleSelectCell(segStart);
                  }}
                  title={`Jump to ${toHex(segStart, 4)}H`}
                  className={`flex flex-col items-center rounded-lg border py-1.5 font-mono text-[10px] transition disabled:opacity-50 ${
                    isCurrentSector
                      ? "border-cyan-400 bg-cyan-400/20 font-black text-cyan-200"
                      : hasNonZero
                        ? "border-purple-400/40 bg-purple-500/15 font-bold text-purple-200 hover:border-cyan-400/50"
                        : "border-slate-800/80 bg-slate-900/50 text-slate-500 hover:border-slate-700 hover:text-slate-300"
                  }`}
                >
                  <span>{idx.toString(16).toUpperCase()}000</span>

                  <span
                    className={`mt-1 h-1 w-3 rounded-full ${
                      hasNonZero ? "bg-emerald-400" : "bg-slate-800"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* BACKEND STATUS */}

      {(message || error || loading) && (
        <div
          className={`rounded-xl border px-4 py-3 font-mono text-xs ${
            error
              ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {loading ? "COMMUNICATING WITH 8085 MEMORY..." : error || message}
        </div>
      )}

      {/* NAVIGATION AND ADDRESS SEARCH */}

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0B1221] p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => stepPage(-0x10)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs font-bold text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:opacity-50"
          >
            <ChevronLeft size={14} />
            -10H
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => stepPage(0x10)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs font-bold text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:opacity-50"
          >
            +10H
            <ChevronRight size={14} />
          </button>

          <div className="mx-1 hidden h-5 w-px bg-slate-800 sm:block" />

          {QUICK_PAGES.map((page) => (
            <button
              key={page.label}
              type="button"
              disabled={loading}
              onClick={() => {
                setBaseAddress(page.base);
                setJumpInput(toHex(page.base, 4));
                handleSelectCell(page.base);
              }}
              className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-bold transition disabled:opacity-50 ${
                baseAddress === page.base
                  ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-300"
                  : "border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white"
              }`}
            >
              {page.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleJump} className="flex items-center gap-2">
          <div className="relative flex items-center">
            <Search
              size={13}
              className="pointer-events-none absolute left-3 text-slate-500"
            />

            <input
              type="text"
              maxLength={4}
              value={jumpInput}
              disabled={loading}
              onChange={(event) =>
                setJumpInput(event.target.value.replace(/[^0-9a-fA-F]/g, ""))
              }
              placeholder="2000"
              aria-label="Jump to hex address"
              className="w-28 rounded-xl border border-slate-800 bg-[#060A13] py-2 pl-8 pr-3 font-mono text-xs font-bold uppercase text-cyan-300 outline-none transition focus:border-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl border border-purple-400/35 bg-purple-500/15 px-4 py-2 font-mono text-xs font-bold text-purple-200 transition hover:bg-purple-500/25 disabled:opacity-50"
          >
            SEEK HEX
          </button>
        </form>
      </section>

      {/* MEMORY GRID AND BYTE INSPECTOR */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* MEMORY GRID */}

        <div className="rounded-3xl border border-slate-800 bg-[#0A101E] p-6 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="flex items-center gap-2 font-bold text-cyan-300">
              <HardDrive size={15} />
              WINDOW: {toHex(baseAddress, 4)}H –{" "}
              {toHex((baseAddress + 15) & 0xffff, 4)}H
            </span>

            <span className="text-[11px] text-slate-500">
              16 ADDRESSABLE BYTES
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {cells.map((address) => {
              const value = memory[address] ?? 0x00;
              const isSelected = selectedAddr === address;
              const hasData = value !== 0x00;
              const hint = OPCODE_HINTS[value];

              return (
                <motion.button
                  key={address}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSelectCell(address)}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{
                    duration: 0.35,
                    ease: SMOOTH_EASE,
                  }}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition disabled:opacity-60 ${
                    isSelected
                      ? "border-cyan-400 bg-cyan-400/15 shadow-[0_0_24px_rgba(34,211,238,0.16)]"
                      : hasData
                        ? "border-purple-400/30 bg-[#121B30] hover:border-cyan-400/40"
                        : "border-slate-800/90 bg-[#080D18] hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-slate-400">{toHex(address, 4)}H</span>

                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        hasData ? "bg-emerald-400" : "bg-slate-800"
                      }`}
                    />
                  </div>

                  <div
                    className={`mt-2 font-mono text-2xl font-black ${
                      isSelected
                        ? "text-cyan-300"
                        : hasData
                          ? "text-white"
                          : "text-slate-600"
                    }`}
                  >
                    {toHex(value)}
                  </div>

                  <div className="mt-1.5 truncate font-mono text-[10px] text-purple-300/90">
                    {hint || "RAW BYTE"}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* BYTE INSPECTOR */}

        <Tilt3DCard
          accent="purple"
          maxTilt={6}
          className="rounded-3xl border border-purple-400/25 bg-gradient-to-b from-[#131B30] to-[#080C17] shadow-2xl"
          innerClassName="p-6"
        >
          <div style={{ transform: "translateZ(16px)" }}>
            <span className="font-mono text-[10px] font-bold tracking-[2px] text-purple-300">
              SELECTED CELL INSPECTOR
            </span>

            <div className="mt-1 flex items-baseline justify-between gap-2">
              <h2 className="font-mono text-3xl font-black text-white">
                {toHex(selectedAddr, 4)}H
              </h2>

              <span className="rounded-lg border border-purple-400/25 bg-purple-500/10 px-2.5 py-1 font-mono text-[11px] font-bold text-purple-200">
                {OPCODE_HINTS[selectedByte] || "DATA BYTE"}
              </span>
            </div>
          </div>

          {/* BYTE DETAILS */}

          <div
            className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-slate-800 bg-[#060A12] p-4 font-mono"
            style={{ transform: "translateZ(14px)" }}
          >
            <div>
              <span className="text-[10px] text-slate-500">HEX BYTE</span>

              <p className="mt-0.5 text-xl font-black text-cyan-300">
                {toHex(selectedByte)}H
              </p>
            </div>

            <div>
              <span className="text-[10px] text-slate-500">DECIMAL</span>

              <p className="mt-0.5 text-xl font-black text-white">
                {selectedByte}
              </p>
            </div>

            <div className="col-span-2 border-t border-slate-800/90 pt-3">
              <span className="text-[10px] text-slate-500">BINARY (D7–D0)</span>

              <p className="mt-0.5 text-sm font-bold tracking-widest text-emerald-300">
                {selectedByte.toString(2).padStart(8, "0")}
              </p>
            </div>
          </div>

          {/* WRITE BYTE FORM */}

          <form
            onSubmit={handleSaveByte}
            className="mt-5 space-y-3"
            style={{ transform: "translateZ(18px)" }}
          >
            <label className="block font-mono text-xs text-slate-400">
              WRITE HEX VALUE (00–FF)
              <input
                type="text"
                maxLength={2}
                value={editHex}
                disabled={loading}
                onChange={(event) =>
                  setEditHex(event.target.value.replace(/[^0-9a-fA-F]/g, ""))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#060A12] px-4 py-3 font-mono text-sm font-bold uppercase text-cyan-300 outline-none transition focus:border-cyan-400 disabled:opacity-50"
              />
            </label>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 font-mono text-xs font-black tracking-wider text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.22)] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Edit3 size={15} />
              WRITE TO ADDRESS
            </motion.button>
          </form>
        </Tilt3DCard>
      </div>
    </motion.div>
  );
}

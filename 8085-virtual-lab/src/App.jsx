
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import LandingPage from "./LandingSection/LandingPage";

import Sidebar from "./Component/dashboard/Sidebar";
import DashboardHeader from "./Component/dashboard/DashboardHeader";
import Dashboard from "./Component/dashboard/Dasboard";

import Architecture3D from "./Architecture/Architecture3D";
import RegisterVisualizer from "./Architecture/RegisterVisualizer";
import FlagVisualizer from "./Architecture/FlagVisualizer";

import InstructionExplorer from "./Component/Explorer/InstructionExplorer";
import MemoryExplorer from "./Component/Explorer/MemoryExplorer";
import ExecutionVisualizer from "./Component/Explorer/ExecutionVisualizer";
import LearningCentre from "./Component/Explorer/LearningCentre";

import ArithmeticSimulator from "./Component/Simulator/ArithmeticSimulator";
import LogicalSimulator from "./Component/Simulator/LogicalSimulator";

import { createSession } from "./services/cpuApi";

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const INITIAL_CPU_STATE = {
  registers: {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    E: 0,
    H: 0,
    L: 0,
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

const normalizeCPUState = (
  backendCPU = {},
  previousState = INITIAL_CPU_STATE
) => ({
  ...previousState,
  ...backendCPU,

  registers: {
    ...previousState.registers,
    ...(backendCPU.registers || {}),
  },

  PC: backendCPU.PC ?? previousState.PC,
  SP: backendCPU.SP ?? previousState.SP,

  flags: {
    ...previousState.flags,
    ...(backendCPU.flags || {}),
  },

  memory: {
    ...previousState.memory,
    ...(backendCPU.memory || {}),
  },
});

export default function App() {
  const [showLanding, setShowLanding] = useState(true);

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [cpuState, setCpuState] = useState(INITIAL_CPU_STATE);

  const [backendStatus, setBackendStatus] = useState("connecting");
  const [backendError, setBackendError] = useState("");

  // Initialize shared CPU session.
  useEffect(() => {
    let isMounted = true;

    async function initializeCPU() {
      try {
        setBackendStatus("connecting");
        setBackendError("");

        const data = await createSession();

        if (!isMounted) return;

        const backendCPU = data.cpu_state || {};

        setCpuState((previous) =>
          normalizeCPUState(backendCPU, previous)
        );

        setBackendStatus("connected");
      } catch (error) {
        if (!isMounted) return;

        setBackendStatus("disconnected");
        setBackendError(
          error.message || "Unable to connect to Flask backend."
        );
      }
    }

    initializeCPU();

    return () => {
      isMounted = false;
    };
  }, []);

  // Navigate from landing page to existing dashboard.
  const enterDashboard = () => {
    setActivePage("Dashboard");
    setShowLanding(false);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // All existing modules receive the same CPU state.
  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <Dashboard
            embedded
            activePage={activePage}
            onNavigate={setActivePage}
          />
        );

      case "3D Architecture":
        return <Architecture3D cpuState={cpuState} />;

      case "Register Visualizer":
        return (
          <RegisterVisualizer
            cpuState={cpuState}
            setCpuState={setCpuState}
          />
        );

      case "Flag Visualizer":
        return (
          <FlagVisualizer
            cpuState={cpuState}
            setCpuState={setCpuState}
          />
        );

      case "Arithmetic Simulator":
        return (
          <ArithmeticSimulator
            cpuState={cpuState}
            setCpuState={setCpuState}
            backendStatus={backendStatus}
            backendError={backendError}
          />
        );

      case "Logical Simulator":
        return (
          <LogicalSimulator
            cpuState={cpuState}
            setCpuState={setCpuState}
            backendStatus={backendStatus}
            backendError={backendError}
          />
        );

      case "Instruction Explorer":
        return (
          <InstructionExplorer
            cpuState={cpuState}
            setCpuState={setCpuState}
          />
        );

      case "Memory Explorer":
        return (
          <MemoryExplorer
            cpuState={cpuState}
            setCpuState={setCpuState}
          />
        );

      case "Execution Visualizer":
        return (
          <ExecutionVisualizer
            cpuState={cpuState}
            setCpuState={setCpuState}
            backendStatus={backendStatus}
            backendError={backendError}
          />
        );

      case "Learning Centre":
        return <LearningCentre />;

      default:
        return (
          <Dashboard
            embedded
            activePage="Dashboard"
            onNavigate={setActivePage}
          />
        );
    }
  };

  // Show landing page before entering the lab.
  if (showLanding) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="landing-page"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.45 }}
        >
          <LandingPage onEnterDashboard={enterDashboard} />
        </motion.div>
      </AnimatePresence>
    );
  }

  // Existing dashboard application.
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#080D18] text-white">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-h-screen w-full lg:pl-64">
        <DashboardHeader
          activePage={activePage}
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* Backend Connection Indicator */}
        <div className="flex items-center justify-end px-6 py-2">
          <div
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              backendStatus === "connected"
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                : backendStatus === "connecting"
                  ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
                  : "border-red-400/30 bg-red-400/10 text-red-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendStatus === "connected"
                  ? "bg-emerald-400"
                  : backendStatus === "connecting"
                    ? "animate-pulse bg-amber-400"
                    : "bg-red-400"
              }`}
            />

            {backendStatus === "connected"
              ? "8085 CPU Connected"
              : backendStatus === "connecting"
                ? "Connecting to CPU..."
                : "Backend Disconnected"}
          </div>
        </div>

        {backendStatus === "disconnected" && (
          <p className="px-6 pb-3 text-right text-xs text-red-300">
            {backendError}
          </p>
        )}

        {/* Animated Page Rendering */}
        <div style={{ perspective: "1200px" }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 18, rotateX: -3 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -14, rotateX: 3 }}
              transition={{
                duration: 0.4,
                ease: SMOOTH_EASE,
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

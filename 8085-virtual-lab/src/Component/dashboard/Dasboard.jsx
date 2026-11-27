import { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Cpu,
  Calculator,
  Binary,
  Box,
  ArrowUpRight,
  Zap,
  BookOpen,
  CircuitBoard,
} from "lucide-react";

import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";
import StatCard from "./StatCard";
import OperationCard from "./OptionCard";
import ActivityPanel from "./Activitypanel";
import Tilt3DCard from "./Tilt3DCard";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

function ProcessorVisual() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 50, damping: 20, mass: 1.1 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20, mass: 1.1 });

  const tiltX = useTransform(springY, [-0.5, 0.5], [14, -14]);
  const tiltY = useTransform(springX, [-0.5, 0.5], [-14, 14]);

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.95, delay: 0.15, ease: SMOOTH_EASE }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex h-72 cursor-grab items-center justify-center active:cursor-grabbing md:h-[340px]"
      style={{ perspective: "1100px" }}
    >
      <motion.div
        style={{
          rotateX: tiltX,
          rotateY: tiltY,
          transformStyle: "preserve-3d",
        }}
        className="relative flex h-full w-full items-center justify-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="absolute h-64 w-64 rounded-full border border-dashed border-cyan-400/30 md:h-72 md:w-72"
          style={{ transform: "translateZ(-25px)" }}
        />

        <motion.div
          animate={{ rotateZ: -360 }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
          className="absolute h-56 w-56 rounded-full border border-purple-400/35 md:h-64 md:w-64"
          style={{ transform: "rotateX(68deg) rotateY(18deg)" }}
        />

        <motion.div
          animate={{ rotateZ: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute h-52 w-52 rounded-full border border-cyan-300/25 md:h-60 md:w-60"
          style={{ transform: "rotateX(68deg) rotateY(-22deg)" }}
        />

        <div className="absolute h-44 w-44 rounded-full bg-cyan-400/15 blur-3xl md:h-56 md:w-56" />

        <motion.div
          animate={{
            y: [0, -10, 0],
            rotateY: [0, 8, 0, -8, 0],
            rotateX: [0, -5, 0, 5, 0],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformStyle: "preserve-3d", z: 30 }}
          className="relative z-10 flex h-36 w-36 items-center justify-center rounded-3xl border-2 border-cyan-300/70 bg-gradient-to-br from-cyan-300/20 via-[#10243B] to-purple-500/25 shadow-[0_0_55px_rgba(34,211,238,0.28)] md:h-44 md:w-44"
        >
          <div className="absolute inset-3 rounded-2xl border border-cyan-300/30" />
          <div className="absolute inset-5 rounded-xl border border-purple-400/20" />

          <div
            className="relative flex flex-col items-center"
            style={{ transform: "translateZ(26px)" }}
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <Cpu
                size={52}
                className="text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.6)] md:h-16 md:w-16"
              />
            </motion.div>

            <span className="mt-3 font-mono text-lg font-black tracking-widest text-white">
              8085A
            </span>
            <span className="mt-1 text-[8px] tracking-[3px] text-cyan-300">
              MICROPROCESSOR
            </span>
          </div>

          {Array.from({ length: 8 }).map((_, i) => (
            <motion.span
              key={`top-${i}`}
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{
                duration: 1.8,
                delay: i * 0.15,
                repeat: Infinity,
              }}
              className="absolute h-2.5 w-2 rounded-sm bg-cyan-400/80 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
              style={{ left: `${9 + i * 11.5}%`, top: "-8px" }}
            />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.span
              key={`bottom-${i}`}
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{
                duration: 1.8,
                delay: (7 - i) * 0.15,
                repeat: Infinity,
              }}
              className="absolute h-2.5 w-2 rounded-sm bg-purple-400/80 shadow-[0_0_8px_rgba(192,132,252,0.5)]"
              style={{ left: `${9 + i * 11.5}%`, bottom: "-8px" }}
            />
          ))}
        </motion.div>

        <motion.div
          animate={{ y: [0, -10, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transform: "translateZ(60px)" }}
          className="absolute left-2 top-6 rounded-lg border border-cyan-400/25 bg-[#0B1424]/90 px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-300 shadow-lg"
        >
          MVI A, 3FH
        </motion.div>

        <motion.div
          animate={{ y: [0, 10, 0], opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ transform: "translateZ(50px)" }}
          className="absolute bottom-7 right-2 rounded-lg border border-purple-400/25 bg-[#151029]/90 px-2.5 py-1 font-mono text-[11px] font-bold text-purple-300 shadow-lg"
        >
          11001001 · ADD B
        </motion.div>

        <motion.div
          animate={{ y: [-8, 8, -8], opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
          style={{ transform: "translateZ(35px)" }}
          className="absolute right-6 top-10 font-mono text-[10px] text-emerald-300/80"
        >
          10101010
        </motion.div>

        <motion.div
          animate={{ y: [-15, 15, -15], x: [0, 10, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transform: "translateZ(45px)" }}
          className="absolute right-12 top-16 h-3 w-3 rounded-full bg-purple-400 shadow-[0_0_20px_#c084fc]"
        />

        <motion.div
          animate={{ y: [15, -15, 15], x: [0, -10, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transform: "translateZ(45px)" }}
          className="absolute bottom-12 left-10 h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_15px_#22d3ee]"
        />
      </motion.div>
    </motion.div>
  );
}

export default function Dashboard({
  onNavigate = () => {},
  activePage = "Dashboard",
  embedded = false,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const stats = [
    {
      title: "Processor Architecture",
      value: "8-Bit",
      description: "8-bit ALU and data processing architecture",
      icon: Cpu,
      accent: "cyan",
    },
    {
      title: "Address Bus",
      value: "16-Bit",
      description: "Supports 64 KB memory addressing",
      icon: Box,
      accent: "purple",
    },
    {
      title: "Data Bus",
      value: "8-Bit",
      description: "Transfers 8 bits of data at a time",
      icon: Binary,
      accent: "emerald",
    },
    {
      title: "Instruction Set",
      value: "74",
      description: "Commonly listed instruction count",
      icon: Zap,
      accent: "orange",
    },
  ];

  const learningCards = [
    {
      title: "3D Architecture",
      description: "Explore internal processor components and data paths.",
      icon: Box,
      page: "3D Architecture",
      accent: "cyan",
      iconClass: "text-cyan-300",
    },
    {
      title: "Register Visualizer",
      description: "Understand accumulator and general-purpose registers.",
      icon: Cpu,
      page: "Register Visualizer",
      accent: "purple",
      iconClass: "text-purple-300",
    },
    {
      title: "Instruction Explorer",
      description: "Study opcodes, operands and instruction execution.",
      icon: BookOpen,
      page: "Instruction Explorer",
      accent: "emerald",
      iconClass: "text-emerald-300",
    },
  ];

  const navigate = (page) => onNavigate(page);

  const content = (
    <div className="mx-auto w-full max-w-[1500px] space-y-10 p-5 md:p-8">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: SMOOTH_EASE }}
        className="relative overflow-hidden rounded-[28px] border border-cyan-400/20 bg-gradient-to-br from-[#10243B] via-[#101827] to-[#17112C] p-6 shadow-2xl md:p-10"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(34,211,238,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.4) 1px, transparent 1px)",
            backgroundSize: "35px 35px",
            maskImage: "linear-gradient(to bottom, black, transparent)",
          }}
        />

        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.22, 0.1] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-400 blur-[100px]"
        />

        <div className="relative z-10 grid items-center gap-6 lg:grid-cols-2">
          <div>
            <motion.span
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15, duration: 0.75, ease: SMOOTH_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-[10px] font-bold tracking-[2px] text-cyan-300"
            >
              <CircuitBoard size={14} />
              INTERACTIVE MICROPROCESSOR LAB
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.85, ease: SMOOTH_EASE }}
              className="mt-7 text-4xl font-black leading-tight md:text-6xl"
            >
              Explore the World of
              <span className="mt-2 block bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-400 bg-clip-text text-transparent">
                8085 Microprocessor
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.85, ease: SMOOTH_EASE }}
              className="mt-6 max-w-xl text-sm leading-7 text-slate-300 md:text-base"
            >
              Discover processor architecture, execute arithmetic and logical
              instructions, understand registers and flags, and explore the
              internal working of the Intel 8085 microprocessor through
              interactive simulations.
            </motion.p>

            <div className="mt-8 flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileHover={{
                  scale: 1.03,
                  y: -3,
                  transition: { duration: 0.55, ease: SMOOTH_EASE },
                }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.55, ease: SMOOTH_EASE }}
                onClick={() => navigate("Arithmetic Simulator")}
                className="group relative flex items-center gap-2 overflow-hidden rounded-xl bg-cyan-400 px-5 py-3.5 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.28)] transition-colors duration-500 ease-out hover:bg-cyan-300"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full" />
                <Calculator size={18} />
                Start Simulation
                <ArrowUpRight size={17} />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{
                  scale: 1.025,
                  y: -3,
                  transition: { duration: 0.55, ease: SMOOTH_EASE },
                }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.55, ease: SMOOTH_EASE }}
                onClick={() => navigate("3D Architecture")}
                className="flex items-center gap-2 rounded-xl border border-slate-500/50 bg-slate-900/60 px-5 py-3.5 text-sm font-semibold text-white transition-colors duration-500 ease-out hover:border-cyan-400/60 hover:bg-slate-800/80"
              >
                <Box size={18} />
                Explore Architecture
              </motion.button>
            </div>
          </div>

          <ProcessorVisual />
        </div>
      </motion.section>

      {/* Specifications */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: SMOOTH_EASE }}
          className="mb-5"
        >
          <p className="text-xs font-bold tracking-[2px] text-cyan-400">
            PROCESSOR OVERVIEW
          </p>
          <h2 className="mt-2 text-2xl font-black">Technical Specifications</h2>
          <p className="mt-2 text-sm text-slate-500">
            Key characteristics of the Intel 8085 microprocessor
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </section>

      {/* Simulation modules */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-bold tracking-[2px] text-purple-400">
            HANDS-ON EXPERIENCE
          </p>
          <h2 className="mt-2 text-2xl font-black">Simulation Modules</h2>
          <p className="mt-2 text-sm text-slate-500">
            Execute and understand 8085 instructions
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <OperationCard
            title="Arithmetic Operations"
            description="Perform 8-bit arithmetic operations and observe accumulator changes, carry generation and auxiliary carry."
            operations={["ADD", "SUB", "INR", "DCR"]}
            icon={Calculator}
            accent="cyan"
            onClick={() => navigate("Arithmetic Simulator")}
          />

          <OperationCard
            title="Logical Operations"
            description="Explore bitwise logical instructions and understand how the processor updates its flags."
            operations={["ANA", "ORA", "XRA", "CMP", "CMA"]}
            icon={Binary}
            accent="purple"
            onClick={() => navigate("Logical Simulator")}
          />
        </div>
      </section>

      {/* Learning cards */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-bold tracking-[2px] text-emerald-400">
            EXPLORE AND LEARN
          </p>
          <h2 className="mt-2 text-2xl font-black">Learning Resources</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {learningCards.map((item, index) => {
            const Icon = item.icon;

            return (
              <Tilt3DCard
                key={item.title}
                as="button"
                accent={item.accent}
                maxTilt={9}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.8,
                    delay: index * 0.12,
                    ease: SMOOTH_EASE,
                  },
                }}
                viewport={{ once: true, amount: 0.15 }}
                onClick={() => navigate(item.page)}
                className="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#151F32] to-[#0D1422] text-left shadow-xl transition-colors duration-700 ease-out hover:border-cyan-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50"
                innerClassName="p-6"
              >
                <div
                  className="flex items-center justify-between"
                  style={{ transform: "translateZ(24px)" }}
                >
                  <Icon size={27} className={item.iconClass} />
                  <ArrowUpRight
                    size={18}
                    className="text-slate-500 transition-all duration-700 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300"
                  />
                </div>
                <h3
                  className="mt-6 font-bold text-white"
                  style={{ transform: "translateZ(18px)" }}
                >
                  {item.title}
                </h3>
                <p
                  className="mt-2 text-sm leading-6 text-slate-400"
                  style={{ transform: "translateZ(12px)" }}
                >
                  {item.description}
                </p>
              </Tilt3DCard>
            );
          })}
        </div>
      </section>

      {/* Activity and project info */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ActivityPanel />
        </div>

        <Tilt3DCard
          accent="purple"
          maxTilt={8}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.8, ease: SMOOTH_EASE },
          }}
          viewport={{ once: true, amount: 0.15 }}
          className="rounded-2xl border border-purple-400/20 bg-gradient-to-br from-[#17132A] to-[#111827] shadow-xl transition-colors duration-700 ease-out hover:border-purple-400/40"
          innerClassName="p-6"
        >
          <div
            className="flex items-center gap-3"
            style={{ transform: "translateZ(22px)" }}
          >
            <div className="rounded-xl bg-purple-400/10 p-3 text-purple-300">
              <BookOpen size={23} />
            </div>
            <h3 className="text-lg font-bold">About This Project</h3>
          </div>

          <p
            className="mt-5 text-sm leading-7 text-slate-400"
            style={{ transform: "translateZ(14px)" }}
          >
            An educational platform for exploring Intel 8085 architecture,
            instruction-level operations and processor behavior using
            interactive simulations.
          </p>

          <div
            className="mt-6 space-y-4 border-t border-slate-800 pt-5 text-sm"
            style={{ transform: "translateZ(18px)" }}
          >
            <div className="flex justify-between">
              <span className="text-slate-500">Frontend</span>
              <span className="text-cyan-300">React</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Styling</span>
              <span className="text-cyan-300">Tailwind CSS</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Backend</span>
              <span className="text-emerald-300">Python Flask</span>
            </div>
          </div>
        </Tilt3DCard>
      </section>

      <footer className="border-t border-slate-800 py-7 text-center">
        <p className="text-xs text-slate-500">
          8085 Virtual Lab · Interactive Microprocessor Learning Platform
        </p>
      </footer>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#080D18] text-white">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-h-screen w-full lg:pl-64">
        <DashboardHeader
          activePage={activePage}
          onMenuClick={() => setSidebarOpen(true)}
        />
        {content}
      </main>
    </div>
  );
}
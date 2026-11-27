import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  Cpu,
  Layers3,
  CircuitBoard,
  Activity,
  Binary,
  MemoryStick,
  ShieldCheck,
  Zap,
  GraduationCap,
  Menu,
  X,
  Play,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Radio,
  Gauge,
  Terminal,
} from "lucide-react";

import chipImage from "../assets/images/chip_8085_isometric_1795770259570.jpg";
import coreImage from "../assets/images/silicon_core_sculpture_1795770761906.jpg";
import layersImage from "../assets/images/silicon_architecture_layers_1795770262008.jpg";
import waferImage from "../assets/images/microprocessor_wafer_macro_1795770260365.jpg";

const features = [
  {
    icon: Cpu,
    title: "3D Architecture",
    description:
      "Explore the internal architecture of the 8085 microprocessor through interactive 3D visualization.",
    color: "cyan",
    number: "01",
    tag: "SPATIAL CORE",
  },
  {
    icon: Activity,
    title: "Register Visualizer",
    description:
      "Understand registers, register pairs and their values through a dynamic visual interface.",
    color: "blue",
    number: "02",
    tag: "LIVE STATE",
  },
  {
    icon: Zap,
    title: "Arithmetic & Logical ALU",
    description:
      "Execute arithmetic and logical operations and observe real-time CPU results.",
    color: "purple",
    number: "03",
    tag: "8-BIT ENGINE",
  },
  {
    icon: Binary,
    title: "Instruction Explorer",
    description:
      "Load machine instructions and understand how the processor executes them.",
    color: "cyan",
    number: "04",
    tag: "OPCODE DECODE",
  },
  {
    icon: MemoryStick,
    title: "Memory Explorer",
    description:
      "Inspect memory locations, hexadecimal values and memory operations.",
    color: "blue",
    number: "05",
    tag: "64KB HEX MAP",
  },
  {
    icon: GraduationCap,
    title: "Learning Centre",
    description:
      "Strengthen your microprocessor knowledge through interactive learning and quizzes.",
    color: "purple",
    number: "06",
    tag: "GUIDED LABS",
  },
];

const technologies = [
  { name: "React", role: "Interactive UI", code: "UI.01" },
  { name: "Python", role: "Simulation Logic", code: "PY.02" },
  { name: "Flask", role: "Execution API", code: "API.03" },
  { name: "Three.js", role: "3D Geometry", code: "3D.04" },
  { name: "Tailwind CSS", role: "Design System", code: "CSS.05" },
  { name: "Motion", role: "3D Scroll Physics", code: "KIN.06" },
];

const hardwareViews = [
  {
    id: "core",
    label: "Suspended Core",
    subtitle: "3D Silicon Depth",
    title: "Translucent Core & Optical Bus Matrix",
    description:
      "Observe how the central arithmetic unit connects across high-density signal pathways in three-dimensional space.",
    image: coreImage,
    alt: "3D translucent microprocessor core",
    specs: [
      { label: "Data Width", value: "8-Bit Bus" },
      { label: "Address Space", value: "64 KB" },
      { label: "Architecture", value: "NMOS Silicon" },
    ],
  },
  {
    id: "layers",
    label: "Exploded Layers",
    subtitle: "Internal Stack",
    title: "Multi-Layer Silicon Architecture",
    description:
      "Peel apart the silicon substrate, interconnect buses, register arrays, and timing control layers.",
    image: layersImage,
    alt: "Exploded microprocessor architecture",
    specs: [
      { label: "Signal Planes", value: "5 Layers" },
      { label: "Control Unit", value: "Timing Sync" },
      { label: "Register Bank", value: "A – L Pairs" },
    ],
  },
  {
    id: "package",
    label: "40-Pin Package",
    subtitle: "DIP Hardware",
    title: "8085A Ceramic Pinout Geometry",
    description:
      "Inspect the iconic 40-pin dual in-line package with multiplexed address/data lines and hardware interrupts.",
    image: chipImage,
    alt: "8085A microprocessor chip",
    specs: [
      { label: "Pin Count", value: "40-Pin DIP" },
      { label: "Clock Input", value: "3–6 MHz" },
      { label: "Multiplexed", value: "AD0 – AD7" },
    ],
  },
  {
    id: "wafer",
    label: "Wafer Traces",
    subtitle: "Micro-Circuitry",
    title: "Precision Gold Bus Interconnects",
    description:
      "Zoom into micro-routed copper and gold trace pathways carrying clock pulses and status flags.",
    image: waferImage,
    alt: "Microprocessor wafer gold traces",
    specs: [
      { label: "Address Lines", value: "16 Lines" },
      { label: "Interrupts", value: "5 Vectors" },
      { label: "Flag Bits", value: "S · Z · AC · P · CY" },
    ],
  },
];

const liveCycles = [
  {
    tState: "T1 · FETCH",
    opcode: "MVI A, 3FH",
    acc: "3FH",
    pc: "2000H",
    bus: "AD0–AD7 · ADDR",
    flags: [0, 0, 0, 1, 0],
  },
  {
    tState: "T2 · DECODE",
    opcode: "ADD B",
    acc: "5AH",
    pc: "2002H",
    bus: "ALU · OP_ADD",
    flags: [0, 0, 1, 1, 0],
  },
  {
    tState: "T3 · EXECUTE",
    opcode: "ANI 0FH",
    acc: "0AH",
    pc: "2003H",
    bus: "8-BIT · MASK",
    flags: [0, 0, 1, 1, 0],
  },
  {
    tState: "T4 · WRITE",
    opcode: "STA 2050H",
    acc: "0AH",
    pc: "2006H",
    bus: "MEM_WR · 2050H",
    flags: [0, 0, 1, 1, 0],
  },
];

const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "silicon-lab", label: "3D Gallery" },
  { id: "features", label: "Features" },
  { id: "technology", label: "Technology" },
];

const PREMIUM_EASE = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: PREMIUM_EASE },
  },
};

function FeatureCard3D({ feature, index, onClick }) {
  const cardRef = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 220, damping: 24 });
  const sy = useSpring(my, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(sy, [0, 1], [8, -8]);
  const rotateY = useTransform(sx, [0, 1], [-8, 8]);
  const spotX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const spotY = useTransform(sy, [0, 1], ["0%", "100%"]);

  const spotlightColor =
    feature.color === "purple"
      ? "rgba(192,132,252,0.2)"
      : feature.color === "blue"
        ? "rgba(96,165,250,0.2)"
        : "rgba(34,211,238,0.2)";
  const spotlight = useMotionTemplate`radial-gradient(300px circle at ${spotX} ${spotY}, ${spotlightColor}, transparent 70%)`;

  const Icon = feature.icon;
  const accent =
    feature.color === "purple"
      ? "text-purple-300 border-purple-400/20 bg-purple-400/10 group-hover:border-purple-300/60 group-hover:shadow-[0_0_24px_rgba(192,132,252,0.3)]"
      : feature.color === "blue"
        ? "text-blue-300 border-blue-400/20 bg-blue-400/10 group-hover:border-blue-300/60 group-hover:shadow-[0_0_24px_rgba(96,165,250,0.3)]"
        : "text-cyan-300 border-cyan-400/20 bg-cyan-400/10 group-hover:border-cyan-300/60 group-hover:shadow-[0_0_24px_rgba(34,211,238,0.3)]";

  return (
    <div style={{ perspective: "1100px" }}>
      <motion.button
        ref={cardRef}
        type="button"
        onClick={onClick}
        onPointerMove={(e) => {
          if (!cardRef.current) return;
          const r = cardRef.current.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        initial={{ opacity: 0, y: 40, rotateX: 14 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{
          delay: (index % 3) * 0.08,
          duration: 0.65,
          ease: PREMIUM_EASE,
        }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileTap={{ scale: 0.985 }}
        className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0E172A]/90 via-[#0A1120]/95 to-[#070B16]/95 p-7 text-left shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl transition-colors duration-300 hover:border-cyan-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        {/* Top subtle metallic edge highlight */}
        <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div
          className="relative flex items-center justify-between"
          style={{ transform: "translateZ(26px)" }}
        >
          <div
            className={`rounded-xl border p-3.5 transition-all duration-300 ${accent}`}
          >
            <Icon size={24} />
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] tracking-wider text-slate-400">
              {feature.tag}
            </span>
            <span className="font-mono text-xs font-bold tabular-nums text-slate-500">
              {feature.number}
            </span>
          </div>
        </div>

        <h3
          className="relative mt-7 text-xl font-bold tracking-tight text-white transition-colors group-hover:text-cyan-100"
          style={{ transform: "translateZ(32px)" }}
        >
          {feature.title}
        </h3>
        <p
          className="relative mt-3 text-sm leading-7 text-slate-400"
          style={{ transform: "translateZ(16px)" }}
        >
          {feature.description}
        </p>

        <div
          className="relative mt-auto flex items-center justify-between border-t border-white/[0.07] pt-5"
          style={{ transform: "translateZ(20px)" }}
        >
          <span className="font-mono text-[11px] font-bold tracking-widest text-cyan-300 opacity-85 transition group-hover:opacity-100">
            LAUNCH MODULE
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-300/25 bg-cyan-400/10 text-cyan-300 transition-transform duration-300 group-hover:translate-x-1 group-hover:bg-cyan-400 group-hover:text-slate-950">
            <ArrowRight size={14} />
          </span>
        </div>
      </motion.button>
    </div>
  );
}

export default function LandingPage({ onEnterDashboard } = {}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [waferImgError, setWaferImgError] = useState(false);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [tiltEnabled, setTiltEnabled] = useState(true);
  const [galleryAutoPlay, setGalleryAutoPlay] = useState(false);
  const [galleryImgFailed, setGalleryImgFailed] = useState({});
  const [cycleIdx, setCycleIdx] = useState(0);
  const [activePillar, setActivePillar] = useState(0);

  const aboutImgRef = useRef(null);
  const stageRef = useRef(null);
  const heroStageRef = useRef(null);

  const currentView = hardwareViews[activeGalleryIdx] ?? hardwareViews[0];
  const currentCycle = liveCycles[cycleIdx];

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [hoveredNav, setHoveredNav] = useState(null);
  const [quickOpen, setQuickOpen] = useState(false);

  // Scroll listener for compact header & active section tracking
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);

      const offsets = navLinks
        .map((link) => {
          const el = document.getElementById(link.id);
          if (!el) return null;
          return {
            id: link.id,
            top: Math.abs(el.getBoundingClientRect().top - 160),
          };
        })
        .filter(Boolean);

      if (offsets.length > 0) {
        offsets.sort((a, b) => a.top - b.top);
        setActiveSection(offsets[0].id);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ctrl+K / Cmd+K shortcut for Quick Lab Jump
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setQuickOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Simulated 8085 T-state clock pulse in Hero HUD
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCycleIdx((prev) => (prev + 1) % liveCycles.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!galleryAutoPlay) return;
    const id = window.setInterval(() => {
      setActiveGalleryIdx((prev) => (prev + 1) % hardwareViews.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [galleryAutoPlay]);

  const stepGallery = (dir) => {
    setActiveGalleryIdx(
      (prev) => (prev + dir + hardwareViews.length) % hardwareViews.length,
    );
  };

  const handleEnterDashboard = () => {
    if (onEnterDashboard) {
      onEnterDashboard();
    } else {
      document
        .getElementById("silicon-lab")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Global page scroll progress
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  // Scroll-driven motion on About wafer image
  const { scrollYProgress: aboutScroll } = useScroll({
    target: aboutImgRef,
    offset: ["start end", "end start"],
  });
  const waferImgScale = useTransform(
    aboutScroll,
    [0, 0.5, 1],
    [1.22, 1.02, 1.15],
  );
  const waferImgX = useTransform(aboutScroll, [0, 1], [-24, 24]);
  const waferCardRotateX = useTransform(aboutScroll, [0, 0.5, 1], [10, 0, -8]);

  // Gallery cursor 3D tilt & optical shine
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const springX = useSpring(pointerX, { stiffness: 180, damping: 24 });
  const springY = useSpring(pointerY, { stiffness: 180, damping: 24 });
  const stageRotateX = useTransform(springY, [0, 1], [8, -8]);
  const stageRotateY = useTransform(springX, [0, 1], [-9, 9]);
  const shineX = useTransform(springX, [0, 1], ["0%", "100%"]);
  const shineY = useTransform(springY, [0, 1], ["0%", "100%"]);
  const shineOverlay = useMotionTemplate`radial-gradient(380px circle at ${shineX} ${shineY}, rgba(34,211,238,0.22), transparent 70%)`;

  // Global background parallax & Hero 3D motion
  const orbLeftX = useTransform(scrollYProgress, [0, 0.5, 1], [-40, 150, -60]);
  const orbLeftY = useTransform(scrollYProgress, [0, 1], [20, 280]);
  const orbRightX = useTransform(scrollYProgress, [0, 0.5, 1], [40, -170, 80]);
  const orbRightY = useTransform(scrollYProgress, [0, 1], [120, -140]);

  const heroCardY = useTransform(scrollYProgress, [0, 0.45], [0, -85]);
  const heroCardRotateY = useTransform(scrollYProgress, [0, 0.45], [0, 14]);
  const heroCardRotateX = useTransform(scrollYProgress, [0, 0.45], [0, -8]);
  const heroChipScale = useTransform(scrollYProgress, [0, 0.35], [1, 1.14]);
  const heroChipRotateZ = useTransform(scrollYProgress, [0, 0.35], [0, -5]);

  const busTrackLeftX = useTransform(scrollYProgress, [0, 1], [-220, 220]);
  const busTrackRightX = useTransform(scrollYProgress, [0, 1], [220, -220]);

  // Hero cursor 3D tilt & sheen
  const heroPointerX = useMotionValue(0.5);
  const heroPointerY = useMotionValue(0.5);
  const heroSpringX = useSpring(heroPointerX, { stiffness: 170, damping: 24 });
  const heroSpringY = useSpring(heroPointerY, { stiffness: 170, damping: 24 });
  const heroTiltX = useTransform(heroSpringY, [0, 1], [9, -9]);
  const heroTiltY = useTransform(heroSpringX, [0, 1], [-10, 10]);
  const heroSheenX = useTransform(heroSpringX, [0, 1], ["0%", "100%"]);
  const heroSheenY = useTransform(heroSpringY, [0, 1], ["0%", "100%"]);
  const heroSheen = useMotionTemplate`radial-gradient(420px circle at ${heroSheenX} ${heroSheenY}, rgba(56,189,248,0.16), transparent 70%)`;

  const goTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const pillars = [
    {
      Icon: CircuitBoard,
      title: "Architecture",
      desc: "Understand internal 8085 bus organization, timing & control units.",
      signal: "BUS_SYNC · 16-BIT ADDR",
    },
    {
      Icon: Layers3,
      title: "Simulation",
      desc: "Execute assembly instructions step-by-step across T-states.",
      signal: "T1 → T4 · CYCLE TRACE",
    },
    {
      Icon: ShieldCheck,
      title: "Accuracy",
      desc: "Python & Flask backend engine computes exact flag & hex states.",
      signal: "ALU_VERIFY · 100% EXACT",
    },
    {
      Icon: GraduationCap,
      title: "Learning",
      desc: "Practice opcode execution and debug programs interactively.",
      signal: "LAB_READY · GUIDED",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#040713] font-sans text-white selection:bg-cyan-400/30">
      {/* Top Scroll Progress Line with Glowing Head */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: "0%" }}
        className="fixed left-0 right-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 shadow-[0_0_16px_rgba(34,211,238,0.85)]"
      />

      {/* Dynamic Scroll-Reactive Silicon Grid & Bus Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          style={{ x: orbLeftX, y: orbLeftY }}
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-32 top-14 h-[460px] w-[460px] rounded-full bg-cyan-500/14 blur-[140px]"
        />

        <motion.div
          style={{ x: orbRightX, y: orbRightY }}
          animate={{ scale: [1.08, 0.95, 1.08] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-32 top-[38%] h-[520px] w-[520px] rounded-full bg-purple-600/14 blur-[160px]"
        />

        {/* Scroll-driven Horizontal Data Bus Pulses */}
        <motion.div
          style={{ x: busTrackLeftX }}
          className="absolute left-0 top-[26%] flex w-[140%] items-center"
        >
          <div className="h-px w-full bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent" />
          <div className="h-1.5 w-16 -translate-x-1/2 rounded-full bg-cyan-300/70 blur-[2px]" />
        </motion.div>

        <motion.div
          style={{ x: busTrackRightX }}
          className="absolute left-[-20%] top-[68%] flex w-[140%] items-center"
        >
          <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-400/35 to-transparent" />
          <div className="h-1.5 w-16 -translate-x-1/2 rounded-full bg-purple-300/70 blur-[2px]" />
        </motion.div>

        {/* Perspective Architectural Micro-Grid */}
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.22) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
            maskImage:
              "radial-gradient(ellipse at 50% 25%, black 35%, transparent 88%)",
          }}
        />
      </div>

      {/* Floating Glass Navbar */}
      {/* Futuristic Floating Command Header */}
      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "px-3 pt-2.5 sm:px-8" : "px-4 pt-4 sm:px-8"
        }`}
      >
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl border transition-all duration-300 backdrop-blur-2xl ${
            scrolled
              ? "border-cyan-300/25 bg-[#060C1A]/90 px-4 py-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.65),0_0_25px_rgba(34,211,238,0.08)] sm:px-6"
              : "border-white/12 bg-[#080F1E]/75 px-5 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:px-7"
          }`}
        >
          {/* Brand Logo + Live Clock Badge */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => goTo("home")}
              className="group flex items-center gap-2.5 font-display text-sm font-extrabold tracking-[0.14em] text-white whitespace-nowrap"
            >
              <span className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-300/40 bg-gradient-to-br from-cyan-400/20 to-blue-500/10 text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-transform duration-300 group-hover:rotate-6">
                <Cpu size={16} />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              </span>
              <span>
                8085 <span className="text-cyan-300">VIRTUAL LAB</span>
              </span>
            </button>

            <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-slate-400 xl:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
              <span>3.07MHz</span>
            </div>
          </div>

          {/* Center Nav Links with Sliding Active/Hover Pill */}
          <div
            onMouseLeave={() => setHoveredNav(null)}
            className="relative hidden items-center gap-1 rounded-xl border border-white/[0.06] bg-white/[0.025] p-1 md:flex"
          >
            {navLinks.map((item) => {
              const highlighted = (hoveredNav ?? activeSection) === item.id;
              const isCurrent = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setHoveredNav(item.id)}
                  onClick={() => {
                    setActiveSection(item.id);
                    goTo(item.id);
                  }}
                  className={`relative rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    highlighted
                      ? "text-cyan-200"
                      : isCurrent
                        ? "text-white"
                        : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {highlighted && (
                    <motion.span
                      layoutId="headerActivePill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 -z-10 rounded-lg border border-cyan-300/30 bg-gradient-to-r from-cyan-400/15 to-blue-500/15 shadow-[0_0_16px_rgba(34,211,238,0.14)]"
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right Actions: Quick Jump (Ctrl+K) + Primary Launch CTA */}
          <div className="hidden items-center gap-2.5 md:flex shrink-0">
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              title="Quick Jump (Ctrl + K)"
              className="group flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-cyan-300/35 hover:bg-white/[0.06] hover:text-slate-200 whitespace-nowrap"
            >
              <Sparkles size={13} className="text-cyan-300/80" />
              <span>Jump</span>
              <kbd className="rounded border border-white/15 bg-[#060B17] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 group-hover:border-cyan-300/30 group-hover:text-cyan-200">
                Ctrl K
              </kbd>
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleEnterDashboard}
              className="group relative flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-500 px-4.5 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.3)] transition hover:shadow-[0_0_32px_rgba(34,211,238,0.5)] whitespace-nowrap"
            >
              <span>Launch Lab</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </motion.button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            className="rounded-xl border border-white/12 bg-white/[0.04] p-2 text-slate-300 transition hover:border-cyan-300/40 hover:text-white md:hidden"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="mx-auto mt-2 max-w-7xl rounded-2xl border border-cyan-300/20 bg-[#0A1222]/95 p-5 shadow-2xl backdrop-blur-2xl md:hidden"
            >
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[11px] text-cyan-300">
                <span>8085A SIMULATOR</span>
                <span className="text-emerald-300">● BUS READY</span>
              </div>

              {navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(item.id)}
                  className={`flex w-full items-center justify-between border-b border-white/5 py-3 text-left text-sm transition ${
                    activeSection === item.id
                      ? "font-semibold text-cyan-300"
                      : "text-slate-300"
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight size={14} className="opacity-60" />
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleEnterDashboard();
                }}
                className="mt-4 w-full rounded-xl bg-gradient-to-r from-cyan-300 to-blue-500 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20"
              >
                Enter Dashboard →
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Command Palette Modal (Ctrl + K) */}
        <AnimatePresence>
          {quickOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickOpen(false)}
              className="fixed inset-0 z-[70] flex items-start justify-center bg-black/70 px-4 pt-24 backdrop-blur-md"
            >
              <motion.div
                initial={{ opacity: 0, y: -16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg overflow-hidden rounded-2xl border border-cyan-300/30 bg-[#091122] shadow-[0_30px_90px_rgba(0,0,0,0.8)]"
              >
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-cyan-300">
                    <Sparkles size={14} />
                    <span>QUICK LAB NAVIGATION</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickOpen(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="p-2.5 space-y-1">
                  {navLinks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        goTo(item.id);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-slate-200 transition hover:bg-cyan-400/10 hover:text-cyan-200"
                    >
                      <span>Go to {item.label}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        #{item.id}
                      </span>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setQuickOpen(false);
                      handleEnterDashboard();
                    }}
                    className="mt-2 flex w-full items-center justify-between rounded-xl border border-cyan-300/30 bg-gradient-to-r from-cyan-400/15 to-blue-500/15 px-3.5 py-3 text-sm font-bold text-cyan-200 transition hover:from-cyan-400/25 hover:to-blue-500/25"
                  >
                    <span>Open Full 8085 Simulator Dashboard</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section
          id="home"
          className="mx-auto grid min-h-screen max-w-7xl items-center gap-14 px-6 pb-20 pt-36 lg:grid-cols-2 lg:px-10"
        >
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: {
                transition: { staggerChildren: 0.1 },
              },
            }}
          >
            <motion.div
              variants={fadeUp}
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-cyan-300/25 bg-cyan-400/[0.07] px-3.5 py-1.5 text-xs font-semibold tracking-wider text-cyan-300 backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
              </span>
              <span>INTEL 8085A ARCHITECTURE</span>
              <span aria-hidden="true" className="text-slate-600">
                |
              </span>
              <span className="text-slate-300">3D VIRTUAL LAB</span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="max-w-2xl text-5xl font-extrabold leading-[1.06] tracking-tight sm:text-6xl xl:text-7xl text-balance"
            >
              Understand the
              <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                8085 Microprocessor
              </span>
              <span className="block text-white">Like Never Before.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg"
            >
              Explore processor architecture, execute assembly instructions,
              visualize registers in real time, and decode CPU cycles through a
              high-precision interactive virtual laboratory.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-9 flex flex-wrap gap-4">
              <motion.button
                type="button"
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2, ease: PREMIUM_EASE }}
                onClick={handleEnterDashboard}
                className="group relative flex items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-500 px-7 py-4 font-bold text-slate-950 shadow-[0_12px_35px_rgba(34,211,238,0.3)] transition hover:shadow-[0_16px_45px_rgba(34,211,238,0.5)] whitespace-nowrap shrink-0"
              >
                <span>Get Started</span>
                <ArrowRight
                  size={19}
                  className="transition-transform duration-300 group-hover:translate-x-1.5"
                />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => goTo("silicon-lab")}
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-7 py-4 font-semibold text-white backdrop-blur-xl transition hover:border-cyan-300/45 hover:bg-cyan-400/[0.08] whitespace-nowrap shrink-0"
              >
                <Play size={17} className="text-cyan-300" />
                <span>Explore 3D Gallery</span>
              </motion.button>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-7 sm:max-w-lg"
            >
              {[
                ["8085A", "40-PIN DIP"],
                ["8-BIT", "DATA BUS"],
                ["64 KB", "ADDRESSABLE"],
              ].map(([stat, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3"
                >
                  <div className="font-mono text-xl font-extrabold tabular-nums text-white sm:text-2xl">
                    {stat}
                  </div>
                  <div className="mt-1 font-mono text-[10px] font-semibold tracking-wider text-cyan-300/80">
                    {label}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Dynamic 3D-Tilt & Live Telemetry CPU Visual Stage */}
          <motion.div
            ref={heroStageRef}
            onPointerMove={(e) => {
              if (!heroStageRef.current) return;
              const r = heroStageRef.current.getBoundingClientRect();
              heroPointerX.set((e.clientX - r.left) / r.width);
              heroPointerY.set((e.clientY - r.top) / r.height);
            }}
            onPointerLeave={() => {
              heroPointerX.set(0.5);
              heroPointerY.set(0.5);
            }}
            style={{
              y: heroCardY,
              rotateY: heroCardRotateY,
              rotateX: heroCardRotateX,
              perspective: "1400px",
            }}
            initial={{ opacity: 0, scale: 0.9, rotateY: -12 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.95, ease: PREMIUM_EASE }}
            className="relative mx-auto w-full max-w-[565px]"
          >
            <motion.div
              style={{
                rotateX: heroTiltX,
                rotateY: heroTiltY,
                transformStyle: "preserve-3d",
              }}
              className="relative overflow-hidden rounded-[30px] border border-cyan-300/30 bg-gradient-to-br from-cyan-400/[0.12] via-[#0B1326]/95 to-purple-500/[0.12] p-5 shadow-[0_35px_110px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:p-7"
            >
              {/* Dynamic Cursor Optical Sheen */}
              <motion.div
                aria-hidden="true"
                style={{ background: heroSheen }}
                className="pointer-events-none absolute inset-0 z-30"
              />

              {/* HUD Top Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Radio size={15} className="animate-pulse text-cyan-300" />
                  <div>
                    <div className="font-mono text-xs font-bold tracking-[0.2em] text-cyan-300">
                      SILICON TELEMETRY
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      Live 3D Core & T-State Cycle
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  <span>{currentCycle.tState}</span>
                </div>
              </div>

              {/* 3D Chip Viewport */}
              <div
                className="relative mt-4 flex min-h-[325px] items-center justify-center overflow-hidden rounded-2xl border border-white/[0.09] bg-[#040812]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Animated Holographic Orbital Rings */}
                <svg
                  viewBox="0 0 360 360"
                  className="pointer-events-none absolute h-80 w-80 opacity-60"
                  aria-hidden="true"
                >
                  <circle
                    cx="180"
                    cy="180"
                    r="160"
                    fill="none"
                    stroke="rgba(34,211,238,0.25)"
                    strokeWidth="1"
                    strokeDasharray="4 8"
                  />
                  <motion.circle
                    cx="180"
                    cy="180"
                    r="134"
                    fill="none"
                    stroke="rgba(192,132,252,0.42)"
                    strokeWidth="1.5"
                    strokeDasharray="28 16"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 22,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    style={{ originX: "180px", originY: "180px" }}
                  />
                  <motion.circle
                    cx="180"
                    cy="180"
                    r="108"
                    fill="none"
                    stroke="rgba(34,211,238,0.35)"
                    strokeWidth="1"
                    strokeDasharray="12 12"
                    animate={{ rotate: -360 }}
                    transition={{
                      duration: 18,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    style={{ originX: "180px", originY: "180px" }}
                  />
                </svg>

                {/* Elevated 3D Chip */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{
                    duration: 5.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{
                    scale: heroChipScale,
                    rotateZ: heroChipRotateZ,
                    transform: "translateZ(48px)",
                  }}
                  className="relative z-10 h-56 w-56 overflow-hidden rounded-2xl border border-cyan-300/35 shadow-[0_0_70px_rgba(34,211,238,0.28)] sm:h-60 sm:w-60"
                >
                  {!heroImgError ? (
                    <img
                      src={chipImage}
                      alt="3D isometric Intel 8085A microprocessor ceramic DIP chip with exposed silicon die"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#0D172B]">
                      <Cpu size={54} className="text-cyan-300" />
                      <div className="mt-2 text-lg font-bold">8085A</div>
                    </div>
                  )}

                  {/* Subtle Laser Scanline */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ y: ["-100%", "220%"] }}
                    transition={{
                      duration: 3.8,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-cyan-300/25 to-transparent"
                  />
                </motion.div>

                {/* Floating 3D Telemetry Badges */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.6, repeat: Infinity }}
                  style={{ transform: "translateZ(72px)" }}
                  className="absolute left-3 top-3.5 z-20 rounded-xl border border-cyan-300/35 bg-[#081224]/90 px-3.5 py-2 shadow-xl backdrop-blur-xl"
                >
                  <div className="font-mono text-[9px] font-semibold tracking-wider text-slate-400">
                    ACCUMULATOR
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentCycle.acc}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="mt-0.5 font-mono text-base font-bold tabular-nums text-cyan-300"
                    >
                      A: {currentCycle.acc}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 4.1, repeat: Infinity }}
                  style={{ transform: "translateZ(72px)" }}
                  className="absolute right-3 top-3.5 z-20 rounded-xl border border-purple-300/35 bg-[#121029]/90 px-3.5 py-2 shadow-xl backdrop-blur-xl"
                >
                  <div className="font-mono text-[9px] font-semibold tracking-wider text-slate-400">
                    PROG COUNTER
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentCycle.pc}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="mt-0.5 font-mono text-base font-bold tabular-nums text-purple-300"
                    >
                      {currentCycle.pc}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 4.4, repeat: Infinity }}
                  style={{ transform: "translateZ(64px)" }}
                  className="absolute bottom-3 left-3 z-20 rounded-xl border border-blue-300/35 bg-[#0B162B]/90 px-3.5 py-2 shadow-xl backdrop-blur-xl"
                >
                  <div className="flex items-center gap-1.5 font-mono text-[9px] font-semibold tracking-wider text-slate-400">
                    <Terminal size={10} className="text-blue-300" />
                    <span>OPCODE</span>
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-blue-200">
                    {currentCycle.opcode}
                  </div>
                </motion.div>

                {/* Live Flag Register Strip */}
                <div
                  style={{ transform: "translateZ(64px)" }}
                  className="absolute bottom-3 right-3 z-20 rounded-xl border border-white/15 bg-[#081020]/90 px-3 py-2 shadow-xl backdrop-blur-xl"
                >
                  <div className="font-mono text-[8px] font-semibold tracking-widest text-slate-400">
                    FLAGS (S Z AC P CY)
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] font-bold">
                    {["S", "Z", "AC", "P", "CY"].map((flag, idx) => {
                      const active = currentCycle.flags[idx] === 1;
                      return (
                        <span
                          key={flag}
                          className={`rounded px-1.5 py-0.5 transition-colors ${
                            active
                              ? "bg-cyan-400/25 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                              : "bg-white/[0.04] text-slate-500"
                          }`}
                        >
                          {currentCycle.flags[idx]}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom Hardware Spec Strip */}
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
                {[
                  ["REGISTERS", "B · C · D · E · H · L"],
                  ["BUS STATE", currentCycle.bus],
                  ["CLOCK", "3.07 MHz"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-center transition hover:border-cyan-300/40"
                  >
                    <div className="font-mono text-[9px] font-medium tracking-wider text-slate-500">
                      {label}
                    </div>
                    <div className="mt-1 truncate font-mono text-xs font-bold tabular-nums text-white">
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <div className="absolute -bottom-8 left-1/2 -z-10 h-20 w-4/5 -translate-x-1/2 rounded-full bg-cyan-400/25 blur-3xl" />
          </motion.div>
        </section>

        {/* About & Interactive Signal Architecture */}
        <section
          id="about"
          className="scroll-mt-28 border-y border-white/[0.08] bg-white/[0.015] px-6 py-24 lg:px-10"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: "some" }}
              variants={fadeUp}
            >
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.26em] text-cyan-300">
                <Gauge size={14} />
                <span>ABOUT THE PLATFORM</span>
              </div>
              <h2 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl text-balance">
                Learn the processor.
                <span className="block bg-gradient-to-r from-slate-300 to-slate-500 bg-clip-text text-transparent">
                  Visualize every operation.
                </span>
              </h2>
              <p className="mt-6 max-w-xl leading-8 text-slate-400">
                8085 Virtual Lab is a software-based educational environment
                that connects theoretical microprocessor concepts with
                interactive simulations. Watch data move across buses while
                instructions execute.
              </p>

              {/* Scroll-Driven Dynamic 3D Macro Silicon Wafer Strip */}
              <div
                ref={aboutImgRef}
                style={{ perspective: "1000px" }}
                className="mt-8"
              >
                <motion.div
                  style={{ rotateX: waferCardRotateX }}
                  className="overflow-hidden rounded-2xl border border-cyan-300/20 bg-[#080F1E] shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    {!waferImgError ? (
                      <motion.img
                        src={waferImage}
                        alt="Macro close-up of dark silicon microprocessor wafer and gold circuit traces"
                        referrerPolicy="no-referrer"
                        onError={() => setWaferImgError(true)}
                        style={{ scale: waferImgScale, x: waferImgX }}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#0C1529]">
                        <CircuitBoard size={36} className="text-cyan-300" />
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040713]/95 via-[#040713]/20 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-cyan-200">
                        SILICON SIGNAL PATHS · SCROLL-LINKED DEPTH
                      </span>
                      <span className="rounded-md border border-cyan-300/30 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                        {pillars[activePillar].signal}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>

              <button
                type="button"
                onClick={handleEnterDashboard}
                className="group mt-7 inline-flex items-center gap-2.5 font-bold text-cyan-300 transition hover:text-cyan-200"
              >
                <span>Explore the Lab</span>
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1.5"
                />
              </button>
            </motion.div>

            {/* Interactive 4-Pillar 3D Cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, rotateY: 8 }}
              whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.75, ease: PREMIUM_EASE }}
              style={{ perspective: "1000px" }}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              {pillars.map(({ Icon, title, desc, signal }, idx) => {
                const isSelected = activePillar === idx;
                return (
                  <motion.button
                    key={title}
                    type="button"
                    onMouseEnter={() => setActivePillar(idx)}
                    onClick={() => setActivePillar(idx)}
                    whileHover={{
                      y: -7,
                      rotateX: 4,
                      rotateY: idx % 2 === 0 ? -4 : 4,
                    }}
                    transition={{ duration: 0.25, ease: PREMIUM_EASE }}
                    className={`group rounded-2xl border p-6 text-left backdrop-blur-xl transition-all duration-300 ${
                      isSelected
                        ? "border-cyan-300/55 bg-gradient-to-br from-cyan-400/[0.11] to-[#0B1426]/95 shadow-[0_15px_40px_rgba(34,211,238,0.12)]"
                        : "border-white/10 bg-white/[0.035] hover:border-cyan-300/35"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`rounded-xl border p-2.5 transition ${
                          isSelected
                            ? "border-cyan-300/40 bg-cyan-400/15 text-cyan-300"
                            : "border-white/10 bg-white/[0.04] text-cyan-300/80"
                        }`}
                      >
                        <Icon size={24} />
                      </div>
                      <span className="font-mono text-[10px] font-bold text-slate-500">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-white">
                      {title}
                    </h3>
                    <p className="mt-2 text-xs leading-6 text-slate-400">
                      {desc}
                    </p>
                    <div className="mt-4 font-mono text-[10px] font-semibold tracking-wider text-cyan-300/80">
                      {signal}
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* Interactive 3D Hardware Gallery */}
        <section
          id="silicon-lab"
          className="scroll-mt-28 mx-auto max-w-7xl px-6 py-24 lg:px-10"
        >
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={fadeUp}
            className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
          >
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-[0.26em] text-cyan-300">
                <Sparkles size={13} />
                <span>3D HARDWARE GALLERY</span>
              </div>
              <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Explore 8085 visuals{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  in interactive 3D.
                </span>
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-400 sm:text-base">
                Click any hardware card or use the spatial controls to inspect
                the core, exploded layers, 40-pin package, and wafer traces.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => stepGallery(-1)}
                aria-label="Previous hardware view"
                className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-slate-300 transition hover:border-cyan-300/45 hover:text-white"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => stepGallery(1)}
                aria-label="Next hardware view"
                className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-slate-300 transition hover:border-cyan-300/45 hover:text-white"
              >
                <ChevronRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => setTiltEnabled((prev) => !prev)}
                className={`rounded-xl border px-3.5 py-2.5 font-mono text-xs font-semibold transition ${
                  tiltEnabled
                    ? "border-cyan-300/45 bg-cyan-400/15 text-cyan-200"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                }`}
              >
                3D TILT: {tiltEnabled ? "ON" : "OFF"}
              </button>

              <button
                type="button"
                onClick={() => setGalleryAutoPlay((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 font-mono text-xs font-semibold transition ${
                  galleryAutoPlay
                    ? "border-emerald-300/50 bg-emerald-400/15 text-emerald-200"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                }`}
              >
                <RefreshCw
                  size={13}
                  className={galleryAutoPlay ? "animate-spin" : ""}
                />
                <span>{galleryAutoPlay ? "AUTO: ON" : "AUTO"}</span>
              </button>
            </div>
          </motion.div>

          {/* Featured 3D Spotlight Stage */}
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div
              ref={stageRef}
              onPointerMove={(e) => {
                if (!tiltEnabled || !stageRef.current) return;
                const r = stageRef.current.getBoundingClientRect();
                pointerX.set((e.clientX - r.left) / r.width);
                pointerY.set((e.clientY - r.top) / r.height);
              }}
              onPointerLeave={() => {
                pointerX.set(0.5);
                pointerY.set(0.5);
              }}
              style={{ perspective: "1300px" }}
              className="lg:col-span-7"
            >
              <motion.div
                style={
                  tiltEnabled
                    ? {
                        rotateX: stageRotateX,
                        rotateY: stageRotateY,
                        transformStyle: "preserve-3d",
                      }
                    : undefined
                }
                className="relative overflow-hidden rounded-3xl border border-cyan-300/30 bg-[#081020] p-3 shadow-[0_35px_100px_rgba(0,0,0,0.65)]"
              >
                {tiltEnabled && (
                  <motion.div
                    aria-hidden="true"
                    style={{ background: shineOverlay }}
                    className="pointer-events-none absolute inset-0 z-20"
                  />
                )}

                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#040812]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentView.id}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.38, ease: PREMIUM_EASE }}
                      className="h-full w-full"
                    >
                      {!galleryImgFailed[currentView.id] ? (
                        <img
                          src={currentView.image}
                          alt={currentView.alt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setGalleryImgFailed((prev) => ({
                              ...prev,
                              [currentView.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center bg-[#0C172B] text-cyan-300">
                          <Cpu size={44} />
                          <span className="mt-2 text-sm font-bold">
                            {currentView.title}
                          </span>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040814]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between gap-4">
                    <div>
                      <span className="rounded-full border border-cyan-300/35 bg-[#071122]/90 px-3 py-1 font-mono text-[10px] font-bold tracking-widest text-cyan-300 backdrop-blur-md">
                        0{activeGalleryIdx + 1} / 0{hardwareViews.length} ·{" "}
                        {currentView.subtitle}
                      </span>
                      <h3 className="mt-2.5 text-xl font-bold text-white sm:text-2xl">
                        {currentView.title}
                      </h3>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Details + Spec Strip */}
            <div className="space-y-5 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.045] to-white/[0.015] p-6 backdrop-blur-2xl lg:col-span-5 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold tracking-[0.22em] text-cyan-300">
                  {currentView.label}
                </span>
                <span className="font-mono text-xs text-slate-500">
                  SPEC SHEET
                </span>
              </div>

              <p className="text-sm leading-7 text-slate-300 sm:text-base">
                {currentView.description}
              </p>

              <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                {currentView.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-white/10 bg-[#060C18] p-3.5 text-center transition hover:border-cyan-300/30"
                  >
                    <div className="font-mono text-[10px] font-medium tracking-wider text-slate-500">
                      {spec.label}
                    </div>
                    <div className="mt-1.5 font-mono text-xs font-bold tabular-nums text-cyan-200 sm:text-sm">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleEnterDashboard}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-500 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-105"
              >
                <span>Open Full 3D Simulator</span>
                <ArrowRight size={16} />
              </motion.button>
            </div>
          </div>

          {/* 4-Card Thumbnail Selector Grid */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {hardwareViews.map((item, idx) => {
              const selected = idx === activeGalleryIdx;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveGalleryIdx(idx)}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  className={`group overflow-hidden rounded-2xl border p-2.5 text-left transition-all duration-300 ${
                    selected
                      ? "border-cyan-300 bg-cyan-400/12 shadow-[0_12px_35px_rgba(34,211,238,0.18)]"
                      : "border-white/10 bg-white/[0.025] hover:border-cyan-300/40"
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#040812]">
                    {!galleryImgFailed[item.id] ? (
                      <img
                        src={item.image}
                        alt={item.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setGalleryImgFailed((prev) => ({
                            ...prev,
                            [item.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-cyan-300">
                        {item.label}
                      </div>
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <div>
                      <div className="font-mono text-[10px] font-semibold tracking-wider text-cyan-300">
                        {item.subtitle}
                      </div>
                      <div className="text-sm font-bold text-white">
                        {item.label}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold tabular-nums text-slate-500">
                      0{idx + 1}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Features Grid */}
        <section
          id="features"
          className="mx-auto max-w-7xl scroll-mt-28 border-t border-white/[0.08] px-6 py-24 lg:px-10"
        >
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={fadeUp}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-[0.26em] text-cyan-300">
              <Sparkles size={13} />
              <span>EXPLORE THE LAB</span>
            </div>
            <h2 className="mt-5 text-4xl font-extrabold sm:text-5xl text-balance">
              Everything you need.
              <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                One virtual laboratory.
              </span>
            </h2>
            <p className="mt-5 leading-7 text-slate-400">
              Discover interactive modules engineered to make 8085 architecture
              and assembly programming intuitive.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <FeatureCard3D
                key={feature.number}
                feature={feature}
                index={index}
                onClick={handleEnterDashboard}
              />
            ))}
          </div>
        </section>

        {/* Technology Stack */}
        <section
          id="technology"
          className="scroll-mt-28 border-y border-white/[0.08] bg-white/[0.015] px-6 py-24 lg:px-10"
        >
          <div className="mx-auto max-w-7xl text-center">
            <div className="font-mono text-xs font-bold tracking-[0.26em] text-cyan-300">
              POWERED BY TECHNOLOGY
            </div>
            <h2 className="mt-5 text-4xl font-extrabold">
              Built with modern technologies
            </h2>
            <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-400">
              A reactive 3D frontend and deterministic Python simulation engine
              work together to deliver zero-latency microprocessor execution.
            </p>

            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {technologies.map((tech, idx) => (
                <motion.div
                  key={tech.name}
                  initial={{ opacity: 0, y: 20, rotateX: 16 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ delay: idx * 0.06, duration: 0.45 }}
                  whileHover={{ y: -6, scale: 1.03 }}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A1120]/80 p-5 text-center shadow-lg backdrop-blur-xl transition-colors hover:border-cyan-300/50"
                >
                  <div className="font-mono text-[10px] font-bold tracking-widest text-cyan-300/70">
                    {tech.code}
                  </div>
                  <div className="mt-2 text-base font-bold text-white transition-colors group-hover:text-cyan-200">
                    {tech.name}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{tech.role}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Futuristic CTA Section */}
        <section className="px-6 py-24 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.7, ease: PREMIUM_EASE }}
            className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] border border-cyan-300/30 bg-gradient-to-br from-cyan-500/[0.15] via-[#0C1528] to-purple-500/[0.15] px-7 py-16 text-center shadow-[0_30px_90px_rgba(6,182,212,0.16)] backdrop-blur-2xl sm:px-14"
          >
            {/* Animated Circuit Board SVG Traces */}
            <svg
              viewBox="0 0 800 260"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
              aria-hidden="true"
            >
              <motion.path
                d="M 0 60 H 180 L 220 100 H 330"
                stroke="rgba(34,211,238,0.8)"
                strokeWidth="1.5"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 1.4, ease: PREMIUM_EASE }}
              />
              <motion.path
                d="M 800 200 H 620 L 580 160 H 470"
                stroke="rgba(192,132,252,0.8)"
                strokeWidth="1.5"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 1.4, delay: 0.15, ease: PREMIUM_EASE }}
              />
              <circle cx="330" cy="100" r="3.5" fill="#22d3ee" />
              <circle cx="470" cy="160" r="3.5" fill="#c084fc" />
            </svg>

            <div className="relative z-10">
              <div className="font-mono text-xs font-bold tracking-[0.26em] text-cyan-300">
                YOUR VIRTUAL LAB AWAITS
              </div>
              <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold sm:text-5xl text-balance">
                Ready to explore the world of 8085?
              </h2>
              <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-300">
                Step inside the virtual laboratory and experience microprocessor
                simulation with real-time 3D architecture and register tracing.
              </p>
              <motion.button
                type="button"
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleEnterDashboard}
                className="mt-9 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-500 px-8 py-4 font-bold text-slate-950 shadow-[0_14px_40px_rgba(34,211,238,0.35)] transition hover:shadow-[0_18px_50px_rgba(34,211,238,0.55)]"
              >
                <span>Enter 8085 Virtual Lab</span>
                <ArrowRight size={19} />
              </motion.button>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#03060F] px-6 py-9 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <div>
            <div className="font-display font-extrabold tracking-wider">
              8085 <span className="text-cyan-300">VIRTUAL LAB</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Explore. Simulate. Master Microprocessors.
            </p>
          </div>

          <p className="font-mono text-xs text-slate-500">
            Educational Software Project · 8085 Microprocessor Simulation
          </p>

          <button
            type="button"
            onClick={handleEnterDashboard}
            className="text-sm font-semibold text-cyan-300 transition hover:text-cyan-100"
          >
            Open Dashboard →
          </button>
        </div>
      </footer>
    </div>
  );
}

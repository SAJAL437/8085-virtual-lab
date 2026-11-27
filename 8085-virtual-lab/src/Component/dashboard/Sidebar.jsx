
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Cpu,
  Box,
  Calculator,
  Binary,
  BookOpen,
  MemoryStick,
  Activity,
  Flag,
  GraduationCap,
  ChevronRight,
} from "lucide-react";
import CommonHeader from "./CommonHeader";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const navigation = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Dashboard", icon: LayoutDashboard },
      { label: "3D Architecture", icon: Box },
      { label: "Register Visualizer", icon: Cpu },
      { label: "Flag Visualizer", icon: Flag },
    ],
  },
  {
    title: "SIMULATION",
    items: [
      {
        label: "Arithmetic Simulator",
        icon: Calculator,
        accent: "cyan",
      },
      {
        label: "Logical Simulator",
        icon: Binary,
        accent: "purple",
      },
      { label: "Instruction Explorer", icon: BookOpen },
      { label: "Memory Explorer", icon: MemoryStick },
    ],
  },
  {
    title: "LEARNING",
    items: [
      { label: "Execution Visualizer", icon: Activity },
      { label: "Learning Centre", icon: GraduationCap },
    ],
  },
];

const ACCENTS = {
  cyan: {
    active:
      "border-cyan-400/25 bg-gradient-to-r from-cyan-400/15 to-blue-500/5 text-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.08)]",
    icon: "text-cyan-300",
    indicator: "bg-cyan-300 shadow-[0_0_10px_#22d3ee]",
    hover: "hover:border-cyan-400/30 hover:text-cyan-300",
  },
  purple: {
    active:
      "border-purple-400/25 bg-gradient-to-r from-purple-400/15 to-violet-500/5 text-purple-300 shadow-[0_0_22px_rgba(192,132,252,0.08)]",
    icon: "text-purple-300",
    indicator: "bg-purple-300 shadow-[0_0_10px_#c084fc]",
    hover: "hover:border-purple-400/30 hover:text-purple-300",
  },
  default: {
    active:
      "border-cyan-400/25 bg-gradient-to-r from-cyan-400/15 to-blue-500/5 text-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.08)]",
    icon: "text-cyan-300",
    indicator: "bg-cyan-300 shadow-[0_0_10px_#22d3ee]",
    hover: "hover:border-slate-700/70 hover:text-white",
  },
};

function SidebarMenu({
  activePage,
  onNavigate,
  onClose,
  indicatorId,
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5">
      <nav aria-label="Main navigation" className="space-y-7">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[9px] font-black tracking-[2px] text-slate-500">
              {group.title}
            </p>

            <div className="space-y-1.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.label;
                const accent = ACCENTS[item.accent || "default"];

                return (
                  <motion.button
                    key={item.label}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    whileHover={{
                      x: 5,
                      rotateY: 3,
                      transition: {
                        duration: 0.55,
                        ease: SMOOTH_EASE,
                      },
                    }}
                    whileTap={{ scale: 0.98 }}
                    transition={{
                      duration: 0.55,
                      ease: SMOOTH_EASE,
                    }}
                    style={{ transformPerspective: 800 }}
                    onClick={() => {
                      onNavigate(item.label);
                      onClose?.();
                    }}
                    className={`group relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-3 py-3 text-left text-sm font-semibold transition-all duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 ${
                      isActive
                        ? accent.active
                        : `border-transparent text-slate-400 hover:bg-slate-800/60 ${accent.hover}`
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`sidebar-active-indicator-${indicatorId}`}
                        transition={{
                          type: "spring",
                          stiffness: 150,
                          damping: 24,
                        }}
                        className={`absolute bottom-2 left-0 top-2 w-0.5 rounded-r-full ${accent.indicator}`}
                      />
                    )}

                    <Icon
                      size={18}
                      className={
                        isActive
                          ? `shrink-0 ${accent.icon}`
                          : "shrink-0 text-slate-500 transition-all duration-500 ease-out group-hover:scale-110 group-hover:text-cyan-300"
                      }
                    />

                    <span className="flex-1 truncate">
                      {item.label}
                    </span>

                    {isActive && (
                      <ChevronRight
                        size={15}
                        className={`shrink-0 ${accent.icon}`}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* System Status */}
      <div className="mt-auto pt-8">
        <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] p-4">
          <div className="flex items-center gap-2">
            <motion.span
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
              }}
              className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
            />

            <span className="text-xs font-bold text-emerald-300">
              SYSTEM READY
            </span>
          </div>

          <p className="mt-2 text-[10px] leading-5 text-slate-500">
            8085 Virtual Lab interface is ready for exploration.
          </p>

          <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-800">
            <motion.div
              animate={{ width: ["65%", "88%", "75%"] }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
              }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
            />
          </div>
        </div>

        <p className="mt-5 text-center text-[9px] tracking-wider text-slate-600">
          8085 VIRTUAL LAB · v2.2
        </p>
      </div>
    </div>
  );
}

function SidebarContent({
  activePage,
  onNavigate,
  onClose,
  indicatorId,
  showClose = false,
}) {
  return (
    <div className="flex h-full flex-col border-r border-cyan-400/10 bg-[#080D18]/95 text-white backdrop-blur-2xl">
      <CommonHeader
        onClose={onClose}
        showClose={showClose}
        bordered
      />

      <SidebarMenu
        activePage={activePage}
        onNavigate={onNavigate}
        onClose={onClose}
        indicatorId={indicatorId}
      />
    </div>
  );
}

export default function Sidebar({
  activePage = "Dashboard",
  onNavigate = () => {},
  isOpen = false,
  onClose = () => {},
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <SidebarContent
          activePage={activePage}
          onNavigate={onNavigate}
          indicatorId="desktop"
        />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.45,
                ease: SMOOTH_EASE,
              }}
              onClick={onClose}
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Sidebar navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "spring",
                stiffness: 180,
                damping: 28,
              }}
              className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
            >
              <SidebarContent
                activePage={activePage}
                onNavigate={onNavigate}
                onClose={onClose}
                indicatorId="mobile"
                showClose
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

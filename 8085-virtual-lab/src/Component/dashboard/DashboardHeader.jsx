import { motion } from "framer-motion";
import { Menu, Activity, ChevronRight, Cpu } from "lucide-react";
import CommonHeader from "./CommonHeader";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

export default function DashboardHeader({
  activePage = "Dashboard",
  onMenuClick = () => {},
}) {
  return (
    <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center justify-between border-b border-cyan-400/15 bg-[#080D18]/85 px-5 backdrop-blur-2xl md:px-8">
      <div className="flex min-w-0 items-center gap-4">
        {/* Mobile Menu Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.55, ease: SMOOTH_EASE }}
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300 transition-colors duration-500 hover:bg-cyan-400/20 lg:hidden"
        >
          <Menu size={21} />
        </motion.button>

        {/* Brand only on Mobile/Tablet */}
        <div className="lg:hidden">
          <CommonHeader bordered={false} />
        </div>

        {/* Desktop Breadcrumb */}
        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            <Cpu size={17} />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-slate-500">Workspace</span>
            <ChevronRight size={13} className="text-slate-600" />
            <span className="max-w-56 truncate rounded-md border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 font-bold text-cyan-300">
              {activePage}
            </span>
          </div>
        </div>
      </div>

      {/* Right Status Pills */}
      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 font-mono text-[10px] text-slate-300 md:flex">
          <span className="text-slate-500">ARCH:</span>
          <span className="font-bold text-cyan-300">8085A · 8-BIT</span>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 sm:flex">
          <motion.span
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
          />
          <span className="text-[10px] font-bold tracking-wider text-emerald-300">
            SYSTEM READY
          </span>
        </div>

        <motion.div
          whileHover={{ rotateY: 180, scale: 1.07 }}
          transition={{ duration: 0.95, ease: SMOOTH_EASE }}
          style={{ transformStyle: "preserve-3d", transformPerspective: 500 }}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/25 bg-purple-400/10 text-purple-300 shadow-[0_0_15px_rgba(192,132,252,0.12)]"
        >
          <Activity size={19} />
        </motion.div>
      </div>
    </header>
  );
}
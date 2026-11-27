import { motion } from "framer-motion";
import { Cpu, Sparkles, X } from "lucide-react";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

export default function CommonHeader({
  onClose,
  showClose = false,
  bordered = true,
}) {
  return (
    <div
      className={`relative flex h-20 shrink-0 items-center justify-between overflow-hidden px-5 ${
        bordered ? "border-b border-cyan-400/15 bg-[#080D18]/95" : "px-0"
      }`}
    >
      {bordered && (
        <>
          <div className="pointer-events-none absolute -left-10 top-0 h-24 w-24 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-10 top-0 h-24 w-24 rounded-full bg-purple-500/10 blur-3xl" />
        </>
      )}

      {/* 3D Interactive Brand */}
      <div className="relative flex min-w-0 items-center gap-3">
        <motion.div
          whileHover={{ rotateY: 180, scale: 1.07 }}
          transition={{ duration: 0.95, ease: SMOOTH_EASE }}
          style={{ transformStyle: "preserve-3d", transformPerspective: 600 }}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/40 bg-gradient-to-br from-cyan-300/20 to-purple-500/20 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.2)]"
        >
          <div className="absolute inset-1 rounded-lg border border-white/10" />
          <Cpu size={24} strokeWidth={1.8} />

          <motion.span
            animate={{ opacity: [0.35, 1, 0.35], scale: [0.9, 1.15, 0.9] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#080D18] bg-cyan-300"
          />
        </motion.div>

        <div className="min-w-0">
          <a href="/">
            <div className="flex items-center gap-1.5 cursor-pointer">
              <h1 className="text-lg font-black tracking-wider text-white">
                8085
              </h1>
              <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-lg font-black text-transparent">
                LAB
              </span>
              <Sparkles size={12} className="text-purple-300" />
            </div>
          </a>

          <p className="mt-0.5 whitespace-nowrap text-[8px] font-semibold tracking-[1.5px] text-slate-400">
            VIRTUAL MICROPROCESSOR
          </p>
        </div>
      </div>

      {/* Mobile Close */}
      {showClose && (
        <motion.button
          type="button"
          whileHover={{ rotate: 90 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.6, ease: SMOOTH_EASE }}
          onClick={onClose}
          aria-label="Close sidebar"
          className="relative rounded-lg border border-slate-700 bg-slate-800/60 p-2 text-slate-400 transition-colors duration-500 hover:border-cyan-400/40 hover:text-cyan-300 lg:hidden"
        >
          <X size={18} />
        </motion.button>
      )}

      {bordered && (
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 3.5, repeat: Infinity }}
          className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
        />
      )}
    </div>
  );
}

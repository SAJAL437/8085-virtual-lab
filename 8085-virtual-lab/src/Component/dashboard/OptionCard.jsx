import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import Tilt3DCard from "./Tilt3DCard";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const ACCENT_STYLES = {
  cyan: {
    borderHover: "hover:border-cyan-400/35",
    icon: "text-cyan-300 bg-cyan-400/10 border-cyan-400/25 shadow-[0_0_25px_rgba(34,211,238,0.16)]",
    glow: "bg-cyan-400/15",
    sparkle: "text-cyan-400",
    chip: "text-cyan-300 border-slate-700/80 hover:border-cyan-400/50 hover:shadow-[0_0_12px_rgba(34,211,238,0.2)]",
    button:
      "border-cyan-400/25 bg-cyan-400/10 text-cyan-300 hover:bg-cyan-400/20 focus-visible:ring-cyan-400/50",
  },
  purple: {
    borderHover: "hover:border-purple-400/35",
    icon: "text-purple-300 bg-purple-400/10 border-purple-400/25 shadow-[0_0_25px_rgba(192,132,252,0.16)]",
    glow: "bg-purple-400/15",
    sparkle: "text-purple-400",
    chip: "text-purple-300 border-slate-700/80 hover:border-purple-400/50 hover:shadow-[0_0_12px_rgba(192,132,252,0.2)]",
    button:
      "border-purple-400/25 bg-purple-400/10 text-purple-300 hover:bg-purple-400/20 focus-visible:ring-purple-400/50",
  },
  emerald: {
    borderHover: "hover:border-emerald-400/35",
    icon: "text-emerald-300 bg-emerald-400/10 border-emerald-400/25 shadow-[0_0_25px_rgba(52,211,153,0.16)]",
    glow: "bg-emerald-400/15",
    sparkle: "text-emerald-400",
    chip: "text-emerald-300 border-slate-700/80 hover:border-emerald-400/50 hover:shadow-[0_0_12px_rgba(52,211,153,0.2)]",
    button:
      "border-emerald-400/25 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20 focus-visible:ring-emerald-400/50",
  },
  orange: {
    borderHover: "hover:border-orange-400/35",
    icon: "text-orange-300 bg-orange-400/10 border-orange-400/25 shadow-[0_0_25px_rgba(251,146,60,0.16)]",
    glow: "bg-orange-400/15",
    sparkle: "text-orange-400",
    chip: "text-orange-300 border-slate-700/80 hover:border-orange-400/50 hover:shadow-[0_0_12px_rgba(251,146,60,0.2)]",
    button:
      "border-orange-400/25 bg-orange-400/10 text-orange-300 hover:bg-orange-400/20 focus-visible:ring-orange-400/50",
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.85,
      ease: SMOOTH_EASE,
      when: "beforeChildren",
      staggerChildren: 0.08,
    },
  },
};

const chipVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.55, ease: SMOOTH_EASE },
  },
};

export default function OperationCard({
  title,
  description,
  operations = [],
  icon: Icon,
  accent = "cyan",
  onClick,
}) {
  const theme = ACCENT_STYLES[accent] || ACCENT_STYLES.cyan;

  return (
    <Tilt3DCard
      accent={accent}
      maxTilt={7}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      className={`h-full rounded-3xl border border-slate-800 bg-gradient-to-br from-[#151F32] to-[#0D1422] shadow-2xl transition-colors duration-700 ease-out ${theme.borderHover}`}
      innerClassName="flex flex-col p-6 sm:p-7"
    >
      {/* Clipped Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
      >
        <div
          className={`absolute -right-20 -top-20 h-60 w-60 rounded-full blur-3xl transition-transform duration-1000 ease-out group-hover:scale-150 ${theme.glow}`}
        />
      </div>

      {/* Top Row */}
      <div
        className="relative z-10 flex flex-wrap items-center justify-between gap-3"
        style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}
      >
        <motion.div
          whileHover={{ rotateY: 180, scale: 1.08 }}
          transition={{ duration: 0.95, ease: SMOOTH_EASE }}
          style={{ transformStyle: "preserve-3d", transformPerspective: 600 }}
          className={`shrink-0 rounded-2xl border p-4 ${theme.icon}`}
        >
          {Icon && <Icon size={27} />}
        </motion.div>

        <div className="flex shrink-0 items-center gap-2 rounded-full border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400">
          <Sparkles size={13} className={theme.sparkle} />
          INTERACTIVE MODULE
        </div>
      </div>

      {/* Title + Description */}
      <div
        className="relative z-10 mt-6 space-y-3"
        style={{ transform: "translateZ(14px)" }}
      >
        <h3 className="text-2xl font-black leading-snug text-white">
          {title}
        </h3>

        <p className="max-w-lg text-sm leading-7 text-slate-400">
          {description}
        </p>
      </div>

      {/* Opcode Chips */}
      {operations.length > 0 && (
        <div
          className="relative z-10 mt-6 flex flex-wrap gap-2.5"
          style={{ transform: "translateZ(18px)" }}
        >
          {operations.map((operation, index) => (
            <motion.span
              key={`${operation}-${index}`}
              variants={chipVariants}
              whileHover={{
                scale: 1.08,
                y: -3,
                transition: { duration: 0.55, ease: SMOOTH_EASE },
              }}
              transition={{ duration: 0.55, ease: SMOOTH_EASE }}
              className={`cursor-default rounded-lg border bg-slate-950/80 px-3.5 py-2 font-mono text-xs font-bold transition-all duration-700 ease-out ${theme.chip}`}
            >
              {operation}
            </motion.span>
          ))}
        </div>
      )}

      {/* CTA Button Wrapper */}
      <div
        className="relative z-10 mt-auto pt-7"
        style={{ transform: "translateZ(22px)" }}
      >
        <motion.button
          type="button"
          whileHover={{
            scale: 1.015,
            transition: { duration: 0.55, ease: SMOOTH_EASE },
          }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.55, ease: SMOOTH_EASE }}
          onClick={onClick}
          className={`group/btn relative flex w-full items-center justify-between overflow-hidden rounded-xl border px-5 py-4 text-sm font-bold transition-colors duration-700 ease-out focus-visible:outline-none focus-visible:ring-2 ${theme.button}`}
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-1000 ease-out group-hover/btn:translate-x-full" />
          <span>Open Simulator</span>
          <ArrowUpRight
            size={19}
            className="transition-transform duration-700 ease-out group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
          />
        </motion.button>
      </div>
    </Tilt3DCard>
  );
}
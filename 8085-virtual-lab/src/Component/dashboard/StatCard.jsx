import { motion } from "framer-motion";
import Tilt3DCard from "./Tilt3DCard";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const ACCENT_STYLES = {
  cyan: {
    icon: "text-cyan-300 border-cyan-400/30 bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.18)]",
    glow: "bg-cyan-400/15",
    bar: "from-cyan-400 via-blue-400 to-transparent",
    borderHover: "hover:border-cyan-400/35",
  },
  purple: {
    icon: "text-purple-300 border-purple-400/30 bg-purple-400/10 shadow-[0_0_20px_rgba(192,132,252,0.18)]",
    glow: "bg-purple-400/15",
    bar: "from-purple-400 via-fuchsia-400 to-transparent",
    borderHover: "hover:border-purple-400/35",
  },
  emerald: {
    icon: "text-emerald-300 border-emerald-400/30 bg-emerald-400/10 shadow-[0_0_20px_rgba(52,211,153,0.18)]",
    glow: "bg-emerald-400/15",
    bar: "from-emerald-400 via-cyan-400 to-transparent",
    borderHover: "hover:border-emerald-400/35",
  },
  orange: {
    icon: "text-orange-300 border-orange-400/30 bg-orange-400/10 shadow-[0_0_20px_rgba(251,146,60,0.18)]",
    glow: "bg-orange-400/15",
    bar: "from-orange-400 via-amber-400 to-transparent",
    borderHover: "hover:border-orange-400/35",
  },
};

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  accent = "cyan",
}) {
  const theme = ACCENT_STYLES[accent] || ACCENT_STYLES.cyan;

  return (
    <Tilt3DCard
      accent={accent}
      maxTilt={10}
      initial={{ opacity: 0, y: 18 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.85, ease: SMOOTH_EASE },
      }}
      className={`rounded-2xl border border-slate-800 bg-[#111827]/95 shadow-xl transition-colors duration-700 ease-out ${theme.borderHover}`}
      innerClassName="p-5"
    >
      {/* Clipped Glow + Bottom Progress Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      >
        <motion.div
          className={`absolute -right-10 -top-10 h-36 w-36 rounded-full blur-3xl ${theme.glow}`}
          animate={{ scale: [1, 1.35, 1], opacity: [0.3, 0.65, 0.3] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.2, delay: 0.25, ease: SMOOTH_EASE }}
          className={`absolute bottom-0 left-0 h-[2px] bg-gradient-to-r ${theme.bar}`}
        />
      </div>

      <div
        className="relative flex items-start justify-between gap-4"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div style={{ transform: "translateZ(18px)" }}>
          <p className="text-sm text-slate-400">{title}</p>

          <motion.h3
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.75, ease: SMOOTH_EASE }}
            className="mt-3 text-3xl font-black tracking-tight text-white"
          >
            {value}
          </motion.h3>
        </div>

        {/* 3D Floating Icon */}
        <motion.div
          initial={{ z: 32 }}
          animate={{ y: [0, -5, 0], rotate: [0, 4, 0], z: 32 }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className={`shrink-0 rounded-xl border p-3 ${theme.icon}`}
        >
          {Icon && <Icon size={23} />}
        </motion.div>
      </div>

      <p
        className="relative mt-5 text-xs leading-5 text-slate-400"
        style={{ transform: "translateZ(12px)" }}
      >
        {description}
      </p>
    </Tilt3DCard>
  );
}
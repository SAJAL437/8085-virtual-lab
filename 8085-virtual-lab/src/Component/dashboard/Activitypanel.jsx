import { motion } from "framer-motion";
import { Clock3, Calculator, Binary, Cpu, CheckCircle2 } from "lucide-react";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const activities = [
  {
    title: "Arithmetic Module",
    detail: "ADD instruction demonstration",
    time: "Sample",
    icon: Calculator,
    color: "text-cyan-400",
    glow: "rgba(34,211,238,0.22)",
  },
  {
    title: "Logical Module",
    detail: "AND instruction demonstration",
    time: "Sample",
    icon: Binary,
    color: "text-purple-400",
    glow: "rgba(192,132,252,0.22)",
  },
  {
    title: "Processor Architecture",
    detail: "8085 component overview",
    time: "Sample",
    icon: Cpu,
    color: "text-emerald-400",
    glow: "rgba(52,211,153,0.22)",
  },
];

export default function ActivityPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: SMOOTH_EASE },
      }}
      viewport={{ once: true, amount: 0.15 }}
      className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] p-6 shadow-xl"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Recent Activity</h3>
          <p className="mt-1 text-xs text-slate-500">
            Example learning activities
          </p>
        </div>
        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-2.5 text-cyan-400">
          <Clock3 size={19} />
        </div>
      </div>

      <div className="relative mt-7 space-y-6">
        {/* Vertical timeline track + animated pulse */}
        <div className="absolute bottom-4 left-6 top-4 w-px overflow-hidden bg-slate-800">
          <motion.div
            animate={{ y: ["-100%", "300%"] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
            className="h-12 w-full bg-gradient-to-b from-transparent via-cyan-400 to-transparent"
          />
        </div>

        {activities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <motion.div
              key={activity.title}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{
                opacity: 1,
                x: 0,
                transition: {
                  duration: 0.8,
                  delay: index * 0.14,
                  ease: SMOOTH_EASE,
                },
              }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{
                x: 6,
                scale: 1.01,
                transition: { duration: 0.55, ease: SMOOTH_EASE },
              }}
              transition={{ duration: 0.55, ease: SMOOTH_EASE }}
              className="group relative flex items-center gap-4 rounded-xl border border-transparent p-2 transition-colors duration-700 ease-out hover:border-slate-800 hover:bg-slate-900/50"
            >
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 0px rgba(0,0,0,0)",
                    `0 0 18px ${activity.glow}`,
                    "0 0 0px rgba(0,0,0,0)",
                  ],
                }}
                transition={{
                  duration: 3.5,
                  delay: index * 0.6,
                  repeat: Infinity,
                }}
                className={`relative z-10 rounded-xl border border-slate-700 bg-[#111827] p-3 transition-transform duration-700 ease-out group-hover:scale-110 ${activity.color}`}
              >
                <Icon size={20} />
              </motion.div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-200 transition-colors duration-500 group-hover:text-white">
                  {activity.title}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {activity.detail}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1 rounded-full border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-[10px] text-slate-400">
                <CheckCircle2 size={12} className="text-emerald-400" />
                {activity.time}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
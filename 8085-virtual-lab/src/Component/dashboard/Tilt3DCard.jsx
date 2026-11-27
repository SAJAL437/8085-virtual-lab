import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const SPOTLIGHT_COLORS = {
  cyan: "rgba(34, 211, 238, 0.16)",
  purple: "rgba(192, 132, 252, 0.16)",
  emerald: "rgba(52, 211, 153, 0.16)",
  orange: "rgba(251, 146, 60, 0.16)",
};

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

export default function Tilt3DCard({
  children,
  className = "",
  innerClassName = "",
  accent = "cyan",
  maxTilt = 9,
  as = "div",
  onClick,
  type = "button",
  ...motionProps
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Ultra-smooth spring physics for fluid 3D tilt and gentle return
  const smoothX = useSpring(mouseX, { stiffness: 55, damping: 18, mass: 1.1 });
  const smoothY = useSpring(mouseY, { stiffness: 55, damping: 18, mass: 1.1 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);

    event.currentTarget.style.setProperty("--spot-x", `${px * 100}%`);
    event.currentTarget.style.setProperty("--spot-y", `${py * 100}%`);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const MotionTag = as === "button" ? motion.button : motion.div;
  const spotColor = SPOTLIGHT_COLORS[accent] || SPOTLIGHT_COLORS.cyan;

  return (
    <MotionTag
      type={as === "button" ? type : undefined}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        transformPerspective: 1100,
      }}
      whileHover={{
        scale: 1.018,
        y: -5,
        transition: { duration: 0.7, ease: SMOOTH_EASE },
      }}
      whileTap={
        as === "button"
          ? { scale: 0.985, transition: { duration: 0.25, ease: SMOOTH_EASE } }
          : undefined
      }
      transition={{ duration: 0.75, ease: SMOOTH_EASE }}
      className={`group relative ${className}`}
      {...motionProps}
    >
      {/* Dynamic 3D spotlight glare */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
          style={{
            background: `radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotColor}, transparent 72%)`,
          }}
        />
      </div>

      <div
        className={`relative h-full w-full ${innerClassName}`}
        style={{ transformStyle: "preserve-3d" }}
      >
        {children}
      </div>
    </MotionTag>
  );
}
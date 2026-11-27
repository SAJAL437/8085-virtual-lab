
import { useState } from "react";
import { motion } from "framer-motion";
import {
  GraduationCap,
  Cpu,
  Layers,
  Flag,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
} from "lucide-react";

import Tilt3DCard from "../dashboard/Tilt3DCard";

const SMOOTH_EASE = [0.16, 1, 0.3, 1];

const TOPICS = [
  {
    title: "8085 Bus Architecture",
    accent: "cyan",
    icon: Cpu,
    summary:
      "The 8085 uses a 16-bit Address Bus (64 KB memory), an 8-bit multiplexed Address/Data Bus (AD0–AD7), and the ALE signal for demultiplexing.",
    points: [
      "Address Bus: Unidirectional (A15–A8 + AD7–AD0)",
      "Data Bus: Bidirectional 8-bit (D7–D0)",
      "Maximum Memory: 2^16 = 65,536 bytes (64 KB)",
    ],
  },
  {
    title: "Addressing Modes",
    accent: "purple",
    icon: Layers,
    summary:
      "The Intel 8085 supports five primary addressing modes that define how instructions locate and access operands.",
    points: [
      "Immediate: MVI A, 25H (operand embedded in instruction)",
      "Register: ADD B (operand resides in an internal register)",
      "Direct: LDA 2050H (16-bit memory address specified)",
      "Indirect: MOV A, M (HL register pair acts as pointer)",
    ],
  },
  {
    title: "Flag Register Rules",
    accent: "emerald",
    icon: Flag,
    summary:
      "After arithmetic and logical operations, the ALU updates five condition flags with specific hardware rules for INR/DCR and bitwise instructions.",
    points: [
      "INR / DCR: Carry Flag (CY) is NOT affected",
      "ANA / ANI: Forces AC = 1 and resets CY = 0",
      "ORA / XRA: Resets both AC = 0 and CY = 0",
    ],
  },
];

const QUIZ = [
  {
    question:
      "How much total memory can the Intel 8085 microprocessor address?",
    options: ["16 KB", "32 KB", "64 KB", "128 KB"],
    answer: 2,
    explanation:
      "The 8085 has a 16-bit address bus, allowing 2^16 = 65,536 locations (64 KB).",
  },
  {
    question:
      "Which flag is NOT affected by INR and DCR instructions?",
    options: ["Zero (Z)", "Sign (S)", "Parity (P)", "Carry (CY)"],
    answer: 3,
    explanation:
      "INR and DCR update S, Z, AC, and P flags, while the Carry flag (CY) remains unchanged.",
  },
  {
    question:
      "What are the AC and CY flag states after executing ANA B?",
    options: [
      "AC=0, CY=0",
      "AC=1, CY=0",
      "AC=0, CY=1",
      "AC=1, CY=1",
    ],
    answer: 1,
    explanation:
      "ANA and ANI instructions always set AC = 1 and reset CY = 0.",
  },
  {
    question:
      "What is the most common use of the XRA A instruction?",
    options: [
      "Clear the stack pointer",
      "Clear the Accumulator to 00H and CY=0",
      "Copy data between registers",
      "Halt the microprocessor",
    ],
    answer: 1,
    explanation:
      "XORing any register with itself yields 00H. XRA A clears the Accumulator and resets CY and AC.",
  },
  {
    question:
      "Which 16-bit register holds the address of the next instruction to be fetched?",
    options: [
      "Stack Pointer (SP)",
      "Instruction Register (IR)",
      "Program Counter (PC)",
      "HL Register Pair",
    ],
    answer: 2,
    explanation:
      "The Program Counter (PC) holds the address of the next instruction to be fetched from memory.",
  },
  {
    question:
      "What is the function of the ALE (Address Latch Enable) pin on the 8085?",
    options: [
      "Enable interrupts",
      "Demultiplex the AD0–AD7 Address/Data bus",
      "Reset the Accumulator",
      "Control serial I/O transmission",
    ],
    answer: 1,
    explanation:
      "ALE goes high during T1 of a machine cycle to latch the lower 8-bit address (A7–A0) from AD7–AD0.",
  },
  {
    question:
      "How does the CMP R instruction affect the Accumulator (A)?",
    options: [
      "Stores A - R in A",
      "Clears A to 00H",
      "Updates flags only; A remains unchanged",
      "Swaps A and R",
    ],
    answer: 2,
    explanation:
      "CMP R internally computes A - R to update S, Z, AC, P, and CY flags without modifying A.",
  },
  {
    question:
      "Which instruction converts a binary sum in the Accumulator into packed BCD?",
    options: ["CMA", "DAA", "RLC", "CMC"],
    answer: 1,
    explanation:
      "DAA (Decimal Adjust Accumulator) adjusts an 8-bit binary sum into two BCD digits using AC and CY.",
  },
  {
    question:
      "How many bytes long is the LDA 2050H instruction?",
    options: ["1 Byte", "2 Bytes", "3 Bytes", "4 Bytes"],
    answer: 2,
    explanation:
      "LDA addr is a 3-byte instruction: 1 byte for the opcode (3AH) and 2 bytes for the 16-bit address.",
  },
  {
    question:
      "What happens to the Stack Pointer (SP) when a PUSH instruction executes?",
    options: [
      "SP increments by 2",
      "SP decrements by 2",
      "SP increments by 1",
      "SP remains unchanged",
    ],
    answer: 1,
    explanation:
      "The 8085 stack grows downward in memory, so PUSH decrements SP by 2 to store a 16-bit register pair.",
  },
];

export default function LearningCentre() {
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const answeredCount = Object.keys(selectedAnswers).length;

  const score = QUIZ.reduce(
    (acc, q, i) =>
      selectedAnswers[i] === q.answer ? acc + 1 : acc,
    0
  );

  const progressPct = Math.round(
    (answeredCount / QUIZ.length) * 100
  );

  const isQuizComplete = answeredCount === QUIZ.length;

  const resetQuiz = () => {
    setSelectedAnswers({});
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: SMOOTH_EASE }}
      className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-8"
    >
      {/* Header */}
      <div className="rounded-2xl border border-slate-800 bg-[#101829]/90 p-6">
        <p className="text-xs font-bold tracking-[2px] text-emerald-400">
          CONCEPTUAL GUIDE & QUIZ
        </p>

        <h1 className="mt-1.5 flex items-center gap-3 text-3xl font-black text-white">
          <GraduationCap
            className="text-emerald-300"
            size={30}
          />
          8085 Learning Centre
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Review core 8085 microprocessor concepts and test your
          knowledge with the interactive quiz below.
        </p>
      </div>

      {/* 3D Concept Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {TOPICS.map((topic, index) => {
          const Icon = topic.icon;

          return (
            <Tilt3DCard
              key={topic.title}
              accent={topic.accent}
              maxTilt={8}
              initial={{ opacity: 0, y: 18 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  duration: 0.8,
                  delay: index * 0.1,
                  ease: SMOOTH_EASE,
                },
              }}
              className="rounded-3xl border border-slate-800 bg-gradient-to-br from-[#141E33] to-[#0B111E] shadow-xl transition-colors duration-700 hover:border-cyan-400/35"
              innerClassName="p-6"
            >
              <div
                className="flex items-center gap-3"
                style={{ transform: "translateZ(18px)" }}
              >
                <div className="rounded-xl border border-cyan-400/25 bg-cyan-400/10 p-3 text-cyan-300">
                  <Icon size={22} />
                </div>

                <h2 className="text-lg font-black text-white">
                  {topic.title}
                </h2>
              </div>

              <p
                className="mt-4 text-xs leading-6 text-slate-400"
                style={{ transform: "translateZ(12px)" }}
              >
                {topic.summary}
              </p>

              <ul
                className="mt-4 space-y-2 border-t border-slate-800 pt-4 text-xs text-slate-300"
                style={{ transform: "translateZ(14px)" }}
              >
                {topic.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Tilt3DCard>
          );
        })}
      </div>

      {/* Interactive Quiz Section */}
      <div className="rounded-3xl border border-purple-400/20 bg-gradient-to-br from-[#14192E] to-[#0B111E] p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-purple-400/30 bg-purple-400/10 p-3 text-purple-300">
              <Award size={22} />
            </div>

            <div>
              <h2 className="text-xl font-black text-white">
                8085 Quick Knowledge Check ({QUIZ.length} Questions)
              </h2>

              <p className="text-xs text-slate-400">
                Score: {score} / {QUIZ.length} ({answeredCount} answered)
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{
              scale: 1.03,
              transition: {
                duration: 0.45,
                ease: SMOOTH_EASE,
              },
            }}
            whileTap={{ scale: 0.97 }}
            onClick={resetQuiz}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-slate-300 transition-colors duration-500 hover:border-cyan-400/40 hover:text-white"
          >
            <RotateCcw size={14} />
            Reset Quiz
          </motion.button>
        </div>

        {/* Quiz Progress Bar */}
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-800">
          <motion.div
            animate={{ width: `${progressPct}%` }}
            transition={{
              duration: 0.7,
              ease: SMOOTH_EASE,
            }}
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {QUIZ.map((q, qIdx) => {
            const chosen = selectedAnswers[qIdx];
            const isAnswered = chosen !== undefined;

            return (
              <motion.div
                key={q.question}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.75,
                    delay: (qIdx % 2) * 0.1,
                    ease: SMOOTH_EASE,
                  },
                }}
                viewport={{ once: true, amount: 0.15 }}
                className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"
              >
                <p className="text-sm font-bold text-white">
                  Q{qIdx + 1}. {q.question}
                </p>

                <div className="mt-4 space-y-2">
                  {q.options.map((option, optIdx) => {
                    const isPicked = chosen === optIdx;
                    const isCorrect = q.answer === optIdx;

                    let optionStyle =
                      "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40 hover:text-white";

                    if (isAnswered) {
                      if (isCorrect) {
                        optionStyle =
                          "border-emerald-400/50 bg-emerald-400/15 text-emerald-300";
                      } else if (isPicked) {
                        optionStyle =
                          "border-red-400/50 bg-red-400/15 text-red-300";
                      } else {
                        optionStyle =
                          "border-slate-800 bg-slate-900/50 text-slate-500";
                      }
                    }

                    return (
                      <motion.button
                        key={option}
                        type="button"
                        whileHover={
                          !isAnswered
                            ? {
                                x: 4,
                                transition: {
                                  duration: 0.4,
                                  ease: SMOOTH_EASE,
                                },
                              }
                            : {}
                        }
                        whileTap={!isAnswered ? { scale: 0.99 } : {}}
                        disabled={isAnswered}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({
                            ...prev,
                            [qIdx]: optIdx,
                          }))
                        }
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors duration-500 ease-out disabled:cursor-default ${optionStyle}`}
                      >
                        <span>{option}</span>

                        {isAnswered && isCorrect && (
                          <CheckCircle2
                            size={15}
                            className="text-emerald-400"
                          />
                        )}

                        {isAnswered && isPicked && !isCorrect && (
                          <XCircle
                            size={15}
                            className="text-red-400"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      ease: SMOOTH_EASE,
                    }}
                    className="mt-3 text-xs leading-5 text-cyan-300/90"
                  >
                    {q.explanation}
                  </motion.p>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Quiz Completion Result */}
        {isQuizComplete && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: SMOOTH_EASE }}
            className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-center"
          >
            <Award
              size={32}
              className="mx-auto text-emerald-300"
            />

            <h3 className="mt-2 text-lg font-black text-white">
              Quiz Completed!
            </h3>

            <p className="mt-1 text-sm text-slate-300">
              You scored {score} out of {QUIZ.length}.
            </p>

            <p className="mt-2 text-xs font-semibold text-emerald-300">
              {score === QUIZ.length
                ? "Excellent! All answers are correct."
                : score >= 7
                  ? "Great work! You have a good understanding of 8085."
                  : "Keep practicing. Revise the explanations and try again."}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

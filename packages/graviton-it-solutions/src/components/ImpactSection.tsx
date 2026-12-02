import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useIsMobile } from "@graviton/hooks/use-mobile";

type Phase = "morning" | "day" | "afternoon" | "night";

interface TimelineItem {
  time: string;
  suffix: string;
  phase: Phase;
  text: string;
}

const timeline: TimelineItem[] = [
  {
    time: "07:30",
    suffix: "am",
    phase: "morning",
    text: "Recruiters and HR managers review incoming applications, pipeline health, and interview schedules.",
  },
  {
    time: "08:20",
    suffix: "am",
    phase: "morning",
    text: "Automated candidate capture syncs new applications across job boards and career portals into Dragonfly DB.",
  },
  {
    time: "08:45",
    suffix: "am",
    phase: "morning",
    text: "AI resume parser screens candidatures, matching skill competencies and ranking top candidate profiles.",
  },
  {
    time: "09:00",
    suffix: "am",
    phase: "morning",
    text: "Recruiter outreach begins with automated interview invites and self-service candidate scheduling.",
  },
  {
    time: "10:00",
    suffix: "am",
    phase: "day",
    text: "Real-time pipeline dashboards give hiring teams complete visibility into candidature progression.",
  },
  {
    time: "01:00",
    suffix: "pm",
    phase: "afternoon",
    text: "Employees interact with the HRMS portal for leave approvals, attendance tracking, and internal opportunities.",
  },
  {
    time: "03:30",
    suffix: "pm",
    phase: "afternoon",
    text: "Digital offer letters progress with automated document verification, background checks, and e-signatures.",
  },
  {
    time: "05:20",
    suffix: "pm",
    phase: "afternoon",
    text: "HR service desk resolves employee requests and automates day-one onboarding asset provisioning.",
  },
  {
    time: "07:30",
    suffix: "pm",
    phase: "night",
    text: "Automated Dragonfly DB webhook sync executes seamless database updates across candidate and employee records.",
  },
  {
    time: "08:20",
    suffix: "pm",
    phase: "night",
    text: "Workforce analytics process daily metrics to generate recruitment velocity and retention reports.",
  },
  {
    time: "10:30",
    suffix: "pm",
    phase: "night",
    text: "AI-driven talent intelligence optimizes job postings, sourcing channels, and headcount forecasting.",
  },
  {
    time: "07:00",
    suffix: "am",
    phase: "morning",
    text: "A new day begins with smarter hiring pipelines, engaged employees, and unified HR intelligence.",
  },
];

const CURVE_VIEWBOX_HEIGHT = 320;
const CURVE_EDGE_Y = 260;
const SLOT_BUFFER = 3;

const PHASE_META: Record<Phase, { bg: string; pillBg: string; phaseIndex: 0 | 1 | 2 }> = {
  morning: { bg: "#eef7ff", pillBg: "#a8d2f2", phaseIndex: 0 },
  day: { bg: "#f3f3f3", pillBg: "#a8d2f2", phaseIndex: 0 },
  afternoon: { bg: "#fff5ea", pillBg: "#fcd34d", phaseIndex: 1 },
  night: { bg: "#1b2135", pillBg: "#1e293b", phaseIndex: 2 },
};

const PHASE_BUTTONS = [
  { target: 0, label: "Morning", bubbleLeft: "14px" },
  { target: 5, label: "Afternoon", bubbleLeft: "112px" },
  { target: 8, label: "Night", bubbleLeft: "210px" },
] as const;

const TIMELINE_LAYOUT = {
  mobile: {
    spacing: 0.36,
    maxVisibleOffset: 1,
    steps: [0, 1, 2],
    yValues: [0, 154, 214],
    scaleValues: [1, 0.72, 0.58],
    opacitySteps: [0, 1, 1.45],
    opacityValues: [1, 0.55, 0],
  },
  desktop: {
    spacing: 0.2,
    maxVisibleOffset: 2,
    steps: [0, 1, 2, 3],
    yValues: [0, 184, 248, 290],
    scaleValues: [1, 0.82, 0.7, 0.6],
    opacitySteps: [0, 1, 2, 2.45],
    opacityValues: [1, 0.6, 0.28, 0],
  },
} as const;

type TimelineLayout = (typeof TIMELINE_LAYOUT)[keyof typeof TIMELINE_LAYOUT];

function wrapIndex(index: number): number {
  return ((index % timeline.length) + timeline.length) % timeline.length;
}

/**
 * Evaluates normalized vertical position along `M0 260 Q800 0 1600 260`
 * inside `viewBox="0 0 1600 320"`. Since control point X is centered at 800,
 * normalized X equals `t` directly across `preserveAspectRatio="none"`.
 */
function getCurveYPercent(t: number): number {
  const y = CURVE_EDGE_Y * (1 - 2 * t * (1 - t));
  return (y / CURVE_VIEWBOX_HEIGHT) * 100;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function interpolatePiecewise(
  d: number,
  breakpoints: readonly number[],
  values: readonly number[],
  smoothFirstSegment = false,
): number {
  if (d <= breakpoints[0]) return values[0];
  for (let i = 0; i < breakpoints.length - 1; i++) {
    const start = breakpoints[i];
    const end = breakpoints[i + 1];
    if (d <= end) {
      let ratio = (d - start) / (end - start);
      if (smoothFirstSegment && i === 0) {
        ratio = smoothstep(0, 1, ratio);
      }
      return values[i] + ratio * (values[i + 1] - values[i]);
    }
  }
  return values[values.length - 1];
}

const descriptionVariants = {
  enter: (dir: number) => ({ x: dir * 24 }),
  center: { x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -24, y: -4 }),
};

interface ActiveDescriptionProps {
  slot: number;
  text: string;
  direction: number;
  dark: boolean;
  smoothIndex: MotionValue<number>;
}

function ActiveDescription({ slot, text, direction, dark, smoothIndex }: ActiveDescriptionProps) {
  const opacity = useTransform(smoothIndex, (s) => 1 - smoothstep(0.02, 0.24, Math.abs(slot - s)));
  const y = useTransform(smoothIndex, (s) => 10 * smoothstep(0, 0.24, Math.abs(slot - s)));

  return (
    <motion.p
      custom={direction}
      variants={descriptionVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{
        opacity: { duration: 0.14, ease: "easeOut" },
        x: { type: "spring", stiffness: 220, damping: 24 },
        y: { duration: 0.14, ease: "easeOut" },
      }}
      style={{ opacity, y }}
      className={`absolute inset-x-0px top-0px text-base sm:text-lg xl:text-2xl leading-snug transition-colors duration-500 ${
        dark ? "text-white" : "text-graviton-dark"
      }`}
    >
      {text}
    </motion.p>
  );
}

interface TimelineSlotProps {
  slot: number;
  item: TimelineItem;
  smoothIndex: MotionValue<number>;
  isActive: boolean;
  isSelectable: boolean;
  onSelect: (slot: number) => void;
}

function TimelineDot({
  slot,
  item,
  smoothIndex,
  spacing,
  isActive,
  isSelectable,
  onSelect,
}: TimelineSlotProps & { spacing: number }) {
  const edgeOffset = 0.5 / spacing;
  const offscreenStart = edgeOffset + 0.06;
  const offscreenEnd = edgeOffset + 0.22;

  const relOffset = useTransform(smoothIndex, (s) => slot - s);
  const t = useTransform(relOffset, (r) => 0.5 + r * spacing);
  const left = useTransform(t, (val) => `${val * 100}%`);
  const top = useTransform(t, (val) => `${getCurveYPercent(val)}%`);

  const scale = useTransform(relOffset, (r) => {
    const d = Math.abs(r);
    return d <= 1 ? 1 - d * (1 - 16 / 30) : 16 / 30;
  });

  const opacity = useTransform(relOffset, (r) => {
    const d = Math.abs(r);
    if (d <= offscreenStart) return 1;
    if (d >= offscreenEnd) return 0;
    return 1 - (d - offscreenStart) / (offscreenEnd - offscreenStart);
  });

  return (
    <motion.button
      type="button"
      onClick={() => isSelectable && onSelect(slot)}
      tabIndex={isSelectable ? 0 : -1}
      aria-label={`Jump to ${item.time} ${item.suffix}`}
      style={{ left, top, x: "-50%", y: "-50%", scale, opacity }}
      className={`absolute w-30px h-30px rounded-full bg-graviton-orange transition-shadow duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-graviton-orange/40 ${
        isActive
          ? "shadow-dot-active z-20"
          : isSelectable
            ? "hover:shadow-dot-hover cursor-pointer z-10"
            : "pointer-events-none z-0"
      }`}
    />
  );
}

interface TimelineTimeItemProps extends TimelineSlotProps {
  layout: TimelineLayout;
  dark: boolean;
}

function TimelineTimeItem({
  slot,
  item,
  smoothIndex,
  layout,
  dark,
  isActive,
  isSelectable,
  onSelect,
}: TimelineTimeItemProps) {
  const relOffset = useTransform(smoothIndex, (s) => slot - s);
  const left = useTransform(relOffset, (r) => `${(0.5 + r * layout.spacing) * 100}%`);
  const y = useTransform(relOffset, (r) =>
    interpolatePiecewise(Math.abs(r), layout.steps, layout.yValues, true),
  );
  const scale = useTransform(relOffset, (r) =>
    interpolatePiecewise(Math.abs(r), layout.steps, layout.scaleValues),
  );
  const opacity = useTransform(relOffset, (r) =>
    interpolatePiecewise(Math.abs(r), layout.opacitySteps, layout.opacityValues),
  );

  return (
    <motion.div
      style={{ left, top: 0, x: "-50%", y, scale, opacity }}
      className={`absolute text-center origin-top ${
        isSelectable ? "pointer-events-auto" : "pointer-events-none"
      } ${isActive ? "z-20" : "z-10"}`}
    >
      <button
        type="button"
        onClick={() => isSelectable && onSelect(slot)}
        tabIndex={isSelectable ? 0 : -1}
        aria-label={`Select ${item.time} ${item.suffix}`}
        className={`relative inline-block text-3.25rem sm:text-4.25rem lg:text-5.5rem xl:text-6rem leading-none tracking-neg-0.05em transition-colors duration-500 focus:outline-none ${
          isActive
            ? dark
              ? "text-white"
              : "text-graviton-dark"
            : dark
              ? "text-white/55 hover:text-white/80 cursor-pointer"
              : "text-steel-grey hover:text-slate-muted cursor-pointer"
        }`}
      >
        {item.time}
        {item.suffix && (
          <motion.span
            initial={false}
            animate={{ opacity: isActive ? 0.55 : 0 }}
            transition={{ duration: 0.25 }}
            className="absolute left-full bottom-0.12em ml-6px text-1.1rem sm:text-1.4rem lg:text-1.85rem tracking-wide font-normal pointer-events-none"
          >
            {item.suffix}
          </motion.span>
        )}
      </button>
    </motion.div>
  );
}

export default function ImpactSection() {
  const isMobile = useIsMobile();
  const [virtualIndex, setVirtualIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [windowBounds, setWindowBounds] = useState<[number, number]>([-SLOT_BUFFER, SLOT_BUFFER]);

  const smoothIndex = useSpring(0, { stiffness: 120, damping: 20, mass: 0.85 });

  const active = wrapIndex(virtualIndex);
  const current = timeline[active];
  const dark = current.phase === "night";
  const phaseMeta = PHASE_META[current.phase];
  const layout = isMobile ? TIMELINE_LAYOUT.mobile : TIMELINE_LAYOUT.desktop;

  const navigateToVirtual = useCallback(
    (nextVirtual: number) => {
      if (nextVirtual === virtualIndex) return;
      const currentSmooth = smoothIndex.get();
      const minSlot = Math.floor(Math.min(currentSmooth, nextVirtual)) - SLOT_BUFFER;
      const maxSlot = Math.ceil(Math.max(currentSmooth, nextVirtual)) + SLOT_BUFFER;

      setDirection(nextVirtual > virtualIndex ? 1 : -1);
      setWindowBounds((prev) => [
        Math.max(Math.min(prev[0], minSlot), nextVirtual - 14),
        Math.min(Math.max(prev[1], maxSlot), nextVirtual + 14),
      ]);
      setVirtualIndex(nextVirtual);
      smoothIndex.set(nextVirtual);
    },
    [smoothIndex, virtualIndex],
  );

  useEffect(() => {
    const trimToActiveWindow = () => {
      setWindowBounds((prev) => {
        const targetMin = virtualIndex - SLOT_BUFFER;
        const targetMax = virtualIndex + SLOT_BUFFER;
        return prev[0] === targetMin && prev[1] === targetMax ? prev : [targetMin, targetMax];
      });
    };

    const unsubChange = smoothIndex.on("change", (latest) => {
      if (Math.abs(latest - virtualIndex) < 0.01 && Math.abs(smoothIndex.getVelocity()) < 0.05) {
        trimToActiveWindow();
      }
    });
    const unsubFinish = smoothIndex.on("animationComplete", trimToActiveWindow);

    return () => {
      unsubChange();
      unsubFinish();
    };
  }, [virtualIndex, smoothIndex]);

  const handlePhaseJump = (targetPhaseIndex: 0 | 1 | 2) => {
    const targetActive = PHASE_BUTTONS[targetPhaseIndex].target;
    if (targetActive === active) return;

    let delta: number;
    if (targetPhaseIndex > phaseMeta.phaseIndex) {
      delta = (targetActive - active + timeline.length) % timeline.length;
    } else if (targetPhaseIndex < phaseMeta.phaseIndex) {
      delta = -((active - targetActive + timeline.length) % timeline.length);
    } else {
      delta = targetActive - active;
      if (delta > timeline.length / 2) delta -= timeline.length;
      if (delta < -timeline.length / 2) delta += timeline.length;
    }

    navigateToVirtual(virtualIndex + delta);
  };

  const slotItems = Array.from({ length: windowBounds[1] - windowBounds[0] + 1 }, (_, i) => {
    const slot = windowBounds[0] + i;
    return {
      slot,
      item: timeline[wrapIndex(slot)],
      isActive: slot === virtualIndex,
      isSelectable: Math.abs(slot - virtualIndex) <= layout.maxVisibleOffset,
    };
  });

  const headingTone = dark ? "text-white" : "text-graviton-dark";

  return (
    <motion.section
      id="impact"
      data-section="impact"
      data-label="Daily Impact"
      animate={{ backgroundColor: phaseMeta.bg }}
      transition={{ duration: 0.6 }}
      className="w-screen min-h-screen flex items-center justify-center overflow-hidden"
    >
      <div className="w-full pt-80px pb-64px sm:pt-96px sm:pb-32px relative">
        {/* HEADER SECTION */}
        <div className="w-full max-w-1920px mx-auto px-16px sm:px-24px">
          <div className="max-w-1060px mb-16px sm:mb-24px lg:mb-32px px-8px sm:px-24px lg:ml-48px">
            <h1
              className={`text-2rem sm:text-2.75rem lg:text-3.25rem xl:text-4rem leading-1.1 tracking-neg-0.02em transition-colors duration-500 ${headingTone}`}
            >
              Empowering every moment of <br className="hidden sm:inline" />
              the workforce lifecycle
            </h1>

            <p
              className={`mt-12px sm:mt-16px text-base sm:text-lg xl:text-xl leading-snug max-w-780px transition-colors duration-500 ${
                dark ? "text-white/70" : "text-slate-muted"
              }`}
            >
              From first candidate application to tenured employee milestones, our HR CRM powers
              seamless talent operations across global enterprises.
            </p>
          </div>
        </div>

        {/* TIMELINE STAGE (TIME LABELS + DESCRIPTION + CURVE + DOTS) */}
        <div className="relative z-10 w-full h-370px sm:h-410px lg:h-430px overflow-hidden select-none">
          {slotItems.map((entry) => (
            <TimelineTimeItem
              key={entry.slot}
              {...entry}
              smoothIndex={smoothIndex}
              layout={layout}
              dark={dark}
              onSelect={navigateToVirtual}
            />
          ))}

          {/* CENTER DESCRIPTION TEXT (pinned cleanly above the curve peak) */}
          <div className="absolute left-1/2 -translate-x-1/2 top-76px sm:top-90px lg:top-98px xl:top-100px w-90vw max-w-340px xl:w-400px text-center pointer-events-none z-20">
            <AnimatePresence initial={false} custom={direction}>
              <ActiveDescription
                key={virtualIndex}
                slot={virtualIndex}
                text={current.text}
                direction={direction}
                dark={dark}
                smoothIndex={smoothIndex}
              />
            </AnimatePresence>
          </div>

          {/* CURVE & NAVIGABLE DOTS */}
          <div className="absolute inset-x-0px bottom-0px h-240px sm:h-275px lg:h-290px">
            <svg
              viewBox="0 0 1600 320"
              className="w-full h-full overflow-visible pointer-events-none"
              preserveAspectRatio="none"
            >
              <path
                d="M0 260 Q800 0 1600 260"
                fill="none"
                stroke="#ff5a1f"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {slotItems.map((entry) => (
              <TimelineDot
                key={entry.slot}
                {...entry}
                smoothIndex={smoothIndex}
                spacing={layout.spacing}
                onSelect={navigateToVirtual}
              />
            ))}
          </div>
        </div>

        {/* CONTROLS */}
        <div className="w-full max-w-1920px mx-auto px-16px sm:px-24px">
          <div className="relative z-20 mt-8px sm:mt-16px flex items-center justify-center gap-24px sm:gap-44px">
            <button
              type="button"
              onClick={() => navigateToVirtual(virtualIndex - 1)}
              aria-label="Previous timeline milestone"
              className={`hover:scale-110 transition cursor-pointer ${headingTone}`}
            >
              <ArrowLeft className="w-36px sm:w-48px h-auto" />
            </button>

            <motion.div
              animate={{ backgroundColor: phaseMeta.pillBg }}
              transition={{ duration: 0.5 }}
              className="relative w-280px h-82px rounded-full flex items-center justify-between px-14px shadow-md scale-90 sm:scale-100"
            >
              {PHASE_BUTTONS.map((btn, pIndex) => (
                <button
                  type="button"
                  key={btn.label}
                  onClick={() => handlePhaseJump(pIndex as 0 | 1 | 2)}
                  className="w-56px h-56px rounded-full flex items-center justify-center z-10 focus:outline-none cursor-pointer"
                  aria-label={`Jump to ${btn.label}`}
                >
                  <div
                    className={`w-16px h-16px rounded-full transition-opacity duration-300 ${
                      dark ? "bg-white/40" : "bg-graviton-dark/30"
                    } ${phaseMeta.phaseIndex === pIndex ? "opacity-0" : "opacity-100"}`}
                  />
                </button>
              ))}

              <motion.div
                className="absolute top-13px w-56px h-56px rounded-full bg-white shadow-lg flex items-center justify-center z-20 pointer-events-none"
                animate={{ left: PHASE_BUTTONS[phaseMeta.phaseIndex].bubbleLeft }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                {dark ? (
                  <Moon className="w-28px h-28px text-graviton-dark" />
                ) : (
                  <Sun
                    className={`w-28px h-28px ${
                      current.phase === "afternoon" ? "text-amber-600" : "text-graviton-dark"
                    }`}
                  />
                )}
              </motion.div>
            </motion.div>

            <button
              type="button"
              onClick={() => navigateToVirtual(virtualIndex + 1)}
              aria-label="Next timeline milestone"
              className={`hover:scale-110 transition cursor-pointer ${headingTone}`}
            >
              <ArrowRight className="w-36px sm:w-48px h-auto" />
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

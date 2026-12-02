import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const stats = [
  { value: "2M+", label: "candidates & applications processed" },
  { value: "850+", label: "enterprise employers & HR teams" },
  { value: "99.8%", label: "onboarding compliance & uptime" },
];

export default function AboutStatsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <section
      ref={ref}
      id="about-stats"
      data-section="about-stats"
      data-label="Stats"
      className="py-48px sm:py-64px bg-background"
    >
      <div className="max-w-1400px mx-auto px-16px sm:px-24px">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-24px sm:gap-32px text-center">
          {stats.map((s, i) => (
            <motion.div
              key={s.value}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.15 * i }}
            >
              <p className="text-4xl sm:text-5xl md:text-8xl text-primary">{s.value}</p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-8px">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";

const cards = [
  {
    title: "Complete HR & Recruitment CRM",
    desc: "End-to-end recruitment ATS, applicant tracking, and pipeline management with automated job distribution.",
  },
  {
    title: "AI-Powered Candidature Screening",
    desc: "Intelligent resume parsing, automated scoring, and smart scheduling integrated directly into recruiter workflows.",
  },
  {
    title: "Digital Onboarding & Verification",
    desc: "Automate document verification, background checks, digital contract signing, and day-one readiness.",
  },
  {
    title: "Total Employee Lifecycle Suite",
    desc: "Centralized employee directory, digital org charts, attendance tracking, leave workflows, and appraisals.",
  },
  {
    title: "Sub-Second Multi-Tenant Portals",
    desc: "Dedicated portals for Candidates, HR Recruiters, and Super Admins powered by Dragonfly DB and live DB sync.",
  },
  {
    title: "Enterprise Compliance & Security",
    desc: "Granular RBAC, audit logging, multi-jurisdiction compliance, and bank-grade data encryption.",
  },
];

export default function WhatSetsUsApartSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const [topHover, setTopHover] = useState<number | null>(null);
  const [bottomHover, setBottomHover] = useState<number | null>(null);

  const getColumn = (index: number) => index % 3;
  const isTopRow = (index: number) => index < 3;

  return (
    <section ref={ref} className="py-40px">
      <div className="max-w-1600px mx-auto px-24px">
        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-6xl mb-64px"
        >
          What sets us apart
        </motion.h2>

        {/* Top Divider (only reacts to first row) */}
        <div className="grid grid-cols-3 mb-28px">
          {[0, 1, 2].map((col) => (
            <div
              key={col}
              className={`border-2px transition-colors duration-300 ${
                topHover !== null && getColumn(topHover) === col
                  ? "border-orange-500"
                  : "border-gray-300"
              }`}
            />
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-48px gap-y-64px">
          {cards.map((card, i) => (
            <motion.div
              key={card.title}
              onMouseEnter={() => {
                if (isTopRow(i)) {
                  setTopHover(i);
                } else {
                  setBottomHover(i);
                }
              }}
              onMouseLeave={() => {
                if (isTopRow(i)) {
                  setTopHover(null);
                } else {
                  setBottomHover(null);
                }
              }}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 * i }}
              className="group"
            >
              <h3 className="text-4xl text-gray-500 group-hover:text-black transition-colors mb-16px">
                {card.title}
              </h3>

              <p className="text-sm text-gray-600 leading-relaxed max-w-90%">{card.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Bottom Divider (only reacts to second row) */}
        <div className="grid grid-cols-3 mt-28px">
          {[0, 1, 2].map((col) => (
            <div
              key={col}
              className={`border-2px transition-colors duration-300 ${
                bottomHover !== null && getColumn(bottomHover) === col
                  ? "border-orange-500"
                  : "border-gray-300"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

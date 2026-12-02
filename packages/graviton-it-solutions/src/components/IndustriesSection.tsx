import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const industries = [
  "Private Equity",
  "Retail & Consumer",
  "Communications & Network Providers",
  "Financial Services",
  "Healthcare & Life Sciences",
  "Industrial & Energy",
  "Media & Entertainment",
  "Mobility",
  "Technology",
];

export default function IndustriesSection() {
  const [active, setActive] = useState(0);

  return (
    <section
      id="industries"
      data-section="industries"
      data-label="Industries"
      className="w-screen min-h-screen bg-anti-flash-white flex items-start py-56px sm:py-80px overflow-hidden"
    >
      <div className="w-full mx-auto px-24px sm:px-40px lg:px-64px">
        {/* Label */}
        <p className="text-deep-slate-blue text-lg sm:text-2xl mb-40px tracking-neg-0.02em">
          Workforce & HR CRM Solutions by Industry
        </p>

        {/* Industry List */}
        <div className="leading-0.95 tracking-neg-0.055em flex flex-wrap items-center">
          {industries.map((industry, i) => {
            const isActive = active === i;
            const isLast = i === industries.length - 1;

            return (
              <span
                key={i}
                className="inline-flex items-center my-8px"
                onMouseEnter={() => setActive(i)}
              >
                {/* Text */}
                <button
                  className={`inline-flex items-center text-left transition-colors duration-300 ${
                    isActive
                      ? "text-graviton-dark"
                      : "text-periwinkle-grey hover:text-cool-slate-hover"
                  } text-2.5rem sm:text-2.2rem md:text-3.2rem lg:text-4.2rem xl:text-4.8rem font-light cursor-pointer`}
                >
                  {industry}
                </button>

                {/* Arrow / Dot Slot */}
                {(isActive || !isLast) && (
                  <span className="relative mx-12px sm:mx-16px lg:mx-24px w-32px sm:w-48px lg:w-64px h-32px sm:h-48px lg:h-64px flex items-center justify-center overflow-hidden">
                    <AnimatePresence mode="wait">
                      {isActive ? (
                        <motion.span
                          key="arrow"
                          initial={{ x: -20, opacity: 0, scale: 0.7 }}
                          animate={{ x: 0, opacity: 1, scale: 1 }}
                          exit={{ x: 20, opacity: 0, scale: 0.7 }}
                          transition={{
                            duration: 0.25,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute flex items-center justify-center text-graviton-orange"
                        >
                          <ArrowRight className="w-32px h-32px sm:w-40px sm:h-40px lg:w-56px lg:h-56px stroke-2.5" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="dot"
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="absolute text-periwinkle-grey/60 text-2.5rem sm:text-3.5rem lg:text-5rem leading-none select-none"
                        >
                          ·
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}

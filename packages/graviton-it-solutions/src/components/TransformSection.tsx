import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useRef } from "react";

function CharSpan({
  char,
  index,
  totalChars,
  scrollYProgress,
  highlight = false,
}: {
  char: string;
  index: number;
  totalChars: number;
  scrollYProgress: MotionValue<number>;
  highlight?: boolean;
}) {
  const start = index / totalChars;
  const end = (index + 1) / totalChars + 0.02;
  const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);
  const y = useTransform(scrollYProgress, [start, end], [50, 0]);

  return (
    <motion.span
      style={{ opacity, y }}
      className={`inline-block whitespace-pre ${highlight ? "text-graviton-orange font-normal" : ""}`}
    >
      {char === " " ? "\u00A0" : char}
    </motion.span>
  );
}

export default function TransformSection() {
  const sectionRef = useRef(null);

  const firstText =
    "We empower HR leaders to transform talent acquisition and employee management through ";
  const secondText =
    "unified CRM portals, intelligent candidate tracking, and automated workforce operations ...";

  const fullText = firstText + secondText;
  const totalChars = fullText.length;

  /* More scroll range so second line fully animates */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 35%", "end 90%"],
  });

  const renderLetters = (text: string, startIndex = 0, highlight = false) => {
    return text.split("").map((char, i) => {
      const index = startIndex + i;
      return (
        <CharSpan
          key={`${char}-${index}`}
          char={char}
          index={index}
          totalChars={totalChars}
          scrollYProgress={scrollYProgress}
          highlight={highlight}
        />
      );
    });
  };

  return (
    <section
      ref={sectionRef}
      id="about-intro"
      data-section="about-intro"
      data-label="About"
      className="w-screen min-h-screen bg-anti-flash-white flex items-center overflow-hidden"
    >
      <div className="w-full h-full max-w-1920px mx-auto px-24px sm:px-40px lg:px-64px py-40px sm:py-56px lg:py-64px flex flex-col justify-between">
        {/* Top */}
        <div>
          <p className="text-10px sm:text-xs uppercase tracking-0.35em text-mist-slate mb-20px">
            Next-Gen HR CRM & Workforce Solutions
          </p>

          <p className="max-w-720px text-deep-slate-blue text-16px sm:text-22px lg:text-30px leading-1.22 tracking-neg-0.02em">
            Graviton is a dedicated enterprise software suite that delivers end-to-end recruitment
            CRM, candidate application portals, and unified employee lifecycle management.
          </p>
        </div>

        {/* Full Scroll Animation */}
        <div className="flex-1 flex items-center">
          <h2 className="text-twilight-indigo font-light leading-0.93 tracking-neg-0.055em text-3rem sm:text-5rem md:text-6.5rem lg:text-8rem xl:text-9rem max-w-1800px flex flex-wrap">
            {renderLetters(firstText)}
            {renderLetters(secondText, firstText.length, true)}
          </h2>
        </div>

        {/* CTA */}
        <div className="flex justify-end">
          <a
            href="/about"
            className="group flex items-center gap-16px text-obsidian-navy text-base sm:text-xl lg:text-3xl font-medium tracking-neg-0.02em"
          >
            Learn more about our HR portal software
            <span className="text-graviton-orange text-3xl lg:text-5xl transition-transform duration-300 group-hover:translate-x-8px">
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

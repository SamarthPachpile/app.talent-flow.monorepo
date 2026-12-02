import { motion, useInView } from "framer-motion";
import { useRef } from "react";
const planetImg = "/assets/about-planet.jpg";

export default function PlanetSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      id="responsibility"
      data-section="responsibility"
      data-label="Planet"
      className="py-64px sm:py-80px bg-background"
    >
      <div className="max-w-1600px mx-auto px-16px sm:px-24px">
        <div className="grid grid-rows-1 lg:grid-cols-2 gap-40px sm:gap-64px items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <p className="text-12px sm:text-14px md:text-base lg:text-lg tracking-widest text-muted-foreground mb-12px sm:mb-16px uppercase">
              Responsible Business
            </p>
            <h2 className="text-28px sm:text-40px md:text-6xl lg:text-7xl xl:text-7xl leading-1.1 mb-16px sm:mb-24px font-semibold">
              Responsible <span className="text-primary">AI</span>, responsible data
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-md">
              Customer data is a privilege, not a commodity. Graviton builds CRM and AI systems with
              privacy, consent and explainability designed in — so growth never comes at the cost of
              trust.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <img
              src={planetImg}
              alt="Responsible AI and data"
              className="w-full clip-path-nav-sm object-cover"
              loading="lazy"
              width={640}
              height={640}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

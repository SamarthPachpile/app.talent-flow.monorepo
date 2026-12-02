import { motion } from "framer-motion";

export default function CareersHero() {
  return (
    <section
      id="hero"
      data-section="hero"
      data-label="Intro"
      className="relative overflow-hidden min-h-screen flex items-end pt-112px sm:pt-144px pb-64px sm:pb-96px"
    >
      {/* BACKGROUND IMAGE */}
      <div
        className="absolute inset-0px z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/assets/careershero.png')",
          paddingTop: "56.25%", // 16:9 aspect ratio
        }}
      />

      <div className="relative z-10 max-w-1400px mx-auto px-16px sm:px-24px grid grid-cols-1 lg:grid-cols-2 gap-40px items-end w-full">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-10px sm:text-xs uppercase tracking-0.3em text-primary mb-16px">
            Careers at Graviton
          </p>

          <h1 className="sm:text-7xl md:text-130px font-semibold text-white leading-0.95 tracking-tight">
            Make your <br />
            <span className="text-primary">impact.</span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-base sm:text-lg text-white max-w-md justify-self-start lg:justify-self-end"
        >
          Build HR CRM and candidate management software that empowers talent and transforms
          workplaces for the world's leading organizations. Smart, bold, human teams — shaping the
          future of work.
        </motion.p>
      </div>
    </section>
  );
}

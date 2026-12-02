import { ArrowRight } from "lucide-react";
import { motion, useMotionValue, useAnimationFrame } from "framer-motion";
import { useRef, useState } from "react";

const services = [
  {
    title: "Candidate Application &",
    subtitle: "ATS Recruitment CRM",
    description:
      "Streamline multi-channel applicant tracking, resume parsing, and pipeline orchestration.",
  },
  {
    title: "Employee Lifecycle &",
    subtitle: "Digital HRMS Suite",
    description:
      "Manage digital profiles, org hierarchies, attendance, appraisals, and employee growth.",
  },
  {
    title: "Smart Onboarding &",
    subtitle: "Candidature Verification",
    description:
      "Automate document collection, background checks, digital signing, and Day-1 readiness.",
  },
  {
    title: "HR Helpdesk &",
    subtitle: "Workforce Service Portal",
    description:
      "Empower teams with 24/7 AI HR assistants, ticket resolution, and self-service benefits.",
  },
  {
    title: "Workforce Analytics &",
    subtitle: "Dragonfly DB Sync",
    description:
      "Sub-millisecond data fetching, hiring funnel analytics, and multi-tenant portal sync.",
  },
];

export default function ServicesSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const [speed, setSpeed] = useState(0.5);

  // Infinite smooth loop
  useAnimationFrame(() => {
    const width = (contentRef.current?.scrollWidth ?? 0) / 3 || 0;

    let current = x.get();
    current -= speed;

    // loop BOTH directions
    if (current <= -width) current = 0;
    if (current >= 0) current = -width;

    x.set(current);
  });

  // Mouse movement controls speed (never stops)
  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;

    // center = slow, edges = fast, supports both directions
    const newSpeed = (pos - 0.5) * 1.6;

    // prevent complete stop (dead zone)
    if (Math.abs(newSpeed) < 0.08) {
      setSpeed(newSpeed < 0 ? -0.08 : 0.08);
    } else {
      setSpeed(newSpeed);
    }
  };

  const resetSpeed = () => setSpeed(0.3);
  return (
    <section
      id="services"
      data-section="services"
      data-label="Services"
      className="w-screen min-h-screen bg-anti-flash-white py-48px sm:py-64px overflow-hidden"
    >
      {/* Header */}
      <div className="max-w-1800px mx-auto px-24px sm:px-40px lg:px-64px">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-40px items-start mb-56px">
          <div>
            <p className="text-deep-slate-blue text-lg sm:text-2xl mb-24px tracking-neg-1px">
              Our HR CRM Capabilities
            </p>

            <h2 className="text-graviton-dark font-light leading-50px tracking-neg-2px text-50px">
              Explore our software solutions
            </h2>
          </div>

          <div className="lg:pt-40px lg:pl-40px">
            <p className="text-deep-slate-blue text-lg sm:text-xl max-w-700px">
              Unify candidate applications, smart candidature verification, and employee lifecycle
              management in one high-performance enterprise portal platform.
            </p>
          </div>
        </div>
      </div>

      {/* Infinite Scrolling Cards */}
      <div
        ref={wrapperRef}
        onMouseMove={handleMove}
        onMouseLeave={resetSpeed}
        className="relative overflow-hidden cursor-ew-resize select-none w-full"
      >
        <motion.div ref={contentRef} style={{ x }} className="flex gap-24px w-max">
          {[...services, ...services, ...services].map((service, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.35 }}
              className="group w-360px sm:w-420px p-30px sm:h-520px bg-light-grey-card hover:bg-graviton-orange flex flex-col justify-between shrink-0 clip-service transition-colors duration-300 cursor-pointer"
            >
              <div>
                <h3 className="text-graviton-dark group-hover:text-white transition-colors duration-300 text-35px tracking-neg-1px font-light">
                  {service.title}
                  <br />
                  {service.subtitle}
                </h3>

                <p className="mt-32px text-deep-slate-blue group-hover:text-white/90 transition-colors duration-300 text-18px max-w-300px">
                  {service.description}
                </p>
              </div>

              <div className="flex items-center gap-16px text-graviton-dark group-hover:text-white transition-colors duration-300 text-20px">
                Learn More
                <ArrowRight className="w-32px h-32px text-graviton-orange group-hover:text-white transition-all duration-300 group-hover:translate-x-8px" />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

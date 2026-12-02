import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const carousel1 = "/assets/carousel-1.jpg";
const carousel2 = "/assets/carousel-2.jpg";
const carousel3 = "/assets/carousel-3.jpg";

const slides = [
  {
    img: carousel1,
    caption: "CRM Strategy, Sales Cloud, Service Cloud, Customer Experience",
  },
  {
    img: carousel2,
    caption: "Salesforce, HubSpot & Zoho Implementation, Migration, Integration",
  },
  {
    img: carousel3,
    caption: "AI Copilots, Predictive Lead Scoring, Conversation Intelligence",
  },
];

export default function CarouselSection() {
  const [current, setCurrent] = useState(1);

  const prevSlide = () => {
    setCurrent((p) => Math.max(0, p - 1));
  };

  const nextSlide = () => {
    setCurrent((p) => Math.min(slides.length - 1, p + 1));
  };

  return (
    <section
      id="capabilities-preview"
      data-section="capabilities-preview"
      data-label="Capabilities"
      className="h-screen w-full flex flex-col justify-center max-w-1400px mx-auto px-8px sm:px-8px py-40px"
    >
      {/* Desktop (Single Row with flex-nowrap and exact width math) */}
      <div className="max-md:hidden flex flex-nowrap gap-8px overflow-hidden flex-1 max-h-78vh">
        {slides.map((slide, i) => {
          const active = i === current;

          return (
            <div
              key={i}
              onClick={() => setCurrent(i)}
              className={`relative flex-shrink-0 overflow-hidden cursor-pointer transition-all duration-700 ease-smooth-expo ${
                active ? "w-[calc(60%-0.5rem)]" : "w-[calc(20%-0.5rem)]"
              }`}
            >
              {/* Image animation unchanged */}
              <img
                src={slide.img}
                alt={slide.caption}
                className="w-full h-full object-cover"
                loading="lazy"
                width={1280}
                height={900}
              />

              {/* Text animation after card resize */}
              <AnimatePresence mode="wait">
                {active && (
                  <motion.div
                    key={slide.caption}
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      transition: {
                        delay: 0.72,
                        duration: 0.25,
                      },
                    }}
                    exit={{
                      opacity: 0,
                      transition: { duration: 0.15 },
                    }}
                    className="absolute bottom-0px left-0px right-0px p-24px sm:p-32px bg-gradient-to-t from-black/80 via-black/40 to-transparent"
                  >
                    <motion.p
                      initial={{
                        y: 30,
                        opacity: 0,
                        filter: "blur(8px)",
                      }}
                      animate={{
                        y: 0,
                        opacity: 1,
                        filter: "blur(0px)",
                        transition: {
                          delay: 0.82,
                          duration: 0.55,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      }}
                      exit={{
                        y: 20,
                        opacity: 0,
                        transition: { duration: 0.2 },
                      }}
                      className="text-white text-base sm:text-lg max-w-2xl"
                    >
                      {slide.caption}
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Mobile */}
      <div className="hidden max-md:flex flex-1 items-center">
        <div className="relative rounded-2xl overflow-hidden w-full h-70vh">
          <img
            src={slides[current].img}
            alt={slides[current].caption}
            className="w-full h-full object-cover"
            loading="lazy"
            width={768}
            height={1024}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={slides[current].caption}
              initial={{ opacity: 0, y: 25 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              exit={{
                opacity: 0,
                y: 20,
                transition: { duration: 0.2 },
              }}
              className="absolute bottom-0px left-0px right-0px p-20px bg-gradient-to-t from-black/80 to-transparent"
            >
              <p className="text-white text-sm">{slides[current].caption}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-center gap-16px mt-24px">
        {/* Progress Bar */}
        <div className="flex-1 h-4px bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{
              width: `${((current + 1) / slides.length) * 100}%`,
            }}
          />
        </div>

        {/* Prev */}
        <button
          onClick={prevSlide}
          disabled={current === 0}
          className="w-32px h-32px rounded-full border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Previous"
        >
          <ChevronLeft className="w-16px h-16px" />
        </button>

        {/* Next */}
        <button
          onClick={nextSlide}
          disabled={current === slides.length - 1}
          className="w-32px h-32px rounded-full border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Next"
        >
          <ChevronRight className="w-16px h-16px" />
        </button>
      </div>
    </section>
  );
}

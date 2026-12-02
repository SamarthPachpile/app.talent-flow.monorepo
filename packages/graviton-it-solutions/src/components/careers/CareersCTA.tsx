import { ArrowRight } from "lucide-react";

export default function CareersCTA() {
  return (
    <section
      id="cta"
      data-section="cta"
      data-label="Apply"
      className="relative py-160px bg-cover bg-center"
      style={{
        backgroundImage: "url('/assets/careerscta.png')",
      }}
    >
      <div className="relative max-w-1400px mx-auto px-24px flex flex-col md:flex-row items-start md:items-center justify-between gap-40px">
        {/* Text */}
        <h2 className="text-4xl sm:text-5xl md:text-7xl leading-tight text-gray-900 max-w-4xl">
          Your opportunity for <br />
          impact starts now
        </h2>

        {/* Buttons */}
        <div className="flex flex-wrap gap-16px">
          {/* Primary Button */}
          <a
            href="#"
            className="inline-flex items-center gap-12px bg-orange-500 text-white px-24px py-16px rounded-full font-medium shadow-md hover:bg-orange-600 transition"
          >
            Explore vacancies
            <span className="w-32px h-32px rounded-full bg-white text-orange-500 flex items-center justify-center">
              <ArrowRight className="w-16px h-16px" />
            </span>
          </a>

          {/* Secondary Button */}
          <a
            href="#"
            className="inline-flex items-center gap-12px bg-gray-100 text-gray-800 px-24px py-16px rounded-full font-medium hover:bg-gray-200 transition"
          >
            Learn more about us
            <span className="w-32px h-32px rounded-full bg-orange-500 text-white flex items-center justify-center">
              <ArrowRight className="w-16px h-16px" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

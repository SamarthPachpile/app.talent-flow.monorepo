import React from "react";
import { ArrowRight } from "lucide-react";

export interface CTASectionProps {
  buttonText?: string;
  buttonHref?: string;
  onButtonClick?: () => void;
  headingLine1?: string;
  headingLine2?: string;
  headingHighlight?: string;
  subtext?: string;
}

export const CTASection: React.FC<CTASectionProps> = ({
  buttonText = "Get in touch",
  buttonHref = "/contact",
  onButtonClick,
  headingLine1 = "Let’s start",
  headingLine2 = "engineering impact",
  headingHighlight = "together.",
  subtext = "GlobalLogic provides unique experience and expertise at the intersection of data, design, and engineering.",
}) => {
  const ctaContent = (
    <>
      <span>{buttonText}</span>
      <span className="w-50px h-50px rounded-full bg-white flex items-center justify-center shrink-0">
        <ArrowRight className="text-graviton-dark w-20px h-20px" />
      </span>
    </>
  );
  const ctaClassName =
    "flex items-center gap-16px bg-graviton-orange text-white px-28px py-16px rounded-full text-lg font-medium hover:scale-105 transition cursor-pointer shadow-lg";

  return (
    <section
      id="cta"
      data-section="cta"
      data-label="Contact"
      className="w-full bg-graviton-bg py-96px lg:py-40px lg:pb-128px overflow-hidden relative font-sans text-slate-900"
    >
      <div className="max-w-1700px mx-auto px-32px lg:px-64px relative">
        {/* CTA BUTTON (TOP RIGHT) */}
        <div className="absolute top-100px right-32px lg:right-80px z-10">
          {onButtonClick ? (
            <button type="button" onClick={onButtonClick} className={ctaClassName}>
              {ctaContent}
            </button>
          ) : (
            <a href={buttonHref} className={ctaClassName}>
              {ctaContent}
            </a>
          )}
        </div>

        {/* BIG TYPOGRAPHY */}
        <div className="pt-80px lg:pt-64px select-none">
          <h2 className="text-graviton-dark leading-0.9 tracking-neg-0.04em text-4.5rem sm:text-6rem lg:text-10rem xl:text-10rem">
            {headingLine1}
          </h2>

          <h2 className="text-graviton-dark leading-0.9 tracking-neg-0.04em text-4.5rem sm:text-6rem lg:text-10rem xl:text-10rem">
            {headingLine2}
          </h2>

          <h2 className="text-graviton-orange leading-0.9 tracking-neg-0.04em text-4.5rem sm:text-6rem lg:text-10rem xl:text-10rem text-right">
            {headingHighlight}
          </h2>
        </div>

        {/* SUBTEXT */}
        <div className="absolute bottom-8px left-32px lg:left-80px max-w-420px">
          <p className="text-graviton-muted text-lg leading-1.5">{subtext}</p>
        </div>
      </div>
    </section>
  );
};

export default CTASection;

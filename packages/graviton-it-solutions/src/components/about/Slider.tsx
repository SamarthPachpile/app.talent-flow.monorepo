import { ArrowRight } from "lucide-react";

// 👉 Replace with your actual logo paths
const logos = [
  "/assets/slider/salesforce.svg",
  "/assets/slider/zoho.svg",
  "/assets/slider/tableau.svg",
  "/assets/slider/hubspot.svg",
  "/assets/slider/dynamics.svg",
  "/assets/slider/oracle.svg",
  "/assets/slider/sap.svg",
  "/assets/slider/aws.svg",
  "/assets/slider/google-cloud.svg",
  "/assets/slider/azure.svg",
  "/assets/slider/slack.svg",
  "/assets/slider/notion.svg",
  "/assets/slider/zendesk.svg",
  "/assets/slider/freshworks.svg",
  "/assets/slider/pipedrive.svg",
  "/assets/slider/intercom.svg",
  "/assets/slider/segment.svg",
  "/assets/slider/snowflake.svg",
  "/assets/slider/openai.png",
];

function LogoRow({ reverse = false }: { reverse?: boolean }) {
  return (
    <div className="relative overflow-hidden">
      {/* Fade edges */}
      <div className="pointer-events-none absolute inset-y-0px left-0px w-80px bg-linear-to-r from-white to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0px right-0px w-80px bg-linear-to-l from-white to-transparent z-10" />

      <div className={`flex gap-24px min-w-max ${reverse ? "marquee-reverse" : "marquee"}`}>
        {[...logos, ...logos].map((logo, i) => (
          <img
            key={i}
            src={logo}
            className="h-40px w-auto object-contain opacity-50 hover:opacity-100 transition shrink-0"
            alt=""
          />
        ))}
      </div>

      <style>
        {`
          .marquee {
            animation: marquee 30s linear infinite;
          }

          .marquee-reverse {
            animation: marquee-reverse 30s linear infinite;
          }

          @keyframes marquee {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }

          @keyframes marquee-reverse {
            0% { transform: translateX(-50%); }
            100% { transform: translateX(0%); }
          }
        `}
      </style>
    </div>
  );
}

export default function PurposeHero() {
  return (
    <section
      id="about-partners"
      data-section="about-partners"
      data-label="Partners"
      className="min-h-screen flex flex-col justify-center gap-24px bg-background py-40px"
    >
      {/* 🔼 Top Slider */}
      <div className="pt-16px">
        <LogoRow />
      </div>

      {/* Hero */}
      <section className="flex items-center justify-center text-center px-16px">
        <div className="max-w-5xl">
          <h1 className="text-34px sm:text-48px md:text-64px lg:text-72px leading-tight font-medium text-slate-steel tracking-tight">
            Our purpose is to create a positive impact for society and the planet
          </h1>

          <div className="mt-24px">
            <button className="group inline-flex items-center gap-24px bg-orange-500 text-white px-32px py-16px rounded-full text-lg font-medium hover:bg-orange-600 transition">
              Play Video
              <span className="bg-white text-black rounded-full w-50px h-50px flex items-center justify-center">
                <ArrowRight className="w-20px h-20px" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 🔽 Bottom Slider */}
      <div className="pb-16px">
        <LogoRow reverse />
      </div>
    </section>
  );
}

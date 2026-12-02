import { ArrowRight } from "lucide-react";
const insight1 = "/assets/insight-1.jpg";
const insight2 = "/assets/insight-2.jpg";
const insight3 = "/assets/insight-3.jpg";
const insight4 = "/assets/insight-4.jpg";

const insights = [
  {
    img: insight1,
    tag: "Case Studies",
    title:
      "How a global technology enterprise cut hiring cycle time by 45% with AI candidate screening",
    author: "Graviton",
  },
  {
    img: insight2,
    tag: "Blogs",
    title: "From manual ATS spreadsheets to autonomous candidate CRM operations",
    author: "Graviton",
  },
  {
    img: insight3,
    tag: "Blogs",
    title: "Sub-second candidate search and Dragonfly DB caching: An HR portal deep-dive",
    author: "Graviton",
  },
  {
    img: insight4,
    tag: "Case Studies",
    title: "Smart digital onboarding: Accelerating Day-1 readiness across 10,000+ employees",
    author: "Graviton",
  },
];

export default function InsightsSection() {
  return (
    <section
      id="insights"
      data-section="insights"
      data-label="Insights"
      className="py-64px sm:py-80px"
    >
      <div className="max-w-1400px mx-auto px-16px sm:px-24px">
        <div className="flex items-center justify-between mb-32px sm:mb-40px gap-16px">
          <h2 className="text-xl sm:text-2xl font-medium">Featured insights</h2>
          <a
            href="/insights"
            className="text-sm text-primary flex items-center gap-4px hover:underline whitespace-nowrap"
          >
            View all <ArrowRight className="w-14px h-14px" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-16px sm:gap-24px">
          {insights.map((item, i) => (
            <a key={i} href="/insights" className="group">
              <div className="relative rounded-xl overflow-hidden mb-12px">
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full h-176px sm:h-192px object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                  width={768}
                  height={512}
                />
                <span className="absolute top-12px left-12px bg-primary-foreground/90 text-foreground text-xs px-8px py-4px rounded">
                  {item.tag}
                </span>
              </div>
              <p className="text-xs text-primary mb-4px">{item.author}</p>
              <h3 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors leading-snug">
                {item.title}
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

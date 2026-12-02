import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ChevronDown, Globe, Menu, X, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getAdminDomainUrl,
  getCandidateDomainUrl,
  getCompanyDomainUrl,
} from "@talent-flow/utilities";

export default function Header() {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [mounted, setMounted] = useState(false);

  const navItems = useMemo(
    () => [
      {
        label: "HR Solutions",
        href: "/services",
        dropdown: [
          "Candidate Application & ATS CRM",
          "Employee Lifecycle & HRMS Suite",
          "Smart Onboarding & Candidature Verification",
          "HR Helpdesk & Workforce Portal",
          "Workforce Analytics & Dragonfly DB Engine",
        ],
      },
      {
        label: "Industries",
        href: "/industries",
        dropdown: [
          { label: "SaaS & Technology", href: "/industries/saas-technology" },
          { label: "Financial Services", href: "/industries/financial-services" },
          { label: "Healthcare & Life Sciences", href: "/industries/healthcare-life-sciences" },
          { label: "Manufacturing", href: "/industries/manufacturing" },
          { label: "Retail & E-commerce", href: "/industries/retail-ecommerce" },
          { label: "Real Estate", href: "/industries/real-estate" },
          { label: "Education", href: "/industries/education" },
          { label: "Professional Services", href: "/industries/professional-services" },
        ],
      },
      {
        label: "Portals",
        href: "#",
        dropdown: [
          {
            label: "Candidate Career Portal",
            href: getCandidateDomainUrl(),
            external: true,
          },
          {
            label: "Company Onboarding & Workspace",
            href: getCompanyDomainUrl(),
            external: true,
          },
          {
            label: "Super Admin Panel",
            href: getAdminDomainUrl(),
            external: true,
          },
        ],
      },
      { label: "HR AI Assistant", href: "/velocity-ai", highlight: true },
      { label: "Insights", href: "/insights" },
      { label: "About Us", href: "/about" },
      { label: "Careers", href: "/careers" },
    ],
    [],
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const content = (
    <>
      {/* ✅ HEADER (always on top) */}
      <header className="fixed top-12px sm:top-20px left-1/2 -translate-x-1/2 z-9999 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2.5rem)] max-w-1400px">
        <div
          className={`clip-path-nav-sm bg-background backdrop-blur-xl shadow-glass-nav ${
            openDropdown ? "border-transparent" : "border border-border/60"
          }`}
        >
          {" "}
          <div className="flex items-center justify-between pl-20px pr-8px sm:pl-28px sm:pr-8px py-10px">
            {/* LOGO */}
            <Link to="/" className="flex flex-col leading-none">
              <span className="text-lg sm:text-xl font-bold tracking-0.8px text-foreground">
                Graviton<sup className="text-25px top-0px ml-2px">®</sup>
              </span>
              <span className="text-9px sm:text-10px text-muted-foreground mt-2px">
                Enterprise HR CRM & Workforce Solutions
              </span>
            </Link>

            {/* DESKTOP NAV */}
            <nav className="hidden lg:flex items-center gap-24px">
              {navItems.map((item) => (
                <div
                  key={item.label}
                  ref={(el) => {
                    navRefs.current[item.label] = el;
                  }}
                  className="relative"
                  onMouseEnter={() => item.dropdown && setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <Link
                    to={item.href}
                    className={`text-sm font-medium flex items-center gap-4px ${
                      item.highlight ? "text-primary" : "text-foreground hover:text-primary"
                    }`}
                  >
                    {item.label}
                    {item.dropdown && <ChevronDown className="w-14px h-14px" />}
                  </Link>
                </div>
              ))}
            </nav>

            {/* RIGHT SIDE */}
            <div className="hidden lg:flex items-center gap-16px">
              <button className="flex items-center gap-6px text-sm text-foreground">
                <Globe className="w-16px h-16px" />
                EN
                <ChevronDown className="w-14px h-14px" />
              </button>

              <Link
                to="/contact"
                className="clip-path-button-sm bg-primary text-primary-foreground px-24px py-10px text-sm font-medium hover:bg-gl-orange-hover transition-colors"
              >
                Talk to Sales
              </Link>
            </div>

            {/* MOBILE TOGGLE (Visible only below lg breakpoint) */}
            <button
              className="hidden max-lg:flex w-40px h-40px items-center justify-center text-foreground hover:text-primary transition-colors cursor-pointer"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Navigation Menu"
            >
              {mobileOpen ? <X className="w-20px h-20px" /> : <Menu className="w-20px h-20px" />}
            </button>
          </div>
        </div>
      </header>

      {/* ✅ FULL WIDTH DROPDOWN (separate layer below header) */}
      <AnimatePresence>
        {openDropdown && (
          <motion.div
            className="fixed top-0px left-0px w-full z-100"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onMouseEnter={() => setOpenDropdown(openDropdown)}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <div className="w-full pt-96px bg-background/95 backdrop-blur-xl border-t border-border shadow-xl">
              <div className="max-w-1400px mx-auto px-32px py-32px grid grid-cols-3 gap-40px">
                {/* LEFT */}
                <div>
                  <h4 className="text-sm font-semibold mb-16px">{openDropdown}</h4>
                  <div className="flex flex-col gap-12px">
                    {navItems
                      .find((i) => i.label === openDropdown)
                      ?.dropdown?.map((sub) =>
                        typeof sub === "string" ? (
                          <Link
                            key={sub}
                            to="/"
                            className="text-sm text-muted-foreground hover:text-primary transition"
                          >
                            {sub}
                          </Link>
                        ) : "external" in sub && sub.external ? (
                          <a
                            key={sub.label}
                            href={sub.href}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-muted-foreground hover:text-primary font-medium transition flex items-center justify-between"
                          >
                            <span>{sub.label}</span>
                            <span className="text-10px px-8px py-2px rounded bg-primary/10 text-primary font-semibold">
                              Open
                            </span>
                          </a>
                        ) : (
                          <Link
                            key={sub.label}
                            to={sub.href}
                            className="text-sm text-muted-foreground hover:text-primary transition"
                          >
                            {sub.label}
                          </Link>
                        ),
                      )}
                  </div>
                </div>

                {/* MIDDLE */}
                <div className="bg-zinc-dark border border-white/10 rounded-xl h-160px flex items-center justify-center text-sm text-muted-foreground">
                  Featured Content
                </div>

                {/* RIGHT */}
                <div className="bg-zinc-dark border border-white/10 rounded-xl h-160px flex items-center justify-center text-sm text-muted-foreground">
                  Blogs / Case Studies
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="hidden max-lg:block fixed top-70px left-8px right-8px z-999 border border-border bg-background rounded-xl shadow-xl p-16px max-h-80vh overflow-y-auto"
          >
            {navItems.map((item) => (
              <div key={item.label} className="border-b border-border/40 py-8px">
                {item.href !== "#" ? (
                  <Link
                    to={item.href}
                    className="block py-6px text-sm font-semibold text-foreground hover:text-primary"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="block py-6px text-sm font-semibold text-foreground">
                    {item.label}
                  </span>
                )}

                {item.dropdown && (
                  <div className="pl-12px pt-4px flex flex-col gap-6px">
                    {item.dropdown.map((sub) =>
                      typeof sub === "string" ? (
                        <span key={sub} className="text-xs text-muted-foreground py-2px">
                          {sub}
                        </span>
                      ) : "external" in sub && sub.external ? (
                        <a
                          key={sub.label}
                          href={sub.href}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-primary font-medium flex items-center justify-between py-4px"
                          onClick={() => setMobileOpen(false)}
                        >
                          <span>{sub.label}</span>
                          <span className="text-10px px-8px py-2px rounded bg-primary/10 font-bold">
                            Open ↗
                          </span>
                        </a>
                      ) : (
                        <Link
                          key={sub.label}
                          to={sub.href}
                          className="text-xs text-muted-foreground hover:text-primary py-4px"
                          onClick={() => setMobileOpen(false)}
                        >
                          {sub.label}
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  if (!mounted) return content;

  const targetEl = document.querySelector(".graviton-scope") || document.body;
  return createPortal(content, targetEl);
}

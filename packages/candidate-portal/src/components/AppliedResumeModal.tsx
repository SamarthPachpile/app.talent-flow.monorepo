import React from "react";
import {
  X,
  FileText,
  Download,
  Printer,
  Mail,
  Phone,
  MapPin,
  Globe,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Award,
} from "lucide-react";
import { CandidateProfile, AppliedJob } from "../types/candidate";
import { toast } from "../lib/sweetalert";

interface AppliedResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: CandidateProfile;
  job?: AppliedJob | null;
}

export const AppliedResumeModal: React.FC<AppliedResumeModalProps> = ({
  isOpen,
  onClose,
  candidate,
  job,
}) => {
  if (!isOpen) return null;

  const candidateName = candidate.name || "Alex Rivera";
  const roleTitle = candidate.roleTitle || job?.jobTitle || "Senior Full Stack Engineer";
  const email = candidate.email || "alex.rivera@example.com";
  const phone = candidate.phone || "+1 (555) 234-5678";
  const location = candidate.location || job?.location || "San Francisco, CA";

  const handleDownload = () => {
    toast.success(`Downloading ${candidateName.replace(/\s+/g, "_")}_Resume.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0px z-50 flex items-center justify-center p-16px bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div
        className="bg-white dark:bg-slate-900 shadow-2xl rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-90vh flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="p-16px border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-10px">
            <div className="w-32px h-32px rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <FileText className="w-16px h-16px" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-tight">
                Applied Resume Preview
              </h3>
              <p className="text-11px text-slate-500">
                Attached to application for:{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {job?.jobTitle || "Applied Role"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-8px">
            <button
              onClick={handlePrint}
              className="p-6px rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer text-xs flex items-center gap-4px"
              title="Print Resume"
            >
              <Printer className="w-14px h-14px" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              onClick={handleDownload}
              className="px-14px py-6px rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer flex items-center gap-6px"
            >
              <Download className="w-14px h-14px" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-6px rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-16px h-16px" />
            </button>
          </div>
        </div>

        {/* Scrollable Resume Sheet Content */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto p-24px sm:p-32px space-y-24px bg-snow-tint dark:bg-slate-900"
        >
          {/* Resume Header */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-20px">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {candidateName}
            </h1>
            <p className="text-sm font-semibold text-sky-cyan mt-2px">{roleTitle}</p>

            <div className="flex flex-wrap items-center gap-y-6px gap-x-16px text-xs text-slate-500 dark:text-slate-400 mt-12px">
              <span className="flex items-center gap-4px">
                <Mail className="w-14px h-14px text-slate-400" />
                {email}
              </span>
              <span className="flex items-center gap-4px">
                <Phone className="w-14px h-14px text-slate-400" />
                {phone}
              </span>
              <span className="flex items-center gap-4px">
                <MapPin className="w-14px h-14px text-slate-400" />
                {location}
              </span>
              <span className="flex items-center gap-4px text-sky-cyan">
                <Globe className="w-14px h-14px" />
                alexrivera.dev
              </span>
            </div>
          </div>

          {/* Professional Summary */}
          <div className="space-y-6px">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Professional Summary
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Seasoned software engineer with 6+ years of experience crafting enterprise web
              applications, high-throughput microservices, and reactive user interfaces. Passionate
              about developer tooling, scalable front-end architectures, and clean design system
              implementations.
            </p>
          </div>

          {/* Core Competencies & Technical Skills */}
          <div className="space-y-8px">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Core Skills & Technologies
            </h2>
            <div className="flex flex-wrap gap-6px">
              {[
                "TypeScript",
                "React 19",
                "Next.js",
                "Node.js",
                "GraphQL",
                "TailwindCSS",
                "PostgreSQL",
                "Redis",
                "Docker",
                "Kubernetes",
                "CI/CD Pipelines",
                "Jest & Vitest",
                "System Architecture",
                "Web Performance Optimization",
              ].map((skill, idx) => (
                <span
                  key={idx}
                  className="px-10px py-4px rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-11px font-medium border border-slate-200 dark:border-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Work Experience */}
          <div className="space-y-12px">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 flex items-center gap-6px">
              <Briefcase className="w-14px h-14px text-slate-500" />
              <span>Work Experience</span>
            </h2>

            <div className="space-y-16px">
              <div className="relative pl-16px border-l-2 border-sky-cyan/40 space-y-4px">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    Senior Frontend Engineer • Apex Software Systems
                  </span>
                  <span className="text-11px text-slate-400 font-mono">2023 - Present</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-normal">
                  • Spearheaded migration of legacy portals to React & TypeScript, boosting page
                  rendering speed by 42%.
                  <br />
                  • Mentored a team of 5 junior engineers in code review practices, testing
                  standards, and accessibility compliance.
                  <br />• Architected a unified multi-tenant design system deployed across 8
                  internal micro-frontends.
                </p>
              </div>

              <div className="relative pl-16px border-l-2 border-slate-300 dark:border-slate-700 space-y-4px">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    Full Stack Developer • CloudCore Technologies
                  </span>
                  <span className="text-11px text-slate-400 font-mono">2020 - 2023</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-normal">
                  • Designed and implemented RESTful and GraphQL APIs handling over 2M requests/day
                  with sub-50ms latency.
                  <br />• Integrated automated testing pipeline reducing post-deployment defects by
                  35%.
                </p>
              </div>
            </div>
          </div>

          {/* Education & Certifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-16px pt-8px border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-4px">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 flex items-center gap-6px">
                <GraduationCap className="w-14px h-14px text-slate-500" />
                <span>Education</span>
              </h2>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                B.S. in Computer Science
              </p>
              <p className="text-11px text-slate-500">
                University of California, Berkeley • 2016 - 2020
              </p>
            </div>

            <div className="space-y-4px">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 flex items-center gap-6px">
                <Award className="w-14px h-14px text-slate-500" />
                <span>Certifications</span>
              </h2>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                AWS Certified Solutions Architect (Associate)
              </p>
              <p className="text-11px text-slate-500">Issued by Amazon Web Services • 2024</p>
            </div>
          </div>
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-14px bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-6px text-emerald-600 dark:text-emerald-400 font-semibold text-11px">
            <CheckCircle2 className="w-14px h-14px" />
            <span>Verified Candidate Submission • Application ID: {job?.jobCode || "TF-9482"}</span>
          </div>

          <button
            onClick={onClose}
            className="px-16px py-6px rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};

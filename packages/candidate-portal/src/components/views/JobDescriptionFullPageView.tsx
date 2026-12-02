import React, { useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  Calendar,
  DollarSign,
  Building2,
  CheckCircle2,
  FileText,
  Clock,
  ShieldCheck,
  ArrowRight,
  Share2,
  Sparkles,
  Eye,
  UserCheck,
  Globe2,
  Layers,
  Award,
  Zap,
  HeartHandshake,
  Laptop,
  GraduationCap,
  Plane,
  Coins,
  Check,
  Mail,
  Shield,
  BadgeCheck,
} from "lucide-react";
import { AppliedJob, AvailableJob, CandidateProfile, StageId } from "../../types/candidate";
import { AppliedResumeModal } from "../AppliedResumeModal";
import { formatSalaryRangeDisplay } from "@talent-flow/api";
import { RichJobDescriptionRenderer } from "../RichJobDescriptionRenderer";

interface JobDescriptionFullPageViewProps {
  job: AppliedJob | AvailableJob;
  candidate: CandidateProfile;
  sourceTab?: "search_jobs" | "my_applications";
  isApplied?: boolean;
  onApply?: (job: AvailableJob) => void;
  onBack: () => void;
  onNavigateToRoadmap?: (stageId?: StageId) => void;
}

export const JobDescriptionFullPageView: React.FC<JobDescriptionFullPageViewProps> = ({
  job,
  candidate,
  sourceTab = "my_applications",
  isApplied = false,
  onApply,
  onBack,
  onNavigateToRoadmap,
}) => {
  const [showResumeModal, setShowResumeModal] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [appliedLocal, setAppliedLocal] = useState<boolean>(isApplied);

  // Derive job attributes safely
  const jobTitle = "jobTitle" in job ? job.jobTitle : job.title;
  const jobCode = "jobCode" in job ? job.jobCode : job.id;
  const appliedDate = "appliedDate" in job ? job.appliedDate : undefined;
  const status = "status" in job ? job.status : "Open Opening";
  const interviewDate = "interviewDate" in job ? job.interviewDate : "-";
  const recruiterNotes = "recruiterNotes" in job ? job.recruiterNotes : undefined;
  const employmentType =
    "employmentType" in job ? job.employmentType : "type" in job ? job.type : "Full-time";
  const jobRecord = job as unknown as Record<string, unknown>;
  const salaryRange =
    job.salaryRange ||
    (typeof jobRecord.salaryMin === "number" && typeof jobRecord.salaryMax === "number"
      ? formatSalaryRangeDisplay(
          jobRecord.salaryMin,
          jobRecord.salaryMax,
          (jobRecord.currency as string) || "INR",
        )
      : "₹18,00,000 - ₹26,00,000 / yr");
  const brandName =
    ("companyName" in job && job.companyName) || candidate.companyName || "Graviton IT Solutions";
  const department = job.department || "Platform Engineering";
  const location = job.location || "Remote";
  const country = job.country || "Global";
  const requirements = job.requirements || [];
  const skills = "skills" in job ? job.skills : [];

  const handleApplyClick = () => {
    if (onApply && !appliedLocal && !isApplied) {
      onApply(job as AvailableJob);
      setAppliedLocal(true);
    }
  };

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const backLabel = sourceTab === "search_jobs" ? "Back to Open Positions" : "Back to Applications";

  const isActuallyApplied = appliedLocal || isApplied || Boolean(appliedDate);

  return (
    <div className="space-y-24px animate-fadeIn font-sans text-slate-800 dark:text-slate-100 pb-48px max-w-7xl mx-auto">
      {/* 1. TOP BREADCRUMB & ACTION NAVIGATION BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-14px bg-white dark:bg-slate-850 p-16px rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-12px">
          <button
            onClick={onBack}
            className="group px-14px py-8px rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-8px transition-all cursor-pointer shadow-2xs hover:scale-102"
          >
            <ArrowLeft className="w-14px h-14px transition-transform group-hover:-translate-x-2px" />
            <span>{backLabel}</span>
          </button>

          <div className="hidden sm:flex items-center gap-8px text-xs text-slate-400 dark:text-slate-500">
            <span>/</span>
            <span className="font-semibold text-slate-600 dark:text-slate-300">{brandName}</span>
            <span>/</span>
            <span className="font-mono text-slate-500">{jobCode}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-8px">
          {/* Share / Copy Link Button */}
          <button
            onClick={handleCopyLink}
            className="px-12px py-8px rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium transition-colors flex items-center gap-6px cursor-pointer shadow-2xs"
            title="Copy Job Link"
          >
            {copiedLink ? (
              <>
                <Check className="w-14px h-14px text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Copied Link!
                </span>
              </>
            ) : (
              <>
                <Share2 className="w-14px h-14px text-slate-400" />
                <span>Share Job</span>
              </>
            )}
          </button>

          {/* If applied: Resume and Roadmap triggers */}
          {isActuallyApplied ? (
            <>
              <button
                onClick={() => setShowResumeModal(true)}
                className="px-14px py-8px rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-6px transition-colors cursor-pointer shadow-2xs"
              >
                <FileText className="w-14px h-14px text-graviton-orange" />
                <span>View Resume</span>
              </button>

              {onNavigateToRoadmap && (
                <button
                  onClick={() =>
                    onNavigateToRoadmap("stageId" in job ? job.stageId : "application")
                  }
                  className="px-16px py-8px rounded-xl bg-graviton-orange hover:bg-graviton-orange-hover text-white text-xs font-bold shadow-xs flex items-center gap-6px transition-all cursor-pointer hover:scale-102"
                >
                  <span>Track Roadmap</span>
                  <ArrowRight className="w-14px h-14px" />
                </button>
              )}
            </>
          ) : (
            onApply && (
              <button
                onClick={handleApplyClick}
                className="px-20px py-8px rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white text-xs font-bold shadow-xs flex items-center gap-8px transition-all cursor-pointer hover:scale-102"
              >
                <Sparkles className="w-14px h-14px" />
                <span>Quick Apply</span>
                <ArrowRight className="w-14px h-14px" />
              </button>
            )
          )}
        </div>
      </div>

      {/* 2. HERO JOB BANNER CARD */}
      <div className="relative bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-24px sm:p-32px overflow-hidden">
        {/* Subtle Decorative Gradient Glow */}
        <div className="absolute top-0px right-0px -mt-32px -mr-32px w-320px h-320px bg-gradient-to-bl from-orange-500/10 via-amber-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0px left-1/3 w-256px h-256px bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-24px">
          <div className="space-y-16px max-w-4xl flex-1">
            {/* Top Badges */}
            <div className="flex flex-wrap items-center gap-8px">
              <span
                className={`inline-flex items-center gap-6px px-12px py-4px rounded-full text-xs font-bold tracking-wide shadow-2xs ${
                  isActuallyApplied
                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    : "bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800"
                }`}
              >
                <span
                  className={`w-8px h-8px rounded-full ${isActuallyApplied ? "bg-emerald-500 animate-pulse" : "bg-orange-500"}`}
                />
                {isActuallyApplied ? status || "Application Active" : "Accepting Applications"}
              </span>

              <span className="inline-flex items-center gap-4px px-12px py-4px rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700">
                <Layers className="w-12px h-12px text-slate-500" />
                <span>{department}</span>
              </span>

              <span className="inline-flex items-center gap-4px px-12px py-4px rounded-full text-xs font-medium bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                <Globe2 className="w-12px h-12px text-sky-500" />
                <span>{location}</span>
              </span>

              {appliedDate && (
                <span className="text-xs text-slate-500 flex items-center gap-4px pl-4px">
                  <Calendar className="w-12px h-12px text-slate-400" />
                  <span>Applied on {appliedDate}</span>
                </span>
              )}
            </div>

            {/* Main Job Title */}
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
                {jobTitle}
              </h1>
            </div>

            {/* Quick Metadata Bar */}
            <div className="flex flex-wrap items-center gap-y-10px gap-x-20px text-xs text-slate-600 dark:text-slate-300 pt-4px">
              <div className="flex items-center gap-6px font-semibold text-slate-800 dark:text-slate-200">
                <Building2 className="w-16px h-16px text-orange-500" />
                <span>{brandName}</span>
              </div>

              <div className="flex items-center gap-6px">
                <MapPin className="w-16px h-16px text-slate-400" />
                <span>
                  {location} {country ? `• ${country}` : ""}
                </span>
              </div>

              <div className="flex items-center gap-6px">
                <Briefcase className="w-16px h-16px text-slate-400" />
                <span>{employmentType}</span>
              </div>

              <div className="flex items-center gap-6px px-10px py-4px rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-semibold">
                <DollarSign className="w-14px h-14px text-emerald-600 dark:text-emerald-400" />
                <span>{salaryRange}</span>
              </div>
            </div>
          </div>

          {/* Right Action Box in Hero */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-10px shrink-0 pt-8px lg:pt-0px">
            {isActuallyApplied ? (
              <div className="p-16px rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-10px text-center sm:text-left min-w-220px">
                <div className="flex items-center gap-8px text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <BadgeCheck className="w-16px h-16px" />
                  <span>Application Submitted</span>
                </div>
                <p className="text-11px text-slate-500 leading-normal">
                  Your profile and documents are in active review by {brandName} hiring team.
                </p>
                <button
                  onClick={() => setShowResumeModal(true)}
                  className="w-full py-8px px-12px rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center justify-center gap-6px transition-colors cursor-pointer"
                >
                  <Eye className="w-14px h-14px text-slate-500" />
                  <span>View Submitted Resume</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleApplyClick}
                className="px-24px py-12px rounded-xl bg-graviton-orange hover:bg-graviton-orange-hover text-white text-sm font-bold shadow-md hover:shadow-lg flex items-center justify-center gap-8px transition-all cursor-pointer hover:scale-102"
              >
                <span>Submit Application Now</span>
                <ArrowRight className="w-16px h-16px" />
              </button>
            )}
          </div>
        </div>

        {/* 4-Item Quick Stats Metrics Banner */}
        <div className="mt-24px pt-24px border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-12px">
          <div className="p-12px rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <div className="text-11px font-medium text-slate-400 flex items-center gap-4px mb-2px">
              <Award className="w-14px h-14px text-orange-500" />
              <span>Experience Level</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              Mid - Senior (3-6 yrs)
            </div>
          </div>

          <div className="p-12px rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <div className="text-11px font-medium text-slate-400 flex items-center gap-4px mb-2px">
              <Clock className="w-14px h-14px text-blue-500" />
              <span>Work Schedule</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              Flexible / Async Ready
            </div>
          </div>

          <div className="p-12px rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <div className="text-11px font-medium text-slate-400 flex items-center gap-4px mb-2px">
              <Coins className="w-14px h-14px text-emerald-500" />
              <span>Equity & Bonus</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              Stock Options + Annual Bonus
            </div>
          </div>

          <div className="p-12px rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <div className="text-11px font-medium text-slate-400 flex items-center gap-4px mb-2px">
              <Shield className="w-14px h-14px text-purple-500" />
              <span>Security Clearance</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              Standard Background Verification
            </div>
          </div>
        </div>
      </div>

      {/* 3. MAIN CONTENT: 2-COLUMN BALANCED GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-24px">
        {/* Left Column: Comprehensive Generalized Job Description (Col Span 2) */}
        <div className="lg:col-span-2 space-y-24px">
          <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-24px sm:p-32px space-y-16px">
            <div className="flex items-center justify-between pb-12px border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-8px">
                <Sparkles className="w-16px h-16px text-orange-500" />
                <span>Job Description & Role Overview</span>
              </h2>
              <span className="text-11px font-medium text-slate-400 font-mono">
                {brandName} · {department}
              </span>
            </div>

            <RichJobDescriptionRenderer
              content={job.description}
              fallbackText={`As a ${jobTitle} at ${brandName}, you will play a pivotal role in designing, building, and deploying mission-critical software solutions. You will partner closely with cross-functional teams to craft delightful user journeys and bulletproof scalable infrastructure.`}
            />
          </div>
        </div>

        {/* Right Column: Application Status Tracker, Submitted Documents & Hiring Partner (Col Span 1) */}
        <div className="space-y-24px">
          {/* Card 1: Application Review Status / Roadmap */}
          <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-20px space-y-16px">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-8px">
              <UserCheck className="w-16px h-16px text-emerald-500" />
              <span>Application Status Tracker</span>
            </h3>

            <div className="space-y-10px text-xs">
              <div className="flex items-center justify-between py-6px border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Current Status</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {isActuallyApplied ? status || "Under Review" : "Open for Applications"}
                </span>
              </div>

              <div className="flex items-center justify-between py-6px border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Interview Session</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {interviewDate !== "-" ? interviewDate : "To Be Scheduled"}
                </span>
              </div>

              <div className="flex items-center justify-between py-6px border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Requisition ID</span>
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {jobCode}
                </span>
              </div>

              <div className="flex items-center justify-between py-6px">
                <span className="text-slate-500">Target Start Date</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {candidate.targetStartDate || "September 2026"}
                </span>
              </div>
            </div>

            {/* Recruiter Review Note if present */}
            {recruiterNotes && (
              <div className="p-12px rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 space-y-4px">
                <div className="flex items-center gap-6px text-sky-800 dark:text-sky-300 font-bold text-xs">
                  <ShieldCheck className="w-14px h-14px text-sky-600 dark:text-sky-400" />
                  <span>Talent Partner Note</span>
                </div>
                <p className="text-xs text-sky-900 dark:text-sky-200 leading-normal">
                  {recruiterNotes}
                </p>
              </div>
            )}

            {isActuallyApplied && onNavigateToRoadmap && (
              <button
                onClick={() => onNavigateToRoadmap("stageId" in job ? job.stageId : "application")}
                className="w-full py-10px px-14px rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-750 text-white font-bold text-xs transition-all flex items-center justify-center gap-8px cursor-pointer shadow-xs"
              >
                <span>Track 7-Stage Roadmap</span>
                <ArrowRight className="w-14px h-14px" />
              </button>
            )}
          </div>

          {/* Card 2: Submitted Candidate Documents */}
          <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-20px space-y-14px">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-8px">
              <FileText className="w-16px h-16px text-orange-500" />
              <span>Application Documents</span>
            </h3>

            <div className="p-14px rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-12px">
              <div className="flex items-center gap-12px">
                <div className="w-40px h-40px rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs border border-rose-200 dark:border-rose-800 shrink-0">
                  PDF
                </div>
                <div className="min-w-0px flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {candidate.name
                      ? `${candidate.name.replace(/\s+/g, "_")}_Resume.pdf`
                      : "Candidate_Resume.pdf"}
                  </div>
                  <div className="text-11px text-slate-400 mt-2px">
                    Verified Document • {appliedDate || "Active"}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowResumeModal(true)}
                className="w-full py-8px px-12px rounded-lg bg-white dark:bg-slate-750 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-6px transition-colors cursor-pointer shadow-2xs"
              >
                <Eye className="w-14px h-14px text-orange-500" />
                <span>Preview Submitted Resume</span>
              </button>
            </div>
          </div>

          {/* Card 3: Hiring Team & Talent Contact */}
          <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-20px space-y-14px">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-8px">
              <Building2 className="w-16px h-16px text-blue-500" />
              <span>Assigned Hiring Team</span>
            </h3>

            <div className="flex items-center gap-12px p-12px rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="w-40px h-40px rounded-full bg-gradient-to-br from-orange-500 to-amber-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                {candidate.recruiter?.name
                  ? candidate.recruiter.name.substring(0, 2).toUpperCase()
                  : "TA"}
              </div>
              <div className="min-w-0px flex-1">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                  {candidate.recruiter?.name || "Talent Acquisition Lead"}
                </div>
                <div className="text-11px text-slate-500 truncate">
                  {candidate.recruiter?.role || "Senior Technical Recruiter"}
                </div>
              </div>
            </div>

            <a
              href={`mailto:${candidate.recruiter?.email || "recruitment@graviton.io"}?subject=Question regarding ${jobTitle} (${jobCode})`}
              className="w-full py-8px px-12px rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-8px transition-colors cursor-pointer"
            >
              <Mail className="w-14px h-14px text-slate-400" />
              <span>Contact Recruiter</span>
            </a>
          </div>

          {/* Card 4: Security, EEO & Compliance Reassurance */}
          <div className="p-16px rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-8px text-center">
            <div className="flex items-center justify-center gap-6px text-slate-700 dark:text-slate-300 font-bold text-xs">
              <ShieldCheck className="w-16px h-16px text-emerald-500" />
              <span>Verified Employer</span>
            </div>
            <p className="text-11px text-slate-500 leading-relaxed">
              {brandName} is an Equal Opportunity Employer. All candidate data is encrypted and
              processed in compliance with GDPR and ISO-27001 standards.
            </p>
          </div>
        </div>
      </div>

      {/* Applied Resume Document Modal */}
      <AppliedResumeModal
        isOpen={showResumeModal}
        onClose={() => setShowResumeModal(false)}
        candidate={candidate}
        job={"jobTitle" in job ? (job as AppliedJob) : null}
      />
    </div>
  );
};

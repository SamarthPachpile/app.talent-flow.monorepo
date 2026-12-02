import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  User,
  UserCheck,
  UserCircle,
  ShieldCheck,
  Briefcase,
  Layers,
  GitBranch,
  Workflow,
  Route,
  Milestone,
  Compass,
  FileText,
  ClipboardList,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  LogOut,
  Settings,
  Bell,
  Sun,
  Moon,
  HelpCircle,
  Building2,
  Camera,
  Sparkles,
} from "lucide-react";
import {
  CandidatePortalState,
  StageId,
  HardwareSelection,
  AppliedJob,
  AvailableJob,
} from "../types/candidate";
import { OPEN_POSITIONS_CATALOG } from "../data/mockCandidateData";
import { CompanyDocument, uploadCandidateFileToStorage, JobApiService } from "@talent-flow/api";
import { DashboardJobListView } from "./views/DashboardJobListView";
import { SearchJobsView } from "./views/SearchJobsView";
import { ExploreCompaniesView } from "./views/ExploreCompaniesView";
import { CandidateProfileView } from "./views/CandidateProfileView";
import { GdprStatusView } from "./views/GdprStatusView";
import { MyApplicationRoadmapView } from "./views/MyApplicationRoadmapView";
import { JobDescriptionFullPageView } from "./views/JobDescriptionFullPageView";
import { NotificationCenter } from "./NotificationCenter";
import { HelpdeskModal } from "./HelpdeskModal";
import { CandidateSettingsComponent } from "./CandidateSettings";
import { Footer } from "./Footer";
import { toast } from "../lib/sweetalert";
import { CompanyApiService } from "@talent-flow/api";
import { getCompanyDomainUrl, getAdminDomainUrl } from "@talent-flow/utilities";

export type SidebarTab =
  "search_jobs" | "companies" | "my_applications" | "profile" | "gdpr" | "my_application";

interface CandidateDashboardLayoutProps {
  portalState: CandidatePortalState;
  setPortalState: React.Dispatch<React.SetStateAction<CandidatePortalState>>;
  company: CompanyDocument | null;
  activeStageId: StageId;
  setActiveStageId: (id: StageId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout: () => void;
  onAcceptOffer: (signedName: string) => void;
  onUpdateHardware: (updated: Partial<HardwareSelection>) => void;
  onUpdateAvatar?: (avatarUrl: string) => void;
  onSelectCompanyContext?: (company: CompanyDocument | null) => void;
}

export const CandidateDashboardLayout: React.FC<CandidateDashboardLayoutProps> = ({
  portalState,
  setPortalState,
  company,
  activeStageId,
  setActiveStageId,
  darkMode,
  onToggleDarkMode,
  onLogout,
  onAcceptOffer,
  onUpdateHardware,
  onUpdateAvatar,
  onSelectCompanyContext,
}) => {
  const [activeTab, setActiveTab] = useState<SidebarTab>("search_jobs");
  const [selectedJobForFullPage, setSelectedJobForFullPage] = useState<
    AppliedJob | AvailableJob | null
  >(null);
  const [fullPageSourceTab, setFullPageSourceTab] = useState<"search_jobs" | "my_applications">(
    "search_jobs",
  );
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [showHelpdesk, setShowHelpdesk] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [companyLogoError, setCompanyLogoError] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB");
      return;
    }

    try {
      toast.loading("Uploading candidate profile photo...", { id: "avatar-upload" });
      const path = `candidates/${portalState.candidate.id || "cand"}/avatar_${Date.now()}`;
      const url = await uploadCandidateFileToStorage(file, path);
      if (onUpdateAvatar) {
        onUpdateAvatar(url);
      } else {
        setPortalState((prev) => ({
          ...prev,
          candidate: { ...prev.candidate, avatarUrl: url },
        }));
      }
      toast.success("Profile photo updated successfully!", { id: "avatar-upload" });
    } catch (err) {
      console.error("Avatar upload failed:", err);
      toast.error("Failed to upload avatar image", { id: "avatar-upload" });
    }
  };

  const brandName = company?.name || portalState.candidate.companyName || "Graviton";

  const [dynamicJobs, setDynamicJobs] = useState<AvailableJob[]>(OPEN_POSITIONS_CATALOG);
  const [availableCompaniesList, setAvailableCompaniesList] = useState<CompanyDocument[]>([]);
  const [selectedCompanyFilterForJobs, setSelectedCompanyFilterForJobs] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const unsubscribe = CompanyApiService.subscribeToAvailableCompanies((list) => {
      setAvailableCompaniesList(list);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    JobApiService.getAllJobsAcrossCompanies()
      .then((remoteJobs) => {
        if (remoteJobs && remoteJobs.length > 0) {
          const mapped: AvailableJob[] = remoteJobs.map((j) => ({
            id: j.id,
            title: j.title,
            department: j.department,
            location: j.location,
            country: j.country || "United States",
            type: (j.employmentType as AvailableJob["type"]) || "Full-time",
            experienceLevel: (j.experienceLevel as AvailableJob["experienceLevel"]) || "Senior",
            salaryRange: j.salaryRange || "Competitive",
            postedDate: j.postedDate || "Recently",
            description: j.description,
            requirements: j.requirements || [],
            benefits: j.benefits || [],
            skills: j.skills || [],
            companyName: j.companyName,
            companyId: j.companyId,
          }));

          const existingIds = new Set(mapped.map((m) => m.id));
          const combined = [
            ...mapped,
            ...OPEN_POSITIONS_CATALOG.filter((c) => !existingIds.has(c.id)),
          ];
          setDynamicJobs(combined);
        }
      })
      .catch((err) => {
        console.warn("Failed to load remote jobs for candidate portal:", err);
      });
  }, []);

  const appliedJobsList = portalState.appliedJobs || [];

  const handleApplyNewJob = (availJob: AvailableJob) => {
    const newAppliedJob: AppliedJob = {
      id: `applied-${Date.now()}`,
      jobCode: availJob.id,
      jobTitle: availJob.title,
      location: availJob.location,
      country: availJob.country,
      appliedDate: new Date().toLocaleDateString("en-GB"),
      status: "Active Job",
      interviewDate: "-",
      department: availJob.department,
      employmentType: availJob.type,
      salaryRange: availJob.salaryRange,
      companyName: availJob.companyName || brandName,
      description: availJob.description,
      requirements: availJob.requirements,
      recruiterNotes: "Application received and under review by talent acquisition team.",
    };

    setPortalState((prev) => ({
      ...prev,
      appliedJobs: [newAppliedJob, ...(prev.appliedJobs || [])],
    }));
  };

  const navItems = [
    {
      id: "search_jobs" as SidebarTab,
      label: "Search Jobs",
      icon: Search,
      badge: dynamicJobs.length > 0 ? dynamicJobs.length : undefined,
    },
    {
      id: "companies" as SidebarTab,
      label: "Explore Companies",
      icon: Building2,
      badge: availableCompaniesList.length > 0 ? availableCompaniesList.length : undefined,
    },
    {
      id: "my_applications" as SidebarTab,
      label: "My Applications",
      icon: Briefcase,
      badge: appliedJobsList.length > 0 ? appliedJobsList.length : undefined,
    },
    {
      id: "my_application" as SidebarTab,
      label: "My Application Roadmap",
      icon: GitBranch,
    },
    {
      id: "profile" as SidebarTab,
      label: "Profile",
      icon: UserCheck,
    },
    {
      id: "gdpr" as SidebarTab,
      label: "GDPR Status",
      icon: ShieldCheck,
    },
  ];

  const unreadCount = portalState.notifications.filter((n) => !n.read).length;

  return (
    <div className="flex min-h-screen w-full bg-pale-slate dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans">
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0px z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* 1. LEFT SIDEBAR (Fixed at left: 0, dynamic responsive width, never scrolled away) */}
      <aside
        className={`fixed top-0px bottom-0px left-0px h-screen z-50 flex flex-col bg-portal-slate text-white transition-all duration-300 ease-in-out shrink-0 select-none ${
          sidebarOpen ? "w-240px xl:w-256px min-w-240px" : "w-64px min-w-64px"
        } ${mobileSidebarOpen ? "translate-x-0px" : "-translate-x-full lg:translate-x-0px"}`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-56px min-h-56px flex items-center justify-between px-14px border-b border-white/10 bg-dusk-slate transition-all duration-300 ease-in-out overflow-hidden">
          <div
            onClick={() => {
              if (!sidebarOpen) setSidebarOpen(true);
            }}
            className={`flex items-center min-w-0px flex-1 ${!sidebarOpen ? "cursor-pointer" : ""}`}
            title={!sidebarOpen ? "Click to expand sidebar" : undefined}
          >
            <div className="w-36px h-36px min-w-36px min-h-36px flex items-center justify-center shrink-0">
              {company?.logoUrl && !companyLogoError ? (
                <img
                  src={company.logoUrl}
                  alt={brandName}
                  className="h-32px w-auto max-w-120px object-contain shrink-0 block"
                  onError={() => setCompanyLogoError(true)}
                />
              ) : (
                <div className="w-34px h-34px min-w-34px min-h-34px rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center font-bold text-xs uppercase tracking-wider shrink-0 shadow-xs">
                  {brandName ? brandName.substring(0, 2).toUpperCase() : "TF"}
                </div>
              )}
            </div>

            <div
              className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap min-w-0px flex-1 ${
                sidebarOpen
                  ? "opacity-100 max-w-170px ml-10px translate-x-0px"
                  : "opacity-0 max-w-0px ml-0px -translate-x-12px pointer-events-none"
              }`}
            >
              <span className="font-bold text-sm text-white tracking-tight truncate block leading-tight">
                {brandName}
              </span>
              <span className="text-10px text-white/70 font-mono truncate block leading-tight">
                Candidate Portal
              </span>
            </div>
          </div>

          <div
            className={`transition-all duration-300 ease-in-out overflow-hidden shrink-0 ${
              sidebarOpen ? "opacity-100 max-w-30px" : "opacity-0 max-w-0px pointer-events-none"
            }`}
          >
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden text-white/70 hover:text-white p-4px cursor-pointer transition-opacity duration-300"
              aria-label="Close mobile navigation"
            >
              <X className="w-16px h-16px" />
            </button>
          </div>
        </div>

        {/* Sidebar User Profile Badge & Photo Upload */}
        <div className="p-12px px-14px border-b border-white/10 bg-slate-twilight/50 flex items-center transition-all duration-300 ease-in-out overflow-hidden">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="relative group w-36px h-36px min-w-36px min-h-36px rounded-full overflow-hidden ring-2 ring-orange-400/50 bg-orange-950/30 shrink-0 flex items-center justify-center cursor-pointer shadow-xs"
            title="Click to upload profile photo"
          >
            {portalState.candidate.avatarUrl ? (
              <img
                src={portalState.candidate.avatarUrl}
                alt={portalState.candidate.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center font-bold text-xs">
                {portalState.candidate.name
                  ? portalState.candidate.name.charAt(0).toUpperCase()
                  : "U"}
              </div>
            )}
            <div className="absolute inset-0px bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
              <Camera className="w-14px h-14px text-white" />
            </div>
          </div>

          <div
            className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap min-w-0px flex-1 ${
              sidebarOpen
                ? "opacity-100 max-w-170px ml-10px translate-x-0px"
                : "opacity-0 max-w-0px ml-0px -translate-x-12px pointer-events-none"
            }`}
          >
            <div className="text-xs font-semibold text-white truncate leading-tight">
              {portalState.candidate.name}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-10px text-lime-cream hover:underline truncate leading-tight mt-2px font-medium flex items-center gap-4px cursor-pointer"
            >
              <Camera className="w-10px h-10px" />
              <span>Upload Photo</span>
            </button>
          </div>
        </div>

        {/* Sidebar Navigation Items */}
        <nav
          data-lenis-prevent
          className="flex-1 px-10px py-12px space-y-6px overflow-y-auto transition-all duration-300 ease-in-out"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedJobForFullPage(null);
                  setActiveTab(item.id);
                  setMobileSidebarOpen(false);
                }}
                className={`clip-path-button-sm w-full flex items-center px-12px py-10px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group overflow-hidden ${
                  isActive
                    ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                    : "text-white/85 hover:bg-portal-slate-light hover:text-white"
                }`}
                title={item.label}
              >
                <div className="w-20px h-20px flex items-center justify-center shrink-0">
                  <Icon
                    className={`w-16px h-16px shrink-0 transition-colors ${
                      isActive
                        ? "text-white fill-white/20"
                        : "text-orange-400 group-hover:text-orange-300"
                    }`}
                  />
                </div>
                <span
                  className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left min-w-0px flex-1 ${
                    sidebarOpen
                      ? "opacity-100 max-w-140px ml-10px translate-x-0px"
                      : "opacity-0 max-w-0px ml-0px -translate-x-12px pointer-events-none"
                  }`}
                >
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-6px py-2px rounded-full text-10px font-bold leading-none shrink-0 transition-all duration-300 ease-in-out overflow-hidden ${
                      sidebarOpen
                        ? "opacity-100 max-w-40px ml-auto scale-100"
                        : "opacity-0 max-w-0px ml-0px scale-50 pointer-events-none"
                    } ${
                      isActive
                        ? "bg-white/25 text-white"
                        : "bg-white/10 text-white/80 group-hover:bg-white/20"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer with Expand/Collapse & Sign Out */}
        <div className="p-10px border-t border-white/10 bg-dusk-slate space-y-4px transition-all duration-300 ease-in-out overflow-hidden">
          {/* Desktop Expand / Collapse Toggle Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex items-center w-full px-10px py-6px rounded-lg text-11px text-white/80 hover:bg-white/10 hover:text-white transition-all duration-300 ease-in-out cursor-pointer overflow-hidden"
            title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
          >
            <div className="w-20px h-20px flex items-center justify-center shrink-0">
              <ChevronLeft
                className={`w-14px h-14px shrink-0 transition-transform duration-300 ${
                  !sidebarOpen ? "rotate-180 text-orange-400" : ""
                }`}
              />
            </div>
            <span
              className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left min-w-0px flex-1 ${
                sidebarOpen
                  ? "opacity-100 max-w-140px ml-8px translate-x-0px"
                  : "opacity-0 max-w-0px ml-0px -translate-x-12px pointer-events-none"
              }`}
            >
              Collapse Sidebar
            </span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center w-full px-10px py-6px rounded-lg text-11px text-rose-200 hover:bg-rose-500/20 hover:text-rose-100 transition-all duration-300 ease-in-out cursor-pointer overflow-hidden"
            title="Sign Out"
          >
            <div className="w-20px h-20px flex items-center justify-center shrink-0">
              <LogOut className="w-14px h-14px shrink-0 text-rose-300" />
            </div>
            <span
              className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left min-w-0px flex-1 ${
                sidebarOpen
                  ? "opacity-100 max-w-140px ml-8px translate-x-0px"
                  : "opacity-0 max-w-0px ml-0px -translate-x-12px pointer-events-none"
              }`}
            >
              Sign Out
            </span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA (Dynamic left padding to offset fixed sidebar) */}
      <div
        className={`flex-1 flex flex-col min-w-0px transition-all duration-300 ${
          sidebarOpen ? "pl-0px lg:pl-240px xl:pl-256px" : "pl-0px lg:pl-64px"
        }`}
      >
        {/* Top Header Bar (Fixed at top) */}
        <header
          className={`fixed top-0px right-0px h-48px min-h-48px bg-white/95 dark:bg-slate-850/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between px-16px sm:px-24px shrink-0 z-30 transition-all duration-300 ${
            sidebarOpen ? "left-0px lg:left-240px xl:left-256px" : "left-0px lg:left-64px"
          }`}
        >
          {/* Left: Sidebar Toggle Button & Current View Breadcrumbs */}
          <div className="flex items-center gap-12px">
            <button
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setMobileSidebarOpen(!mobileSidebarOpen);
                } else {
                  setSidebarOpen(!sidebarOpen);
                }
              }}
              className="p-6px rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
              aria-label="Toggle navigation"
            >
              <Menu className="w-16px h-16px" />
            </button>

            {/* Breadcrumb Title */}
            <div className="flex items-center gap-8px">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {activeTab === "search_jobs" &&
                  (selectedJobForFullPage ? "Job Details & Overview" : "Explore Vacancies")}
                {activeTab === "companies" && "Explore Available Companies & Employers"}
                {activeTab === "my_applications" &&
                  (selectedJobForFullPage
                    ? `Application Details: ${
                        "jobTitle" in selectedJobForFullPage
                          ? selectedJobForFullPage.jobTitle
                          : selectedJobForFullPage.title
                      }`
                    : "My Applications")}
                {activeTab === "my_application" && "7-Stage Onboarding Roadmap"}
                {activeTab === "profile" && "Candidate Profile"}
                {activeTab === "gdpr" && "GDPR & Privacy"}
              </span>
              {company && (
                <span className="hidden md:inline-flex items-center gap-6px px-10px py-4px bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
                  {company.logoUrl && !companyLogoError ? (
                    <img
                      src={company.logoUrl}
                      alt={company.name}
                      className="h-16px w-auto max-w-60px object-contain"
                      onError={() => setCompanyLogoError(true)}
                    />
                  ) : (
                    <Building2 className="w-14px h-14px text-ember" />
                  )}
                  <span>{company.name}</span>
                </span>
              )}
            </div>
          </div>

          {/* Right: Notifications, Dark mode & User Avatar Menu */}
          <div className="flex items-center gap-8px">
            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="w-30px h-30px rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? (
                <Sun className="w-14px h-14px text-amber-400" />
              ) : (
                <Moon className="w-14px h-14px" />
              )}
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-30px h-30px rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-14px h-14px" />
              {unreadCount > 0 && (
                <span className="absolute top-4px right-4px w-6px h-6px bg-sky-cyan rounded-full ring-2 ring-white dark:ring-slate-850" />
              )}
            </button>

            {/* User Profile Avatar Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-30px h-30px min-w-30px min-h-30px rounded-full ring-2 ring-sky-200 dark:ring-sky-900 overflow-hidden bg-sky-50 dark:bg-sky-950 flex items-center justify-center cursor-pointer hover:ring-sky-400 transition-all"
                title="Account Menu"
              >
                {portalState.candidate.avatarUrl ? (
                  <img
                    src={portalState.candidate.avatarUrl}
                    alt={portalState.candidate.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-16px h-16px text-sky-600 dark:text-sky-400" />
                )}
              </button>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div
                  className="absolute right-0px mt-6px w-224px bg-white dark:bg-slate-850 rounded-lg shadow-xl border border-slate-200 dark:border-slate-800 py-6px z-50 animate-fadeIn"
                  onClick={() => setShowProfileMenu(false)}
                >
                  <div className="px-14px py-8px border-b border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                      {portalState.candidate.name}
                    </div>
                    <div className="text-10px text-slate-500 truncate">
                      {portalState.candidate.email}
                    </div>
                  </div>

                  {/* Action Links */}
                  <div className="py-4px">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full text-left px-14px py-6px text-xs text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/40 flex items-center gap-8px cursor-pointer font-medium"
                    >
                      <Camera className="w-14px h-14px" />
                      <span>Upload Profile Photo</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedJobForFullPage(null);
                        setActiveTab("companies");
                      }}
                      className="w-full text-left px-14px py-6px text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-8px cursor-pointer"
                    >
                      <Building2 className="w-14px h-14px text-ember" />
                      <span>Explore Companies</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedJobForFullPage(null);
                        setActiveTab("profile");
                      }}
                      className="w-full text-left px-14px py-6px text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-8px cursor-pointer"
                    >
                      <Settings className="w-14px h-14px text-slate-400" />
                      <span>Profile & Settings</span>
                    </button>
                    <button
                      onClick={() => setShowHelpdesk(true)}
                      className="w-full text-left px-14px py-6px text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-8px cursor-pointer"
                    >
                      <HelpCircle className="w-14px h-14px text-slate-400" />
                      <span>Helpdesk & Support</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4px">
                    <button
                      onClick={onLogout}
                      className="w-full text-left px-14px py-6px text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-8px cursor-pointer"
                    >
                      <LogOut className="w-14px h-14px" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Fixed Header Spacer */}
        <div className="h-48px min-h-48px shrink-0" aria-hidden="true" />

        {/* Main Content Viewport */}
        <main className="flex-1 p-16px sm:p-24px lg:p-32px w-full max-w-1700px mx-auto min-w-0px">
          <div className="min-w-0px">
            {showSettings ? (
              <CandidateSettingsComponent onClose={() => setShowSettings(false)} />
            ) : selectedJobForFullPage ? (
              /* Dedicated Full-Page Job Description View */
              <JobDescriptionFullPageView
                job={selectedJobForFullPage}
                candidate={portalState.candidate}
                sourceTab={fullPageSourceTab}
                isApplied={appliedJobsList.some(
                  (j) =>
                    (j.jobCode || j.id) ===
                    (("jobCode" in selectedJobForFullPage && selectedJobForFullPage.jobCode) ||
                      selectedJobForFullPage.id),
                )}
                onApply={(job) => {
                  handleApplyNewJob(job);
                  const newlyApplied: AppliedJob = {
                    id: `applied-${Date.now()}`,
                    jobCode: job.id,
                    jobTitle: job.title,
                    location: job.location,
                    country: job.country,
                    appliedDate: new Date().toLocaleDateString("en-GB"),
                    status: "Active Job",
                    interviewDate: "-",
                    department: job.department,
                    employmentType: job.type,
                    salaryRange: job.salaryRange,
                    companyName: brandName,
                    description: job.description,
                    requirements: job.requirements,
                    recruiterNotes:
                      "Application received and under review by talent acquisition team.",
                  };
                  setSelectedJobForFullPage(newlyApplied);
                }}
                onBack={() => setSelectedJobForFullPage(null)}
                onNavigateToRoadmap={(stageId) => {
                  if (stageId) setActiveStageId(stageId);
                  setSelectedJobForFullPage(null);
                  setActiveTab("my_application");
                }}
              />
            ) : (
              <>
                {/* 1. Search Jobs View (Default / Main Tab) */}
                {activeTab === "search_jobs" && (
                  <SearchJobsView
                    availableJobs={dynamicJobs}
                    appliedJobIds={appliedJobsList.map((j) => j.jobCode || j.id)}
                    onApplyJob={handleApplyNewJob}
                    onGoToMyApplications={() => {
                      setSelectedJobForFullPage(null);
                      setActiveTab("my_applications");
                    }}
                    onSelectJobForFullPage={(job) => {
                      setSelectedJobForFullPage(job);
                      setFullPageSourceTab("search_jobs");
                    }}
                    onBrowseCompanies={() => {
                      setSelectedJobForFullPage(null);
                      setActiveTab("companies");
                    }}
                    brandName={brandName}
                    companyFilter={selectedCompanyFilterForJobs || undefined}
                    onClearCompanyFilter={() => setSelectedCompanyFilterForJobs(null)}
                  />
                )}

                {/* 2. Explore Companies View */}
                {activeTab === "companies" && (
                  <ExploreCompaniesView
                    activeCompany={company}
                    appliedJobIds={appliedJobsList.map((j) => j.jobCode || j.id)}
                    onApplyJob={handleApplyNewJob}
                    onSelectJobForFullPage={(job) => {
                      setSelectedJobForFullPage(job);
                      setFullPageSourceTab("search_jobs");
                    }}
                    onSelectCompanyForJobs={(comp) => {
                      setSelectedJobForFullPage(null);
                      setSelectedCompanyFilterForJobs(comp.name);
                      setActiveTab("search_jobs");
                    }}
                    onSwitchCompanyContext={(comp) => {
                      if (onSelectCompanyContext) {
                        onSelectCompanyContext(comp);
                      }
                    }}
                  />
                )}

                {/* 3. My Applications View */}
                {activeTab === "my_applications" && (
                  <DashboardJobListView
                    appliedJobs={appliedJobsList}
                    onBrowseJobs={() => setActiveTab("search_jobs")}
                    onNavigateToStage={(stageId) => {
                      setActiveStageId(stageId);
                      setActiveTab("my_application");
                    }}
                    onSelectJobForFullPage={(job) => {
                      setSelectedJobForFullPage(job);
                      setFullPageSourceTab("my_applications");
                    }}
                  />
                )}

                {/* 4. Candidate Profile View */}
                {activeTab === "profile" && (
                  <CandidateProfileView
                    candidate={portalState.candidate}
                    onUpdateProfile={(updated) => {
                      setPortalState((prev) => ({
                        ...prev,
                        candidate: { ...prev.candidate, ...updated },
                      }));
                    }}
                    onUpdateAvatar={onUpdateAvatar}
                  />
                )}

                {/* 5. GDPR Status View */}
                {activeTab === "gdpr" && <GdprStatusView candidate={portalState.candidate} />}

                {/* 6. My Application Roadmap View */}
                {activeTab === "my_application" && (
                  <MyApplicationRoadmapView
                    portalState={portalState}
                    company={company}
                    activeStageId={activeStageId}
                    onSelectStage={setActiveStageId}
                    onAcceptOffer={onAcceptOffer}
                    onUpdateHardware={onUpdateHardware}
                  />
                )}
              </>
            )}
          </div>
        </main>

        {/* Monorepo Standard Dashboard Footer (Full-width edge-to-edge flush footer) */}
        <Footer
          linksCol1={[
            {
              label: "Explore Companies",
              href: "#",
              onClick: () => {
                setActiveTab("companies");
                setSelectedJobForFullPage(null);
              },
            },
            {
              label: "Search Open Positions",
              href: "#",
              onClick: () => {
                setActiveTab("search_jobs");
                setSelectedJobForFullPage(null);
              },
            },
            {
              label: "My Application Roadmap",
              href: "#",
              onClick: () => {
                setActiveTab("my_application");
                setSelectedJobForFullPage(null);
              },
            },
            {
              label: "Candidate Profile",
              href: "#",
              onClick: () => {
                setActiveTab("profile");
                setSelectedJobForFullPage(null);
              },
            },
          ]}
          linksCol2={[
            { label: "Company Directory", href: "/" },
            { label: "Company Workspace", href: getCompanyDomainUrl() },
            { label: "Admin CRM", href: getAdminDomainUrl() },
          ]}
        />
      </div>

      {/* Hidden File Input for Avatar Photo Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Notifications Drawer */}
      {showNotifications && (
        <NotificationCenter
          notifications={portalState.notifications}
          onClose={() => setShowNotifications(false)}
          onSelectStage={(stageId) => {
            setActiveStageId(stageId);
            setSelectedJobForFullPage(null);
            setActiveTab("my_application");
            setShowNotifications(false);
          }}
        />
      )}

      {/* Helpdesk Modal */}
      {showHelpdesk && (
        <HelpdeskModal
          candidate={portalState.candidate}
          company={company}
          onClose={() => setShowHelpdesk(false)}
        />
      )}
    </div>
  );
};

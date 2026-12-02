import React, { useState } from "react";
import {
  Search,
  LayoutDashboard,
  Briefcase,
  Users,
  Headphones,
  Sliders,
  BarChart3,
  Table2,
  Smartphone,
  Lock,
  AlertTriangle,
  Menu,
  Moon,
  Sun,
  Bell,
  MessageSquare,
  Maximize2,
  Minimize2,
  ChevronRight,
  LogOut,
  Settings,
  Plus,
  Sparkles,
} from "lucide-react";
import { toast } from "../lib/sweetalert";
import { OnboardingState } from "../types/onboarding";
import { Candidate, CompanyPipelineBoard } from "./CompanyPipelineBoard";
import { ConnectorsHub } from "./ConnectorsHub";
import { TeamManagement } from "./TeamManagement";
import { CompanySettingsComponent } from "./CompanySettings";
import { EmployXDashboardOverview } from "./EmployXDashboardOverview";
import { CompanyJobsList } from "./CompanyJobsList";
import { CreateJobModal } from "./CreateJobModal";
import { Footer } from "./Footer";
import { getCandidateDomainUrl, getAdminDomainUrl } from "@talent-flow/utilities";

interface CompanyDashboardLayoutProps {
  state: OnboardingState;
  setState: React.Dispatch<React.SetStateAction<OnboardingState>>;
  candidates: Candidate[];
  onAdvanceCandidate: (id: string) => void;
  onFetchConnectorCandidates: (source: "LinkedIn" | "Google Sheets") => void;
  interactionsLog: { id: string; at: string; actor: string; action: string; channel: string }[];
  activeSubTab?: string;
  onSelectSubTab?: (subTab: string) => void;
  onLogout?: () => void;
}

export const CompanyDashboardLayout: React.FC<CompanyDashboardLayoutProps> = ({
  state,
  setState,
  candidates,
  onAdvanceCandidate,
  onFetchConnectorCandidates,
  interactionsLog,
  activeSubTab = "dashboard",
  onSelectSubTab,
  onLogout,
}) => {
  const [currentTab, setCurrentTab] = useState<string>(activeSubTab || "dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [isCreateJobModalOpen, setIsCreateJobModalOpen] = useState<boolean>(false);

  // Menu expansion state for sidebar categories
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    jobs: false,
    candidates: false,
    support: false,
    features: false,
    forms: false,
    tables: false,
    apps: false,
    auth: false,
    misc: false,
  });

  const toggleSubmenu = (key: string) => {
    setExpandedMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleParentMenuClick = (key: string) => {
    if (!isSidebarOpen) {
      setIsSidebarOpen(true);
      setExpandedMenus((prev) => ({ ...prev, [key]: true }));
    } else {
      toggleSubmenu(key);
    }
  };

  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
    if (onSelectSubTab) onSelectSubTab(tab);
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add("dark");
      toast.info("Dark mode activated");
    } else {
      document.documentElement.classList.remove("dark");
      toast.info("Light mode activated");
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-ice-slate dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans">
      {/* =========================================================================
          LEFT SIDEBAR (Fixed at left: 0, dynamic responsive width, never scrolled away)
         ========================================================================= */}
      <aside
        className={`fixed top-0px bottom-0px left-0px h-screen bg-portal-slate text-white flex flex-col justify-between shrink-0 transition-all duration-300 z-40 ${
          isSidebarOpen ? "w-240px xl:w-256px" : "w-64px"
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo / Brand Header */}
          <div className="h-56px flex items-center justify-center px-16px border-b border-white/10 bg-portal-slate shrink-0">
            {state?.profile?.logoUrl ? (
              <img
                src={state.profile.logoUrl}
                alt={state?.profile?.name || "Company Logo"}
                className="max-h-36px max-w-full object-contain rounded-lg p-2px shadow-xs"
              />
            ) : (
              <div className="w-32px h-32px rounded-xl bg-gradient-to-tr from-orange-500 via-rose-500 to-amber-400 flex items-center justify-center shrink-0 shadow-md font-bold text-xs text-white uppercase tracking-wider">
                {state?.profile?.name ? state.profile.name.slice(0, 2).toUpperCase() : "CO"}
              </div>
            )}
          </div>

          {/* Navigation Links Scrollable Area */}
          <div
            data-lenis-prevent
            className="flex-1 overflow-y-auto py-12px px-8px space-y-6px scrollbar-thin scrollbar-thumb-white/20 overscroll-contain transition-all duration-300 ease-in-out"
          >
            {/* 1. Dashboard (Active) */}
            <button
              onClick={() => handleTabChange("dashboard")}
              className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                currentTab === "dashboard"
                  ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                  : "text-white/85 hover:bg-portal-slate-light hover:text-white"
              }`}
              title="Dashboard"
            >
              <div className="flex items-center min-w-0px">
                <LayoutDashboard
                  className={`w-16px h-16px shrink-0 transition-colors ${currentTab === "dashboard" ? "text-white fill-white/20" : "text-orange-400 group-hover:text-orange-300"}`}
                />
                <span
                  className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                    isSidebarOpen
                      ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                      : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                  }`}
                >
                  Dashboard
                </span>
              </div>
            </button>

            {/* 2. Jobs */}
            <div>
              <button
                onClick={() => handleParentMenuClick("jobs")}
                className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                  currentTab === "jobs-list" || currentTab === "jobs" || currentTab === "create-job"
                    ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                    : "text-white/85 hover:bg-portal-slate-light hover:text-white"
                }`}
                title="Jobs & Requisitions"
              >
                <div className="flex items-center min-w-0px">
                  <Briefcase
                    className={`w-16px h-16px shrink-0 transition-colors ${
                      currentTab === "jobs-list" ||
                      currentTab === "jobs" ||
                      currentTab === "create-job"
                        ? "text-white fill-white/20"
                        : "text-orange-400 group-hover:text-orange-300"
                    }`}
                  />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Jobs
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px transition-all duration-300 ease-in-out shrink-0 ${
                    currentTab === "jobs-list" ||
                    currentTab === "jobs" ||
                    currentTab === "create-job"
                      ? "text-white"
                      : "text-orange-400/80"
                  } ${expandedMenus.jobs ? "rotate-90" : ""} ${
                    isSidebarOpen
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-75 pointer-events-none"
                  }`}
                />
              </button>
              {isSidebarOpen && expandedMenus.jobs && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => handleTabChange("jobs-list")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "jobs-list" || currentTab === "jobs"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Manage Jobs
                  </button>
                </div>
              )}
            </div>

            {/* 3. Candidates */}
            <div>
              <button
                onClick={() => handleParentMenuClick("candidates")}
                className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                  currentTab === "pipeline" || currentTab === "connectors"
                    ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                    : "text-white/85 hover:bg-portal-slate-light hover:text-white"
                }`}
                title="Candidates"
              >
                <div className="flex items-center min-w-0px">
                  <Users
                    className={`w-16px h-16px shrink-0 transition-colors ${
                      currentTab === "pipeline" || currentTab === "connectors"
                        ? "text-white fill-white/20"
                        : "text-orange-400 group-hover:text-orange-300"
                    }`}
                  />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Candidates
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px transition-all duration-300 ease-in-out shrink-0 ${
                    currentTab === "pipeline" || currentTab === "connectors"
                      ? "text-white"
                      : "text-orange-400/80"
                  } ${expandedMenus.candidates ? "rotate-90" : ""} ${
                    isSidebarOpen
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-75 pointer-events-none"
                  }`}
                />
              </button>
              {isSidebarOpen && expandedMenus.candidates && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => handleTabChange("pipeline")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "pipeline"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Hiring Pipeline
                  </button>
                  <button
                    onClick={() => handleTabChange("connectors")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "connectors"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Sourcing Connectors
                  </button>
                </div>
              )}
            </div>

            {/* 4. Support */}
            <div>
              <button
                onClick={() => handleParentMenuClick("support")}
                className="clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold text-white/85 hover:bg-portal-slate-light hover:text-white transition-all duration-300 ease-in-out cursor-pointer group"
                title="Support"
              >
                <div className="flex items-center min-w-0px">
                  <Headphones className="w-16px h-16px text-orange-400 group-hover:text-orange-300 shrink-0 transition-colors" />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Support
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px text-orange-400/80 transition-all duration-300 ease-in-out shrink-0 ${
                    expandedMenus.support ? "rotate-90" : ""
                  } ${isSidebarOpen ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}
                />
              </button>
              {isSidebarOpen && expandedMenus.support && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => toast.info("EmployX Help Center & Documentation")}
                    className="w-full text-left py-6px px-8px rounded-md text-11px font-semibold text-white/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                  >
                    Help Center
                  </button>
                  <button
                    onClick={() => toast.info("Recruiter Support: support@talentflow.internal")}
                    className="w-full text-left py-6px px-8px rounded-md text-11px font-semibold text-white/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                  >
                    Contact Support
                  </button>
                </div>
              )}
            </div>

            {/* Section Header: Components */}
            <div
              className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${
                isSidebarOpen
                  ? "opacity-100 max-h-32px pt-12px pb-4px px-12px"
                  : "opacity-0 max-h-0px py-0px px-0px pointer-events-none"
              }`}
            >
              <span className="text-10px font-bold uppercase tracking-wider text-white/50">
                Components
              </span>
            </div>

            {/* 5. Features (Connectors) */}
            <div>
              <button
                onClick={() => handleParentMenuClick("features")}
                className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                  currentTab === "connectors"
                    ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                    : "text-white/85 hover:bg-portal-slate-light hover:text-white"
                }`}
                title="Features & Connectors"
              >
                <div className="flex items-center min-w-0px">
                  <Sliders
                    className={`w-16px h-16px shrink-0 transition-colors ${currentTab === "connectors" ? "text-white fill-white/20" : "text-orange-400 group-hover:text-orange-300"}`}
                  />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Features
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px transition-all duration-300 ease-in-out shrink-0 ${
                    currentTab === "connectors" ? "text-white" : "text-orange-400/80"
                  } ${expandedMenus.features ? "rotate-90" : ""} ${
                    isSidebarOpen
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-75 pointer-events-none"
                  }`}
                />
              </button>
              {isSidebarOpen && expandedMenus.features && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => handleTabChange("connectors")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "connectors"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Sourcing Connectors
                  </button>
                  <button
                    onClick={() => {
                      handleTabChange("connectors");
                      toast.info("LinkedIn & Google Sheets Integrations Active");
                    }}
                    className="w-full text-left py-6px px-8px rounded-md text-11px font-semibold text-white/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                  >
                    Integration Hub
                  </button>
                </div>
              )}
            </div>

            {/* 6. Forms & Charts */}
            <div>
              <button
                onClick={() => handleParentMenuClick("forms")}
                className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                  currentTab === "dashboard" || currentTab === "pipeline"
                    ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                    : "text-white/85 hover:bg-portal-slate-light hover:text-white"
                }`}
                title="Forms & Charts"
              >
                <div className="flex items-center min-w-0px">
                  <BarChart3
                    className={`w-16px h-16px shrink-0 transition-colors ${
                      currentTab === "dashboard" || currentTab === "pipeline"
                        ? "text-white fill-white/20"
                        : "text-orange-400 group-hover:text-orange-300"
                    }`}
                  />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Forms & Charts
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px transition-all duration-300 ease-in-out shrink-0 ${
                    currentTab === "dashboard" || currentTab === "pipeline"
                      ? "text-white"
                      : "text-orange-400/80"
                  } ${expandedMenus.forms ? "rotate-90" : ""} ${
                    isSidebarOpen
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-75 pointer-events-none"
                  }`}
                />
              </button>
              {isSidebarOpen && expandedMenus.forms && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => handleTabChange("dashboard")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "dashboard"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Overview Analytics
                  </button>
                  <button
                    onClick={() => handleTabChange("pipeline")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "pipeline"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Workflow Charts
                  </button>
                </div>
              )}
            </div>

            {/* 7. Tables (Audit Log) */}
            <div>
              <button
                onClick={() => handleParentMenuClick("tables")}
                className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                  currentTab === "interactions" || currentTab === "jobs-list"
                    ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                    : "text-white/85 hover:bg-portal-slate-light hover:text-white"
                }`}
                title="Tables & Audit Log"
              >
                <div className="flex items-center min-w-0px">
                  <Table2
                    className={`w-16px h-16px shrink-0 transition-colors ${
                      currentTab === "interactions" || currentTab === "jobs-list"
                        ? "text-white fill-white/20"
                        : "text-orange-400 group-hover:text-orange-300"
                    }`}
                  />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Tables
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px transition-all duration-300 ease-in-out shrink-0 ${
                    currentTab === "interactions" || currentTab === "jobs-list"
                      ? "text-white"
                      : "text-orange-400/80"
                  } ${expandedMenus.tables ? "rotate-90" : ""} ${
                    isSidebarOpen
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-75 pointer-events-none"
                  }`}
                />
              </button>
              {isSidebarOpen && expandedMenus.tables && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => handleTabChange("interactions")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "interactions"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Audit Feed & Logs
                  </button>
                  <button
                    onClick={() => handleTabChange("jobs-list")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "jobs-list"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Requisitions Table
                  </button>
                </div>
              )}
            </div>

            {/* 8. Apps & Widgets (Team) */}
            <div>
              <button
                onClick={() => handleParentMenuClick("apps")}
                className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                  currentTab === "team" || currentTab === "connectors"
                    ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                    : "text-white/85 hover:bg-portal-slate-light hover:text-white"
                }`}
                title="Apps & Team Management"
              >
                <div className="flex items-center min-w-0px">
                  <Smartphone
                    className={`w-16px h-16px shrink-0 transition-colors ${
                      currentTab === "team" || currentTab === "connectors"
                        ? "text-white fill-white/20"
                        : "text-orange-400 group-hover:text-orange-300"
                    }`}
                  />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Apps & Widgets
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px transition-all duration-300 ease-in-out shrink-0 ${
                    currentTab === "team" || currentTab === "connectors"
                      ? "text-white"
                      : "text-orange-400/80"
                  } ${expandedMenus.apps ? "rotate-90" : ""} ${
                    isSidebarOpen
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-75 pointer-events-none"
                  }`}
                />
              </button>
              {isSidebarOpen && expandedMenus.apps && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => handleTabChange("team")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "team"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Team Management
                  </button>
                  <button
                    onClick={() => handleTabChange("connectors")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "connectors"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Connected Apps
                  </button>
                </div>
              )}
            </div>

            {/* 9. Authentication */}
            <div>
              <button
                onClick={() => handleParentMenuClick("auth")}
                className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                  currentTab === "settings"
                    ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                    : "text-white/85 hover:bg-portal-slate-light hover:text-white"
                }`}
                title="Authentication & Security"
              >
                <div className="flex items-center min-w-0px">
                  <Lock
                    className={`w-16px h-16px shrink-0 transition-colors ${currentTab === "settings" ? "text-white fill-white/20" : "text-orange-400 group-hover:text-orange-300"}`}
                  />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Authentication
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px transition-all duration-300 ease-in-out shrink-0 ${
                    currentTab === "settings" ? "text-white" : "text-orange-400/80"
                  } ${expandedMenus.auth ? "rotate-90" : ""} ${
                    isSidebarOpen
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-75 pointer-events-none"
                  }`}
                />
              </button>
              {isSidebarOpen && expandedMenus.auth && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => handleTabChange("settings")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "settings"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Company Profile
                  </button>
                  <button
                    onClick={() => {
                      handleTabChange("settings");
                      toast.info("Security & Access Settings");
                    }}
                    className="w-full text-left py-6px px-8px rounded-md text-11px font-semibold text-white/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                  >
                    Security & Access
                  </button>
                </div>
              )}
            </div>

            {/* 10. Miscellaneous */}
            <div>
              <button
                onClick={() => handleParentMenuClick("misc")}
                className="clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold text-white/85 hover:bg-portal-slate-light hover:text-white transition-all duration-300 ease-in-out cursor-pointer group"
                title="Miscellaneous"
              >
                <div className="flex items-center min-w-0px">
                  <AlertTriangle className="w-16px h-16px text-orange-400 group-hover:text-orange-300 shrink-0 transition-colors" />
                  <span
                    className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                        : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    Miscellaneous
                  </span>
                </div>
                <ChevronRight
                  className={`w-14px h-14px text-orange-400/80 transition-all duration-300 ease-in-out shrink-0 ${
                    expandedMenus.misc ? "rotate-90" : ""
                  } ${isSidebarOpen ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}
                />
              </button>
              {isSidebarOpen && expandedMenus.misc && (
                <div className="ml-28px mt-2px space-y-2px border-l border-white/20 pl-8px animate-fadeIn">
                  <button
                    onClick={() => handleTabChange("settings")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "settings"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Platform Settings
                  </button>
                  <button
                    onClick={() => handleTabChange("dashboard")}
                    className={`w-full text-left py-6px px-8px rounded-md text-11px font-semibold cursor-pointer transition-colors ${
                      currentTab === "dashboard"
                        ? "bg-white/20 text-white font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    System Overview
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Settings & User Profile Section */}
          <div className="border-t border-white/10 p-10px space-y-6px bg-portal-slate shrink-0 relative transition-all duration-300 ease-in-out">
            {/* Settings Link */}
            <button
              onClick={() => handleTabChange("settings")}
              className={`clip-path-button-sm w-full flex items-center justify-between px-12px py-8px text-xs font-semibold transition-all duration-300 ease-in-out cursor-pointer group ${
                currentTab === "settings"
                  ? "bg-vivid-orange text-white shadow-md font-bold scale-102"
                  : "text-white/85 hover:bg-portal-slate-light hover:text-white"
              }`}
              title="Workspace Settings"
            >
              <div className="flex items-center min-w-0px">
                <Settings
                  className={`w-16px h-16px shrink-0 transition-colors ${
                    currentTab === "settings"
                      ? "text-white fill-white/20"
                      : "text-orange-400 group-hover:text-orange-300"
                  }`}
                />
                <span
                  className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap text-left ${
                    isSidebarOpen
                      ? "opacity-100 max-w-140px ml-12px translate-x-0px"
                      : "opacity-0 max-w-0px ml-0px -translate-x-8px pointer-events-none"
                  }`}
                >
                  Settings
                </span>
              </div>
              <ChevronRight
                className={`w-14px h-14px transition-all duration-300 ease-in-out shrink-0 ${
                  currentTab === "settings" ? "text-white" : "text-orange-400/80"
                } ${isSidebarOpen ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}
              />
            </button>

            {/* User Profile Card / Trigger */}
            <div className="relative pt-4px border-t border-white/10">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className={`w-full flex items-center ${
                  isSidebarOpen ? "justify-between px-8px py-6px" : "justify-center py-4px"
                } rounded-xl hover:bg-white/10 transition-all duration-300 ease-in-out cursor-pointer group`}
                title={`${state?.admin?.fullName || "Nil Yeager"} (${state?.admin?.workEmail || "recruiter@employx.io"})`}
              >
                <div className="flex items-center gap-10px truncate">
                  <div className="relative w-32px h-32px rounded-full bg-amber-100 dark:bg-amber-950/60 border-2 border-emerald-500 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                    <svg viewBox="0 0 40 40" className="w-full h-full">
                      <circle cx="20" cy="16" r="8" fill="#fde047" />
                      <rect x="14" y="14" width="4" height="3" rx="1" fill="#1e293b" />
                      <rect x="22" y="14" width="4" height="3" rx="1" fill="#1e293b" />
                      <line
                        x1="18"
                        y1="15.5"
                        x2="22"
                        y2="15.5"
                        stroke="#1e293b"
                        strokeWidth="1.5"
                      />
                      <path d="M10 36C10 28 15 26 20 26C25 26 30 28 30 36" fill="#3b82f6" />
                    </svg>
                    <span className="absolute bottom-0px right-0px w-8px h-8px rounded-full bg-emerald-500 ring-1 ring-white" />
                  </div>
                  <div
                    className={`flex flex-col text-left overflow-hidden transition-all duration-300 ease-in-out ${
                      isSidebarOpen
                        ? "opacity-100 max-w-140px translate-x-0px"
                        : "opacity-0 max-w-0px -translate-x-8px pointer-events-none"
                    }`}
                  >
                    <span className="text-white font-semibold text-xs tracking-tight truncate whitespace-nowrap">
                      {state?.admin?.fullName || "Nil Yeager"}
                    </span>
                    <span className="text-white/70 text-10.5px truncate whitespace-nowrap">
                      {state?.admin?.jobTitle || state?.admin?.workEmail || "HR Admin"}
                    </span>
                  </div>
                </div>
                {isSidebarOpen && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onLogout) onLogout();
                    }}
                    className="p-4px rounded hover:bg-white/10 text-white/50 hover:text-rose-400 shrink-0 transition-colors"
                    title="Sign Out"
                  >
                    <LogOut className="w-14px h-14px" />
                  </span>
                )}
              </button>

              {/* Profile Popup Menu */}
              {showProfileMenu && (
                <div className="absolute bottom-full left-0px mb-8px w-224px bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl py-8px z-50 text-xs animate-fadeIn text-slate-800 dark:text-slate-100">
                  <div className="px-12px py-6px border-b border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      {state?.admin?.fullName || "Nil Yeager"}
                    </div>
                    <div className="text-10px text-slate-500 truncate">
                      {state?.admin?.workEmail || "recruiter@employx.io"}
                    </div>
                    <div className="text-10px font-semibold text-orange-600 dark:text-orange-400 mt-2px">
                      {state?.admin?.jobTitle || "HR Admin / Recruiter"}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleTabChange("dashboard");
                    }}
                    className="w-full text-left px-12px py-6px hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-8px transition-colors cursor-pointer"
                  >
                    <LayoutDashboard className="w-14px h-14px text-blue-500" />
                    <span className="font-medium">Overview</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleTabChange("settings");
                    }}
                    className="w-full text-left px-12px py-6px hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-8px transition-colors cursor-pointer"
                  >
                    <Settings className="w-14px h-14px text-slate-500" />
                    <span className="font-medium">Workspace Settings</span>
                  </button>
                  <div className="border-t border-slate-100 dark:border-slate-800 my-4px" />
                  {onLogout && (
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        onLogout();
                      }}
                      className="w-full text-left px-12px py-6px hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 flex items-center gap-8px transition-colors cursor-pointer font-medium"
                    >
                      <LogOut className="w-14px h-14px text-rose-600" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* =========================================================================
          MAIN CONTENT AREA & TOP HEADER BAR (Dynamic left padding to offset fixed sidebar)
         ========================================================================= */}
      <div
        className={`flex-1 flex flex-col min-w-0px transition-all duration-300 ${
          isSidebarOpen ? "pl-240px xl:pl-256px" : "pl-64px"
        }`}
      >
        {/* Top Header Bar (Fixed at top) */}
        <header
          className={`fixed top-0px right-0px h-56px bg-portal-slate text-white border-b border-white/10 px-16px sm:px-24px flex items-center justify-between shadow-xs z-30 transition-all duration-300 ${
            isSidebarOpen ? "left-240px xl:left-256px" : "left-64px"
          }`}
        >
          {/* Left Controls: Hamburger + Search Input */}
          <div className="flex items-center gap-14px flex-1 max-w-md">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-6px rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Toggle Sidebar"
            >
              <Menu className="w-16px h-16px" />
            </button>

            {/* Rounded Search Input with Icon */}
            <div className="relative w-full max-w-xs">
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-32px pl-32px pr-12px text-xs bg-white/10 border border-white/20 rounded-full text-white placeholder-white/50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:bg-white/15 transition-all"
              />
              <Search className="w-14px h-14px text-white/60 absolute left-10px top-10px pointer-events-none" />
            </div>

            {/* View Breadcrumb */}
            <div className="hidden md:flex items-center gap-6px pl-8px border-l border-white/20">
              <span className="text-xs font-bold text-white/90">
                {currentTab === "dashboard" && "EmployX Overview"}
                {currentTab === "create-job" && "Create New Job Posting"}
                {currentTab === "jobs-list" && "Job Requisitions & Postings"}
                {currentTab === "pipeline" && "Hiring Pipeline"}
                {currentTab === "connectors" && "Sourcing Connectors"}
                {currentTab === "interactions" && "Interactions Feed"}
                {currentTab === "team" && "Team & Roles"}
                {currentTab === "settings" && "Workspace Settings"}
              </span>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-6px sm:gap-8px">
            {/* Dark Mode Moon Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-8px rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Toggle Theme"
            >
              {isDarkMode ? (
                <Sun className="w-16px h-16px text-amber-300" />
              ) : (
                <Moon className="w-16px h-16px" />
              )}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-8px rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors relative cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-16px h-16px" />
                <span className="w-8px h-8px rounded-full bg-orange-400 absolute top-6px right-6px ring-2 ring-portal-slate" />
              </button>

              {showNotifications && (
                <div className="absolute right-0px mt-8px w-288px bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-12px z-50 text-xs space-y-8px animate-fadeIn text-slate-800 dark:text-slate-100">
                  <div className="flex items-center justify-between pb-4px border-b border-slate-100 dark:border-slate-800 font-bold">
                    <span>Notifications (3)</span>
                    <span className="text-10px text-blue-500 font-normal">Mark read</span>
                  </div>
                  <div className="p-8px bg-blue-50/50 dark:bg-blue-950/30 rounded-lg">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      10 new candidates applied
                    </span>
                    <p className="text-10px text-slate-500">For Project Manager Requisition</p>
                  </div>
                  <div className="p-8px bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Offer signed by Alex Rivera
                    </span>
                    <p className="text-10px text-slate-500">Target start date 01/09/2026</p>
                  </div>
                </div>
              )}
            </div>

            {/* Chat / Message Icon */}
            <button
              onClick={() => toast.info("Opened Recruiter Live Chat")}
              className="p-8px rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Messages"
            >
              <MessageSquare className="w-16px h-16px" />
            </button>

            {/* US Flag / Language Selector */}
            <div
              className="flex items-center px-6px py-4px rounded hover:bg-white/10 cursor-pointer transition-colors"
              title="Language: English (US)"
            >
              <span className="text-base leading-none">🇺🇸</span>
            </div>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className="p-8px rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer hidden sm:inline-flex"
              title="Fullscreen"
            >
              {isFullscreen ? (
                <Minimize2 className="w-16px h-16px" />
              ) : (
                <Maximize2 className="w-16px h-16px" />
              )}
            </button>
          </div>
        </header>

        {/* Fixed Header Spacer */}
        <div className="h-56px shrink-0" aria-hidden="true" />

        {/* Viewport Content */}
        <main className="flex-1 p-14px sm:p-18px lg:p-20px">
          <div className="w-full max-w-1750px mx-auto">
            {currentTab === "dashboard" && (
              <EmployXDashboardOverview
                state={state}
                onNavigateTab={(tab) => handleTabChange(tab)}
              />
            )}

            {(currentTab === "jobs-list" ||
              currentTab === "create-job" ||
              currentTab === "jobs") && (
              <div className="space-y-16px animate-fadeIn">
                <CompanyJobsList
                  state={state}
                  onCreateNewJob={() => setIsCreateJobModalOpen(true)}
                  onNavigatePipeline={() => handleTabChange("pipeline")}
                />
              </div>
            )}

            {currentTab === "pipeline" && (
              <div className="space-y-16px animate-fadeIn">
                <CompanyPipelineBoard
                  companyName={state.profile.name}
                  logoUrl={state.profile.logoUrl}
                  candidates={candidates}
                  onAdvanceCandidate={onAdvanceCandidate}
                  workflowStages={state.recruitmentWorkflow}
                />
              </div>
            )}

            {currentTab === "connectors" && (
              <div className="space-y-16px animate-fadeIn">
                <ConnectorsHub
                  onFetchCandidates={onFetchConnectorCandidates}
                  interactionsCount={
                    interactionsLog.filter(
                      (l) => l.channel === "LinkedIn" || l.channel === "Google Sheets",
                    ).length
                  }
                />
              </div>
            )}

            {currentTab === "interactions" && (
              <div className="space-y-16px animate-fadeIn bg-white dark:bg-slate-850 border border-slate-200/90 dark:border-slate-800 rounded-xl p-16px shadow-xs">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    Candidate Interactions Audit Feed
                  </h2>
                  <p className="text-xs text-slate-500">
                    Real-time audit log of all candidate stage advances, connector imports, and
                    recruiter actions.
                  </p>
                </div>

                <div className="overflow-x-auto mt-12px border border-slate-200 dark:border-slate-800 rounded-lg">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase text-10px">
                      <tr>
                        <th className="p-10px">Timestamp</th>
                        <th className="p-10px">Actor / Recruiter</th>
                        <th className="p-10px">Action Description</th>
                        <th className="p-10px">Channel</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {interactionsLog.length > 0 ? (
                        interactionsLog.map((log) => (
                          <tr
                            key={log.id}
                            className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                          >
                            <td className="p-10px text-slate-400 font-mono text-10.5px">
                              {log.at}
                            </td>
                            <td className="p-10px font-semibold text-slate-800 dark:text-slate-200">
                              {log.actor}
                            </td>
                            <td className="p-10px text-slate-700 dark:text-slate-300">
                              {log.action}
                            </td>
                            <td className="p-10px">
                              <span className="bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 px-8px py-2px rounded text-10px font-semibold">
                                {log.channel}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="p-24px text-center text-slate-400 text-xs">
                            No interactions logged yet. Sync a connector or advance candidates to
                            populate this table.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {currentTab === "team" && (
              <div className="space-y-16px animate-fadeIn">
                <TeamManagement state={state} setState={setState} />
              </div>
            )}

            {currentTab === "settings" && (
              <div className="space-y-16px animate-fadeIn">
                <CompanySettingsComponent state={state} setState={setState} />
              </div>
            )}
          </div>
        </main>

        {/* Monorepo Standard Dashboard Footer (Full-width edge-to-edge flush footer) */}
        <Footer
          linksCol1={[
            { label: "Post New Job", href: "#", onClick: () => setIsCreateJobModalOpen(true) },
            { label: "Manage Jobs", href: "#", onClick: () => handleTabChange("jobs-list") },
            { label: "Pipeline Board", href: "#", onClick: () => handleTabChange("pipeline") },
            { label: "Connectors Hub", href: "#", onClick: () => handleTabChange("connectors") },
            { label: "Team Management", href: "#", onClick: () => handleTabChange("team") },
            { label: "Company Settings", href: "#", onClick: () => handleTabChange("settings") },
          ]}
          linksCol2={[
            { label: "Candidate Portal", href: getCandidateDomainUrl() },
            { label: "Admin CRM Panel", href: getAdminDomainUrl() },
            { label: "Company Home", href: "/" },
          ]}
        />
      </div>

      {/* Global Quick Create Job Modal */}
      <CreateJobModal
        isOpen={isCreateJobModalOpen}
        onClose={() => setIsCreateJobModalOpen(false)}
        state={state}
        onJobCreated={() => {
          setIsCreateJobModalOpen(false);
          handleTabChange("jobs-list");
        }}
      />
    </div>
  );
};

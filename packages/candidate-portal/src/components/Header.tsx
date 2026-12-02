import React from "react";
import { CandidateProfile } from "../types/candidate";
import { Bell, MessageSquare, Sun, Moon, LogOut, Settings } from "lucide-react";
import { toast } from "../lib/sweetalert";
import { CandidateAuthService, CompanyDocument } from "@talent-flow/api";

interface HeaderProps {
  candidate: CandidateProfile;
  company?: CompanyDocument | null;
  activeCandidateKey?: string;
  onSelectCandidate?: (key: string) => void;
  unreadCount: number;
  onToggleNotifications: () => void;
  onOpenHelpdesk: () => void;
  onOpenSettings: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  candidate,
  company,
  unreadCount,
  onToggleNotifications,
  onOpenHelpdesk,
  onOpenSettings,
  darkMode,
  onToggleDarkMode,
  onLogout,
}) => {
  const handleLogoutCandidate = async () => {
    await CandidateAuthService.signOut();
    localStorage.removeItem("talentflow_candidate_auth");
    localStorage.removeItem("talentflow_candidate_profile");
    toast.info("Candidate session signed out");
    if (onLogout) {
      onLogout();
    }
    window.location.href = "/";
  };

  const compColor = company?.brandColor || "#6366f1";
  const compName = company?.name || candidate.companyName || "TalentFlow Hub";

  return (
    <>
      <header className="fixed top-0px left-0px right-0px z-50 border-b border-border bg-card/95 backdrop-blur-md font-sans shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-12px px-24px py-12px">
          {/* Brand Logo & Candidate Title */}
          <div className="flex items-center gap-12px">
            <a
              href="/"
              title="Candidate Portal Directory"
              className="flex items-center gap-10px group cursor-pointer"
            >
              {company?.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={compName}
                  className="h-32px w-auto max-w-160px object-contain shrink-0 group-hover:scale-105 transition-transform"
                />
              ) : (
                <span
                  className="grid size-36px place-items-center rounded-xl text-white font-bold text-xs shadow-xs shrink-0 group-hover:scale-105 transition-transform"
                  style={{ backgroundColor: compColor }}
                >
                  {compName.substring(0, 2).toUpperCase()}
                </span>
              )}
              <div className="leading-tight">
                <div className="flex items-center gap-6px">
                  <p className="text-sm font-semibold text-foreground group-hover:text-ember transition-colors">
                    {compName}
                  </p>
                  <span className="text-10px font-mono px-6px py-2px rounded bg-surface border border-border text-muted-foreground">
                    /{company?.subdomain || "portal"}/
                  </span>
                </div>
                <p className="text-11px text-muted-foreground">
                  {candidate.name} · Candidate Operations
                </p>
              </div>
            </a>
          </div>

          {/* Navigation Actions */}
          <div className="flex items-center gap-8px">
            {/* Candidate Profile Pill */}
            <div className="flex items-center gap-8px rounded-md border border-border bg-surface px-12px py-6px text-xs text-foreground">
              {candidate.avatarUrl ? (
                <img
                  src={candidate.avatarUrl}
                  alt={candidate.name}
                  className="size-18px rounded-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="size-18px rounded-full bg-ember text-white text-10px font-bold flex items-center justify-center">
                  {candidate.name ? candidate.name.charAt(0).toUpperCase() : "U"}
                </div>
              )}
              <span className="font-semibold text-foreground">{candidate.name}</span>
              <span className="text-muted-foreground text-10px">
                ({candidate.roleTitle || "Candidate"})
              </span>
            </div>

            {/* HR Chat Button */}
            <button
              onClick={onOpenHelpdesk}
              className="flex items-center gap-6px rounded-md bg-surface border border-border px-12px py-6px text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
            >
              <MessageSquare className="size-14px text-ember" />
              <span>Ask HR</span>
            </button>

            {/* Settings */}
            <button
              onClick={onOpenSettings}
              className="p-6px rounded-md bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
              title="Candidate Settings"
            >
              <Settings className="size-16px text-muted-foreground" />
            </button>

            {/* Notifications */}
            <button
              onClick={onToggleNotifications}
              className="relative p-6px rounded-md bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="size-16px" />
              {unreadCount > 0 && (
                <span className="absolute -top-4px -right-4px size-16px bg-ember text-ember-foreground rounded-full text-10px font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Sign Out Candidate Session */}
            <button
              onClick={handleLogoutCandidate}
              className="p-6px rounded-md bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
              title="Sign Out Candidate Session"
            >
              <LogOut className="size-16px text-ember" />
            </button>

            {/* Theme Switcher */}
            <button
              onClick={onToggleDarkMode}
              className="p-6px rounded-md bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
              title="Toggle theme"
            >
              {darkMode ? (
                <Sun className="size-16px text-warning" />
              ) : (
                <Moon className="size-16px text-ember" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fixed Navbar Spacer */}
      <div className="h-57px shrink-0" aria-hidden="true" />
    </>
  );
};

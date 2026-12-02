import React, { useState, useEffect, useRef } from "react";
import {
  CandidateApiService,
  CandidateSettingsBackendService as SettingsBackendService,
  uploadCandidateFileToStorage,
  type CandidateSettings as CandidateSettingsType,
} from "@talent-flow/api";
import { User, Bell, FileText, Save, Lock, Eye, Camera, Upload } from "lucide-react";
import { toast } from "../lib/sweetalert";

interface CandidateSettingsProps {
  onClose?: () => void;
  onUpdateAvatar?: (avatarUrl: string) => void;
}

type TabType = "profile" | "notifications" | "privacy" | "documents" | "account";

export const CandidateSettingsComponent: React.FC<CandidateSettingsProps> = ({
  onClose,
  onUpdateAvatar,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatarUrl, setAvatarUrl] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("talentflow_candidate_profile");
      if (stored) {
        try {
          return JSON.parse(stored).avatarUrl || "";
        } catch {
          // ignore
        }
      }
    }
    return "";
  });

  const [settings, setSettings] = useState<CandidateSettingsType>(() =>
    CandidateApiService.getSettings(),
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    SettingsBackendService.fetchCandidateSettings().then((data) => {
      setSettings(data);
    });
  }, []);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB");
      return;
    }

    try {
      toast.loading("Uploading profile image...", { id: "settings-avatar-upload" });
      const path = `candidates/${settings.profile.fullName || "cand"}/avatar_${Date.now()}`;
      const url = await uploadCandidateFileToStorage(file, path);
      setAvatarUrl(url);
      if (onUpdateAvatar) {
        onUpdateAvatar(url);
      }
      toast.success("Profile photo uploaded successfully!", { id: "settings-avatar-upload" });
    } catch (err) {
      console.error("Avatar upload failed:", err);
      toast.error("Failed to upload avatar", { id: "settings-avatar-upload" });
    }
  };

  const handleSave = async () => {
    setLoading(true);
    const res = await SettingsBackendService.saveCandidateSettings(settings);
    setLoading(false);
    if (res.success) {
      toast.success("Candidate portal settings saved!");
    } else {
      toast.error("Failed to save candidate settings");
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-24px shadow-lifted space-y-24px font-sans max-w-4xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-16px border-b border-border pb-16px">
        <div>
          <span className="text-10px font-bold tracking-wider text-ember uppercase">
            Candidate Portal Backend
          </span>
          <h2 className="text-2xl font-display font-bold text-foreground mt-2px">
            Candidate Account & Preferences
          </h2>
          <p className="text-xs text-muted-foreground mt-2px">
            Manage your personal profile, notification preferences, privacy visibility and
            documents.
          </p>
        </div>

        <div className="flex items-center gap-8px">
          {onClose && (
            <button
              onClick={onClose}
              className="px-12px py-6px rounded-lg border border-border text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
            >
              Back to Portal
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={loading}
            className="inline-flex items-center gap-6px bg-ember text-ember-foreground hover:bg-ember/90 font-medium text-xs px-16px py-8px rounded-lg transition-colors shadow-xs cursor-pointer"
          >
            <Save className="size-14px" />
            <span>{loading ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap gap-8px border-b border-border pb-12px">
        {[
          { id: "profile", label: "Profile Details", icon: User },
          { id: "notifications", label: "Job & Stage Alerts", icon: Bell },
          { id: "privacy", label: "Privacy & Visibility", icon: Eye },
          { id: "documents", label: "Resumes & Documents", icon: FileText },
          { id: "account", label: "Account Security", icon: Lock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex items-center gap-6px px-12px py-6px rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-ember text-ember-foreground shadow-xs"
                  : "bg-surface border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-14px" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Profile Details */}
      {activeTab === "profile" && (
        <div className="space-y-16px text-xs">
          {/* Candidate Avatar Photo Card */}
          <div className="p-16px rounded-xl border border-border bg-surface/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-16px">
            <div className="flex items-center gap-14px">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="relative group size-56px rounded-full overflow-hidden ring-2 ring-ember/30 bg-card shrink-0 cursor-pointer flex items-center justify-center shadow-xs"
                title="Click to upload profile photo"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                ) : (
                  <div className="size-full bg-gradient-to-br from-ember to-orange-600 text-white flex items-center justify-center font-bold text-lg">
                    {settings.profile?.fullName
                      ? settings.profile.fullName.charAt(0).toUpperCase()
                      : "U"}
                  </div>
                )}
                <div className="absolute inset-0px bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Camera className="size-16px text-white" />
                </div>
              </div>
              <div>
                <p className="font-bold text-sm text-foreground">Profile Picture</p>
                <p className="text-11px text-muted-foreground mt-2px">
                  PNG, JPG, WebP or SVG up to 5MB. Rendered in dashboard headers and badges.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-8px">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarFileChange}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-6px px-12px py-6px rounded-lg bg-ember text-ember-foreground text-xs font-semibold hover:bg-ember/90 transition-colors cursor-pointer"
              >
                <Upload className="size-14px" />
                <span>Upload New Photo</span>
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUrl("");
                    if (onUpdateAvatar) onUpdateAvatar("");
                    toast.info("Profile photo cleared");
                  }}
                  className="px-12px py-6px rounded-lg border border-border text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-16px">
            <div>
              <label className="block text-muted-foreground font-medium mb-4px">
                Full Candidate Name
              </label>
              <input
                type="text"
                value={settings.profile?.fullName || ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, fullName: e.target.value },
                  }))
                }
                className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
              />
            </div>

            <div>
              <label className="block text-muted-foreground font-medium mb-4px">
                Email Address
              </label>
              <input
                type="email"
                value={settings.profile?.email || ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, email: e.target.value },
                  }))
                }
                className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
              />
            </div>

            <div>
              <label className="block text-muted-foreground font-medium mb-4px">Phone Number</label>
              <input
                type="text"
                value={settings.profile?.phone || ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, phone: e.target.value },
                  }))
                }
                className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
              />
            </div>

            <div>
              <label className="block text-muted-foreground font-medium mb-4px">
                Current Location
              </label>
              <input
                type="text"
                value={settings.profile?.currentLocation || ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, currentLocation: e.target.value },
                  }))
                }
                className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
              />
            </div>

            <div>
              <label className="block text-muted-foreground font-medium mb-4px">
                LinkedIn Profile URL
              </label>
              <input
                type="text"
                value={settings.profile?.linkedinUrl || ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, linkedinUrl: e.target.value },
                  }))
                }
                className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
              />
            </div>

            <div>
              <label className="block text-muted-foreground font-medium mb-4px">
                GitHub / Portfolio URL
              </label>
              <input
                type="text"
                value={settings.profile?.githubUrl || ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, githubUrl: e.target.value },
                  }))
                }
                className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-muted-foreground font-medium mb-4px">
                Professional Headline
              </label>
              <input
                type="text"
                value={settings.profile?.headline || ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, headline: e.target.value },
                  }))
                }
                className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-muted-foreground font-medium mb-4px">
                Summary / Bio
              </label>
              <textarea
                rows={3}
                value={settings.profile?.bio || ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, bio: e.target.value },
                  }))
                }
                className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Notifications */}
      {activeTab === "notifications" && (
        <div className="space-y-12px text-xs">
          <label className="flex items-center justify-between p-14px rounded-lg border border-border bg-surface cursor-pointer">
            <div>
              <p className="font-semibold text-foreground">Application Stage Updates</p>
              <p className="text-11px text-muted-foreground">
                Receive emails when your application advances or moves to interview stage.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications?.applicationStatusAlerts ?? true}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  notifications: {
                    ...prev.notifications,
                    applicationStatusAlerts: e.target.checked,
                  },
                }))
              }
              className="accent-ember size-16px"
            />
          </label>

          <label className="flex items-center justify-between p-14px rounded-lg border border-border bg-surface cursor-pointer">
            <div>
              <p className="font-semibold text-foreground">Interview Invitation Alerts</p>
              <p className="text-11px text-muted-foreground">
                Get notified when recruiters issue interview slot links or calendar invites.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications?.interviewReminders ?? true}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  notifications: { ...prev.notifications, interviewReminders: e.target.checked },
                }))
              }
              className="accent-ember size-16px"
            />
          </label>

          <label className="flex items-center justify-between p-14px rounded-lg border border-border bg-surface cursor-pointer">
            <div>
              <p className="font-semibold text-foreground">SMS Reminder Messages</p>
              <p className="text-11px text-muted-foreground">
                Receive SMS reminders 2 hours before scheduled interview sessions.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications?.smsAlerts ?? false}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  notifications: { ...prev.notifications, smsAlerts: e.target.checked },
                }))
              }
              className="accent-ember size-16px"
            />
          </label>
        </div>
      )}

      {/* TAB 3: Privacy */}
      {activeTab === "privacy" && (
        <div className="space-y-12px text-xs">
          <label className="flex items-center justify-between p-14px rounded-lg border border-border bg-surface cursor-pointer">
            <div>
              <p className="font-semibold text-foreground">"Open to Opportunities" Status</p>
              <p className="text-11px text-muted-foreground">
                Show recruiters that you are actively interviewing and open to offers.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.privacy?.allowDirectMessages ?? true}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  privacy: { ...prev.privacy, allowDirectMessages: e.target.checked },
                }))
              }
              className="accent-ember size-16px"
            />
          </label>

          <label className="flex items-center justify-between p-14px rounded-lg border border-border bg-surface cursor-pointer">
            <div>
              <p className="font-semibold text-foreground">Anonymous Screening Opt-In</p>
              <p className="text-11px text-muted-foreground">
                Anonymize your name and photo during initial recruiter resume parsing.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.privacy?.anonymizeResume ?? false}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  privacy: { ...prev.privacy, anonymizeResume: e.target.checked },
                }))
              }
              className="accent-ember size-16px"
            />
          </label>
        </div>
      )}

      {/* TAB 4: Documents */}
      {activeTab === "documents" && (
        <div className="space-y-16px text-xs">
          <div>
            <label className="block text-muted-foreground font-medium mb-4px">
              Primary Resume File Name
            </label>
            <input
              type="text"
              value={settings.documents?.primaryResumeName || ""}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  documents: { ...prev.documents, primaryResumeName: e.target.value },
                }))
              }
              className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
            />
          </div>

          <div>
            <label className="block text-muted-foreground font-medium mb-4px">
              Portfolio & Project Link
            </label>
            <input
              type="text"
              value={settings.documents?.portfolioUrl || ""}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  documents: { ...prev.documents, portfolioUrl: e.target.value },
                }))
              }
              className="w-full bg-surface border border-border rounded-md px-12px py-8px text-foreground focus:outline-none focus:border-ember"
            />
          </div>
        </div>
      )}

      {/* TAB 5: Account & Security */}
      {activeTab === "account" && (
        <div className="space-y-12px text-xs">
          <div className="p-14px rounded-lg border border-border bg-surface flex items-center justify-between">
            <div>
              <p className="font-semibold text-foreground">Two-Factor Authentication (MFA)</p>
              <p className="text-11px text-muted-foreground">
                Secure your candidate portal account with an authenticator app.
              </p>
            </div>
            <button
              onClick={() => {
                const nextMfa = !settings.account?.mfaEnabled;
                setSettings((prev) => ({
                  ...prev,
                  account: { ...prev.account, mfaEnabled: nextMfa },
                }));
                toast.success(nextMfa ? "MFA enabled for candidate portal" : "MFA disabled");
              }}
              className="px-12px py-4px rounded bg-ember text-ember-foreground font-medium cursor-pointer"
            >
              {settings.account?.mfaEnabled ? "Enabled" : "Enable MFA"}
            </button>
          </div>

          <div className="p-14px rounded-lg border border-border bg-surface flex items-center justify-between">
            <div>
              <p className="font-semibold text-foreground">Password Credentials</p>
              <p className="text-11px text-muted-foreground">
                Last updated: {settings.account?.passwordLastChanged || "2026-08-15"}
              </p>
            </div>
            <button
              onClick={() => toast.info("Password reset instructions sent to your email")}
              className="px-12px py-4px rounded bg-surface border border-border text-foreground hover:bg-accent cursor-pointer"
            >
              Change Password
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateSettingsComponent;

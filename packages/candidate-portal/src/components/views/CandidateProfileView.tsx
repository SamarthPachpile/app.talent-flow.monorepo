import React, { useState, useRef } from "react";
import { FileText, Upload, Linkedin, Github, Globe, Save, X, Plus, Camera } from "lucide-react";
import { CandidateProfile } from "../../types/candidate";
import { uploadCandidateFileToStorage } from "@talent-flow/api";
import { toast } from "../../lib/sweetalert";

interface CandidateProfileViewProps {
  candidate: CandidateProfile;
  onUpdateProfile?: (updated: Partial<CandidateProfile>) => void;
  onUpdateAvatar?: (avatarUrl: string) => void;
}

export const CandidateProfileView: React.FC<CandidateProfileViewProps> = ({
  candidate,
  onUpdateProfile,
  onUpdateAvatar,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState(candidate.avatarUrl || "");
  const [name, setName] = useState(candidate.name);
  const [email, setEmail] = useState(candidate.email);
  const [phone, setPhone] = useState(candidate.phone);
  const [location, setLocation] = useState(candidate.location);
  const roleTitle = candidate.roleTitle;
  const department = candidate.department;
  const [bio, setBio] = useState(
    "Senior software engineer specializing in scalable fullstack web platforms, distributed systems, and modern component architectures.",
  );
  const [skills, setSkills] = useState<string[]>([
    "React 19",
    "TypeScript",
    "Node.js",
    "TailwindCSS",
    "PostgreSQL",
    "GraphQL",
    "Docker",
    "CI/CD",
  ]);
  const [newSkill, setNewSkill] = useState("");

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB");
      return;
    }

    try {
      toast.loading("Uploading candidate profile photo...", { id: "avatar-upload-profile" });
      const path = `candidates/${candidate.id || "cand"}/avatar_${Date.now()}`;
      const url = await uploadCandidateFileToStorage(file, path);
      setAvatar(url);
      if (onUpdateAvatar) {
        onUpdateAvatar(url);
      }
      if (onUpdateProfile) {
        onUpdateProfile({ avatarUrl: url });
      }
      toast.success("Profile photo updated successfully!", { id: "avatar-upload-profile" });
    } catch (err) {
      console.error("Avatar upload failed:", err);
      toast.error("Failed to upload avatar image", { id: "avatar-upload-profile" });
    }
  };

  const handleSave = () => {
    if (onUpdateProfile) {
      onUpdateProfile({
        name,
        email,
        phone,
        location,
        roleTitle,
        department,
        avatarUrl: avatar,
      });
    }
    toast.success("Candidate profile updated successfully!");
  };

  return (
    <div className="space-y-14px animate-fadeIn">
      {/* Top Banner Card */}
      <div className="bg-white dark:bg-slate-850 rounded-md border border-slate-200/90 dark:border-slate-800 shadow-2xs p-14px sm:p-16px">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-12px">
          <div className="flex items-center gap-12px">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative group w-48px h-48px min-w-48px min-h-48px rounded-full overflow-hidden ring-2 ring-sky-200 dark:ring-sky-900 bg-slate-100 dark:bg-slate-800 shrink-0 cursor-pointer shadow-xs"
              title="Click to upload profile photo"
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt={name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                  {name ? name.charAt(0).toUpperCase() : "U"}
                </div>
              )}
              <div className="absolute inset-0px bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Camera className="w-16px h-16px text-white" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-8px">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  {name}
                </h2>
                <span className="px-6px py-2px rounded text-9.5px font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Verified Candidate
                </span>
              </div>
              <div className="flex items-center gap-8px mt-2px">
                <p className="text-11px text-slate-500 dark:text-slate-400">
                  {roleTitle} • {department}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-10.5px text-sky-cyan hover:underline font-semibold flex items-center gap-4px cursor-pointer"
                >
                  <Camera className="w-12px h-12px" />
                  <span>Change Photo</span>
                </button>
              </div>
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarFileChange}
            accept="image/*"
            className="hidden"
          />

          <button
            onClick={handleSave}
            className="inline-flex items-center gap-6px px-14px py-6px rounded bg-sky-cyan hover:bg-cyan-bright text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Save className="w-12px h-12px" />
            <span>Save Profile</span>
          </button>
        </div>
      </div>

      {/* Main Profile Form Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-14px">
        {/* Left Column: Personal & Contact Info */}
        <div className="lg:col-span-2 space-y-14px">
          <div className="bg-white dark:bg-slate-850 rounded-md border border-slate-200/90 dark:border-slate-800 shadow-2xs p-14px sm:p-16px space-y-12px">
            <h3 className="text-xs sm:text-13px font-semibold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-8px">
              Personal & Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-12px">
              <div>
                <label className="block text-11px font-medium text-slate-700 dark:text-slate-300 mb-4px">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-32px px-10px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-sky-cyan focus:border-sky-cyan"
                />
              </div>

              <div>
                <label className="block text-11px font-medium text-slate-700 dark:text-slate-300 mb-4px">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-32px px-10px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-sky-cyan focus:border-sky-cyan"
                />
              </div>

              <div>
                <label className="block text-11px font-medium text-slate-700 dark:text-slate-300 mb-4px">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-32px px-10px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-sky-cyan focus:border-sky-cyan"
                />
              </div>

              <div>
                <label className="block text-11px font-medium text-slate-700 dark:text-slate-300 mb-4px">
                  Current Location / Timezone
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-32px px-10px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-sky-cyan focus:border-sky-cyan"
                />
              </div>
            </div>

            <div>
              <label className="block text-11px font-medium text-slate-700 dark:text-slate-300 mb-4px">
                Candidate Bio & Executive Summary
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-8px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-sky-cyan focus:border-sky-cyan"
              />
            </div>
          </div>

          {/* Skills & Competencies */}
          <div className="bg-white dark:bg-slate-850 rounded-md border border-slate-200/90 dark:border-slate-800 shadow-2xs p-14px sm:p-16px space-y-12px">
            <h3 className="text-xs sm:text-13px font-semibold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-8px">
              Core Skills & Technical Competencies
            </h3>

            <div className="flex flex-wrap gap-6px">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-4px px-10px py-2px bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-full text-11px font-medium"
                >
                  <span>{skill}</span>
                  <button
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    <X className="w-12px h-12px" />
                  </button>
                </span>
              ))}
            </div>

            <form onSubmit={handleAddSkill} className="flex gap-8px pt-4px">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add new skill (e.g. Docker, TypeScript)..."
                className="flex-1 h-32px px-10px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-sky-cyan focus:border-sky-cyan"
              />
              <button
                type="submit"
                className="h-32px px-12px rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors flex items-center gap-4px cursor-pointer"
              >
                <Plus className="w-14px h-14px" />
                <span>Add</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Resume & Online Profiles */}
        <div className="space-y-14px">
          {/* Primary Resume */}
          <div className="bg-white dark:bg-slate-850 rounded-md border border-slate-200/90 dark:border-slate-800 shadow-2xs p-14px sm:p-16px space-y-12px">
            <h3 className="text-xs sm:text-13px font-semibold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-8px">
              Primary Resume
            </h3>

            <div className="p-12px bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-lg space-y-6px">
              <div className="flex items-center gap-10px">
                <div className="w-32px h-32px min-w-32px min-h-32px rounded-md bg-sky-100 dark:bg-sky-900/60 text-sky-cyan flex items-center justify-center">
                  <FileText className="w-16px h-16px" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                    Alex_Rivera_Resume_2026.pdf
                  </div>
                  <div className="text-9.5px text-slate-500">2.4 MB • Uploaded & Verified</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => toast.info("Select updated resume PDF to upload")}
              className="w-full h-32px border border-dashed border-slate-300 dark:border-slate-700 hover:border-sky-cyan text-slate-600 dark:text-slate-300 hover:text-sky-cyan rounded text-xs font-semibold flex items-center justify-center gap-6px transition-colors cursor-pointer"
            >
              <Upload className="w-14px h-14px" />
              <span>Upload Updated Resume</span>
            </button>
          </div>

          {/* Social Profiles */}
          <div className="bg-white dark:bg-slate-850 rounded-md border border-slate-200/90 dark:border-slate-800 shadow-2xs p-14px sm:p-16px space-y-12px">
            <h3 className="text-xs sm:text-13px font-semibold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-8px">
              Online Profiles
            </h3>

            <div className="space-y-10px">
              <div>
                <label className="block text-11px font-medium text-slate-700 dark:text-slate-300 mb-4px flex items-center gap-6px">
                  <Linkedin className="w-12px h-12px text-blue-600" />
                  LinkedIn Profile
                </label>
                <input
                  type="text"
                  defaultValue="https://linkedin.com/in/alex-rivera-dev"
                  className="w-full h-32px px-10px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-11px font-medium text-slate-700 dark:text-slate-300 mb-4px flex items-center gap-6px">
                  <Github className="w-12px h-12px text-slate-800 dark:text-slate-200" />
                  GitHub Repository
                </label>
                <input
                  type="text"
                  defaultValue="https://github.com/alexrivera-dev"
                  className="w-full h-32px px-10px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-11px font-medium text-slate-700 dark:text-slate-300 mb-4px flex items-center gap-6px">
                  <Globe className="w-12px h-12px text-emerald-600" />
                  Portfolio Website
                </label>
                <input
                  type="text"
                  defaultValue="https://alexrivera.dev"
                  className="w-full h-32px px-10px text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

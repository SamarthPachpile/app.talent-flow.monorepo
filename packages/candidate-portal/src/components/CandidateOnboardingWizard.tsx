import React, { useState, useMemo, useRef } from "react";
import {
  User,
  Phone,
  Globe,
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  Mail,
  CheckCircle,
  Upload,
  Paperclip,
  Camera,
} from "lucide-react";
import { toast } from "../lib/sweetalert";
import {
  CandidateApiService,
  CandidateDocument,
  uploadCandidateFileToStorage,
} from "@talent-flow/api";

interface CandidateOnboardingWizardProps {
  candidateData: Partial<CandidateDocument>;
  onComplete: (completedCandidate: CandidateDocument) => void;
}

export const CandidateOnboardingWizard: React.FC<CandidateOnboardingWizardProps> = ({
  candidateData,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalSteps = 4;
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Retrieve fallback saved candidate details from localStorage if candidateData is partial
  const savedProfile = useMemo(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("talentflow_candidate_profile");
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }
    return {};
  }, []);

  // Step 1: Pre-populate from signup / authentication details
  const initialFullName = candidateData.fullName || savedProfile.fullName || "";
  const initialPhone = candidateData.phone || savedProfile.phone || "";
  const initialEmail = candidateData.email || savedProfile.email || "";
  const initialCountry = candidateData.country || savedProfile.country || "";
  const initialAvatar = candidateData.avatarUrl || savedProfile.avatarUrl || "";

  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [email] = useState(initialEmail);
  const [country, setCountry] = useState(initialCountry);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatar);
  const [bio, setBio] = useState(candidateData.bio || savedProfile.bio || "");

  // Step 2: Resume Details - Clean empty for fresh onboarding
  const [experienceYears, setExperienceYears] = useState(
    candidateData.experienceYears || savedProfile.experienceYears || "",
  );
  const [skillsInput, setSkillsInput] = useState(
    candidateData.skills?.join(", ") || savedProfile.skills?.join(", ") || "",
  );
  const [linkedinUrl, setLinkedinUrl] = useState(
    candidateData.linkedinUrl || savedProfile.linkedinUrl || "",
  );
  const [githubUrl, setGithubUrl] = useState(
    candidateData.githubUrl || savedProfile.githubUrl || "",
  );
  const [portfolioUrl, setPortfolioUrl] = useState(
    candidateData.portfolioUrl || savedProfile.portfolioUrl || "",
  );
  const [resumeFileName, setResumeFileName] = useState(
    candidateData.resumeFileName || savedProfile.resumeFileName || "",
  );
  const [resumeSummary, setResumeSummary] = useState(
    (candidateData as any).resumeSummary || savedProfile.resumeSummary || "",
  );

  // Step 3: Education & Experience - Clean empty for fresh onboarding
  const [degree, setDegree] = useState(
    candidateData.education?.degree || savedProfile.education?.degree || "",
  );
  const [institution, setInstitution] = useState(
    candidateData.education?.institution || savedProfile.education?.institution || "",
  );
  const [graduationYear, setGraduationYear] = useState(
    candidateData.education?.graduationYear || savedProfile.education?.graduationYear || "",
  );

  // Step 4: Notifications & Launch
  const [emailStageUpdates, setEmailStageUpdates] = useState(true);
  const [emailInterviewInvites, setEmailInterviewInvites] = useState(true);
  const [smsReminders, setSmsReminders] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFileName(file.name);
      toast.success(`Attached resume: ${file.name}`);
    }
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!fullName.trim() || !phone.trim()) {
        toast.error("Full Name and Mobile Phone Number are required.");
        return;
      }
    }
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB");
      return;
    }

    try {
      toast.loading("Uploading candidate photo...", { id: "wizard-avatar-upload" });
      const path = `candidates/${candidateData.id || "cand"}/avatar_${Date.now()}`;
      const url = await uploadCandidateFileToStorage(file, path);
      setAvatarUrl(url);
      toast.success("Profile photo uploaded successfully!", { id: "wizard-avatar-upload" });
    } catch (err) {
      console.error("Avatar upload failed in wizard:", err);
      toast.error("Failed to upload photo", { id: "wizard-avatar-upload" });
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    const cleanDocId = (candidateData.id || email || fullName)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    const skillsArray = skillsInput
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean);

    const completedDoc: CandidateDocument = {
      id: cleanDocId || `candidate_${Date.now()}`,
      fullName,
      email,
      phone,
      avatarUrl,
      country,
      currency: candidateData.currency || savedProfile.currency || "USD ($)",
      compliance: candidateData.compliance || savedProfile.compliance || "US-SOX Compliance",
      payroll: candidateData.payroll || savedProfile.payroll || "Standard Payroll",
      companySize: "N/A",
      industry: "Candidate Profile",
      referralSource: "Direct Application",
      uid: candidateData.uid || savedProfile.uid || cleanDocId,
      isCompleted: true, // Setup wizard complete!
      currentStageId: "application",
      experienceYears,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      resumeFileName,
      skills: skillsArray,
      bio,
      education: {
        degree,
        institution,
        graduationYear,
      },
      notificationPreferences: {
        emailStageUpdates,
        emailInterviewInvites,
        smsReminders,
      },
      createdAt: candidateData.createdAt || savedProfile.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const res = await CandidateApiService.saveCandidate(completedDoc);
    setIsSubmitting(false);

    if (res.success) {
      toast.success("Candidate profile & setup saved to MongoDB Atlas!");
      onComplete(completedDoc);
    } else {
      toast.error("Failed to save candidate setup.");
    }
  };

  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="min-h-screen bg-background font-sans text-foreground p-16px sm:p-32px flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0px bg-gradient-to-br from-ember/5 via-transparent to-transparent pointer-events-none" />

      <div className="w-full max-w-3xl bg-card border border-border rounded-2xl shadow-lifted p-24px sm:p-40px relative z-10 space-y-32px my-auto">
        {/* Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-16px border-b border-border pb-24px">
          <div className="flex items-center gap-12px">
            <span className="grid size-44px place-items-center rounded-2xl bg-ember text-ember-foreground font-bold text-base shadow-xs shrink-0">
              TF
            </span>
            <div>
              <div className="flex items-center gap-8px">
                <h1 className="font-display text-2xl font-bold text-foreground leading-tight">
                  Candidate Setup Wizard
                </h1>
                <span className="text-10px bg-ember/15 text-ember border border-ember/30 font-semibold px-8px py-2px rounded-full flex items-center gap-4px shrink-0">
                  <Sparkles className="size-12px" /> Step {currentStep} of {totalSteps}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-2px">
                Complete your candidate profile to track your application and hiring roadmap
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-xs font-bold text-ember">{progressPercent}% Completed</span>
            <div className="w-144px h-8px bg-surface rounded-full overflow-hidden border border-border mt-4px">
              <div
                className="h-full bg-ember transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Step Indicator Pills */}
        <div className="grid grid-cols-4 gap-8px text-center text-xs">
          {[
            { step: 1, label: "1. Personal Profile", icon: User },
            { step: 2, label: "2. Resume Details", icon: FileText },
            { step: 3, label: "3. Education", icon: GraduationCap },
            { step: 4, label: "4. Final Review", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const isCurrent = currentStep === item.step;
            const isDone = currentStep > item.step;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => {
                  if (isDone) setCurrentStep(item.step);
                }}
                disabled={!isDone && !isCurrent}
                className={`p-10px rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-6px cursor-pointer ${
                  isCurrent
                    ? "bg-ember text-ember-foreground border-ember shadow-xs font-semibold"
                    : isDone
                      ? "bg-ember/10 text-ember border-ember/30"
                      : "bg-surface text-muted-foreground border-border opacity-60 cursor-not-allowed"
                }`}
              >
                <Icon className="size-16px" />
                <span className="text-11px truncate hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Step 1: Personal Profile */}
        {currentStep === 1 && (
          <div className="space-y-20px animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-8px">
                <User className="size-20px text-ember" /> Personal Profile & Contact Details
              </h2>
              <span className="text-10px font-semibold text-success bg-success/15 border border-success/30 px-10px py-4px rounded-full flex items-center gap-4px">
                <CheckCircle className="size-12px" /> Pre-filled from Verified Registration
              </span>
            </div>

            {/* Candidate Profile Photo Upload */}
            <div className="p-14px bg-surface rounded-xl border border-border flex items-center justify-between gap-16px">
              <div className="flex items-center gap-12px">
                <div
                  onClick={() => avatarInputRef.current?.click()}
                  className="relative group size-48px rounded-full overflow-hidden ring-2 ring-ember/30 bg-card shrink-0 cursor-pointer flex items-center justify-center shadow-xs"
                  title="Click to upload profile photo"
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                  ) : (
                    <div className="size-full bg-gradient-to-br from-ember to-orange-600 text-white flex items-center justify-center font-bold text-sm">
                      {fullName ? fullName.charAt(0).toUpperCase() : "U"}
                    </div>
                  )}
                  <div className="absolute inset-0px bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Camera className="size-14px text-white" />
                  </div>
                </div>
                <div>
                  <p className="font-bold text-xs text-foreground">Profile Photo (Optional)</p>
                  <p className="text-10px text-muted-foreground">
                    Upload your picture for the company hiring team & dashboard header
                  </p>
                </div>
              </div>

              <input
                type="file"
                ref={avatarInputRef}
                onChange={handleAvatarFileChange}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-6px px-12px py-6px rounded-lg border border-border bg-card hover:bg-accent text-xs font-semibold text-foreground transition-colors cursor-pointer"
              >
                <Upload className="size-12px" />
                <span>{avatarUrl ? "Change Photo" : "Upload Photo"}</span>
              </button>
            </div>

            {/* Verified Contact Info Box */}
            <div className="p-16px bg-surface rounded-xl border border-border space-y-12px">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-16px">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-4px">
                    Legal Full Name <span className="text-ember">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full px-14px py-8px rounded-xl bg-card border border-input text-foreground text-xs focus:outline-none focus:border-ember"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-4px">
                    Mobile / Contact Phone <span className="text-ember">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-12px top-1/2 -translate-y-1/2 size-16px text-muted-foreground" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full pl-36px pr-14px py-8px rounded-xl bg-card border border-input text-foreground text-xs focus:outline-none focus:border-ember font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-16px pt-4px">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-4px">
                    Verified Account Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-12px top-1/2 -translate-y-1/2 size-16px text-muted-foreground" />
                    <input
                      type="email"
                      disabled
                      value={email}
                      className="w-full pl-36px pr-14px py-8px rounded-xl bg-card/60 border border-border text-ember text-xs font-mono font-semibold cursor-not-allowed opacity-90"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-4px">
                    Country
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-12px top-1/2 -translate-y-1/2 size-16px text-muted-foreground" />
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full pl-36px pr-14px py-8px rounded-xl bg-card border border-input text-foreground text-xs focus:outline-none focus:border-ember"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-4px">
                Candidate Bio & Professional Headline
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief summary of your expertise & technical background..."
                className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember"
              />
            </div>
          </div>
        )}

        {/* Step 2: Resume Details */}
        {currentStep === 2 && (
          <div className="space-y-20px animate-in fade-in duration-200">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-8px">
              <FileText className="size-20px text-ember" /> Resume & Professional Details
            </h2>

            {/* Resume Upload / File Display Card */}
            <div className="p-16px bg-surface rounded-xl border border-border space-y-12px">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-12px">
                  <div className="p-10px rounded-xl bg-ember/10 border border-ember/30 text-ember shrink-0">
                    <Paperclip className="size-20px" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Uploaded Resume Document
                    </p>
                    <p className="text-11px font-mono text-muted-foreground">{resumeFileName}</p>
                  </div>
                </div>
                <label className="px-12px py-6px rounded-lg bg-card border border-border hover:border-ember text-foreground text-xs font-semibold flex items-center gap-6px cursor-pointer transition-colors shrink-0">
                  <Upload className="size-14px text-ember" />
                  <span>Update Resume</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  Resume Highlights / Key Experience Summary
                </label>
                <textarea
                  rows={2}
                  value={resumeSummary}
                  onChange={(e) => setResumeSummary(e.target.value)}
                  placeholder="Key highlights from your resume (e.g. 5+ years building distributed React/Node systems)..."
                  className="w-full px-14px py-10px rounded-xl bg-card border border-input text-foreground text-xs focus:outline-none focus:border-ember"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-16px">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  Years of Professional Experience
                </label>
                <select
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember cursor-pointer"
                >
                  <option value="0-2 Years">0-2 Years (Junior)</option>
                  <option value="3-5 Years">3-5 Years (Mid-level)</option>
                  <option value="5-8 Years">5-8 Years (Senior)</option>
                  <option value="8+ Years">8+ Years (Staff / Lead)</option>
                  <option value="12+ Years">12+ Years (Principal / Exec)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  Technical Core Skills (Comma separated)
                </label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="TypeScript, React, Node.js, Go, AWS..."
                  className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-12px">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  LinkedIn Profile
                </label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  GitHub URL
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  Portfolio URL
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourportfolio.dev"
                  className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Education */}
        {currentStep === 3 && (
          <div className="space-y-20px animate-in fade-in duration-200">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-8px">
              <GraduationCap className="size-20px text-ember" /> Education & Academic History
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-16px">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  Highest Degree Earned
                </label>
                <input
                  type="text"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  placeholder="e.g. B.S. Computer Science"
                  className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-4px">
                  College / University Institution
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. Stanford University"
                  className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-4px">
                Graduation Year
              </label>
              <input
                type="text"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                placeholder="2018"
                className="w-full px-14px py-10px rounded-xl bg-surface border border-input text-foreground text-xs focus:outline-none focus:border-ember font-mono"
              />
            </div>
          </div>
        )}

        {/* Step 4: Summary & Final Submission */}
        {currentStep === 4 && (
          <div className="space-y-20px animate-in fade-in duration-200">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-8px">
              <ShieldCheck className="size-20px text-ember" /> Final Profile Confirmation & MongoDB
              Submit
            </h2>

            <div className="p-16px rounded-xl bg-surface border border-border space-y-12px text-xs">
              <div className="flex items-center justify-between border-b border-border pb-8px">
                <span className="text-muted-foreground">Candidate Name:</span>
                <span className="font-semibold text-foreground">{fullName}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-8px">
                <span className="text-muted-foreground">Account Email:</span>
                <span className="font-mono text-ember font-semibold">{email}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-8px">
                <span className="text-muted-foreground">Attached Resume:</span>
                <span className="font-mono text-foreground font-semibold">{resumeFileName}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-8px">
                <span className="text-muted-foreground">Experience Level:</span>
                <span className="font-semibold text-foreground">{experienceYears}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-8px">
                <span className="text-muted-foreground">Core Skills:</span>
                <span className="font-mono text-foreground font-semibold">
                  {skillsInput || "Not specified"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Database Storage:</span>
                <span className="font-mono text-ember font-bold bg-ember/15 px-8px py-2px rounded border border-ember/30">
                  mongodb/candidates/{fullName.toLowerCase().replace(/[^a-z0-9]/g, "")}
                </span>
              </div>
            </div>

            <div className="space-y-8px">
              <label className="flex items-center gap-8px text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailStageUpdates}
                  onChange={(e) => setEmailStageUpdates(e.target.checked)}
                  className="rounded text-ember focus:ring-ember cursor-pointer"
                />
                <span>Receive instant email notifications on candidate stage transitions</span>
              </label>

              <label className="flex items-center gap-8px text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailInterviewInvites}
                  onChange={(e) => setEmailInterviewInvites(e.target.checked)}
                  className="rounded text-ember focus:ring-ember cursor-pointer"
                />
                <span>Receive interview calendar invites & schedule updates</span>
              </label>

              <label className="flex items-center gap-8px text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={smsReminders}
                  onChange={(e) => setSmsReminders(e.target.checked)}
                  className="rounded text-ember focus:ring-ember cursor-pointer"
                />
                <span>Receive SMS interview & document submission reminders</span>
              </label>
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between pt-16px border-t border-border">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1 || isSubmitting}
            className="px-20px py-10px rounded-xl border border-border bg-surface text-foreground hover:bg-accent text-xs font-semibold disabled:opacity-40 cursor-pointer flex items-center gap-6px"
          >
            <ArrowLeft className="size-14px" />
            <span>Back</span>
          </button>

          {currentStep < totalSteps ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-24px py-10px rounded-xl bg-ember text-ember-foreground text-xs font-semibold shadow-xs hover:bg-ember/90 transition-colors flex items-center gap-8px cursor-pointer"
            >
              <span>Continue to Step {currentStep + 1}</span>
              <ArrowRight className="size-14px" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="px-28px py-12px rounded-xl bg-ember text-ember-foreground text-xs font-bold shadow-lifted hover:bg-ember/90 transition-colors flex items-center gap-8px cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="size-16px" />
              <span>{isSubmitting ? "Saving..." : "Complete Setup & Launch Dashboard"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

import React from "react";
import { ApplicationInfo, CandidateProfile } from "../../types/candidate";
import { FileText, Download, CheckCircle2, Calendar, ExternalLink } from "lucide-react";
import { toast } from "../../lib/sweetalert";

interface ApplicationStageViewProps {
  application: ApplicationInfo;
  candidate?: CandidateProfile;
}

export const ApplicationStageView: React.FC<ApplicationStageViewProps> = ({ application }) => {
  return (
    <div className="space-y-20px font-sans">
      {/* Stage Header Banner */}
      <div className="bg-card border border-border rounded-lg p-20px shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-16px">
        <div>
          <div className="flex items-center gap-8px">
            <span className="px-10px py-2px rounded-full bg-success/10 text-success text-xs font-semibold border border-success/20 flex items-center gap-4px">
              <CheckCircle2 className="size-14px" />
              <span>Stage 1 Completed</span>
            </span>
            <span className="text-xs text-muted-foreground">Requisition #{application.jobId}</span>
          </div>
          <h2 className="text-2xl font-display font-normal text-foreground mt-4px">
            Job Application & Screening Details
          </h2>
          <p className="text-xs text-muted-foreground">
            Submitted on {application.appliedDate} via TalentFlow ATS
          </p>
        </div>

        <button
          onClick={() => toast.info(`Downloading resume: ${application.resumeFileName}`)}
          className="px-14px py-8px rounded-md bg-surface hover:bg-accent/60 text-foreground border border-border text-xs font-medium flex items-center gap-8px transition-colors cursor-pointer"
        >
          <Download className="size-14px text-ember" />
          <span>Download Submitted Resume</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-20px">
        {/* Submitted Details */}
        <div className="lg:col-span-2 space-y-20px">
          <div className="bg-card border border-border rounded-lg p-20px shadow-card space-y-16px">
            <h3 className="text-lg font-display font-normal text-foreground flex items-center gap-8px">
              <FileText className="size-16px text-ember" />
              <span>Candidate Application Summary</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12px">
              <div className="p-12px bg-surface rounded-md border border-border">
                <div className="text-11px text-muted-foreground font-medium">Applied Position</div>
                <div className="text-xs font-semibold text-foreground mt-2px">
                  {application.jobTitle}
                </div>
              </div>

              <div className="p-12px bg-surface rounded-md border border-border">
                <div className="text-11px text-muted-foreground font-medium">
                  Years of Experience
                </div>
                <div className="text-xs font-semibold text-foreground mt-2px">
                  {application.experienceYears} Years Industry Experience
                </div>
              </div>

              {application.portfolioUrl && (
                <div className="p-12px bg-surface rounded-md border border-border">
                  <div className="text-11px text-muted-foreground font-medium">Portfolio Site</div>
                  <a
                    href={application.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-ember hover:underline mt-2px flex items-center gap-4px"
                  >
                    <span>{application.portfolioUrl}</span>
                    <ExternalLink className="size-12px" />
                  </a>
                </div>
              )}

              {application.githubUrl && (
                <div className="p-12px bg-surface rounded-md border border-border">
                  <div className="text-11px text-muted-foreground font-medium">
                    GitHub Repository
                  </div>
                  <a
                    href={application.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-ember hover:underline mt-2px flex items-center gap-4px"
                  >
                    <span>{application.githubUrl}</span>
                    <ExternalLink className="size-12px" />
                  </a>
                </div>
              )}
            </div>

            {application.coverLetter && (
              <div className="p-14px bg-surface/60 rounded-md border border-border">
                <div className="text-xs font-semibold text-foreground mb-4px">
                  Submitted Cover Note
                </div>
                <p className="text-xs text-muted-foreground italic">"{application.coverLetter}"</p>
              </div>
            )}
          </div>
        </div>

        {/* Application Status History Timeline */}
        <div className="space-y-20px">
          <div className="bg-card border border-border rounded-lg p-20px shadow-card">
            <h3 className="text-lg font-display font-normal text-foreground mb-16px flex items-center gap-8px">
              <Calendar className="size-16px text-ember" />
              <span>Status History</span>
            </h3>

            <div className="relative pl-20px space-y-20px before:absolute before:left-8px before:top-8px before:bottom-8px before:w-2px before:bg-border">
              {application.statusHistory.map((item, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-17px top-2px size-12px rounded-full bg-ember border-2 border-card" />
                  <div>
                    <div className="text-xs font-semibold text-foreground">{item.status}</div>
                    <div className="text-10px text-ember font-medium mt-2px">{item.date}</div>
                    <p className="text-xs text-muted-foreground mt-2px">{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

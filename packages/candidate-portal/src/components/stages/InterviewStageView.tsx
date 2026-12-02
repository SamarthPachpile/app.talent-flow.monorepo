import React from "react";
import { InterviewSlot } from "../../types/candidate";
import { Calendar, Video, Clock, CheckCircle2, ExternalLink } from "lucide-react";

interface InterviewStageViewProps {
  interviews: InterviewSlot[];
}

export const InterviewStageView: React.FC<InterviewStageViewProps> = ({ interviews }) => {
  return (
    <div className="space-y-20px font-sans">
      {/* Header */}
      <div className="bg-card border border-border rounded-lg p-20px shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-16px">
        <div>
          <div className="flex items-center gap-8px">
            <span className="px-10px py-2px rounded-full bg-success/10 text-success text-xs font-semibold border border-success/20 flex items-center gap-4px">
              <CheckCircle2 className="size-14px" />
              <span>All Rounds Passed</span>
            </span>
            <span className="text-xs text-muted-foreground">3 of 3 Interviews Completed</span>
          </div>
          <h2 className="text-2xl font-display font-normal text-foreground mt-4px">
            Interview & Evaluation Loop
          </h2>
          <p className="text-xs text-muted-foreground">
            Review scheduled sessions, interviewer notes, and video meeting archives
          </p>
        </div>
      </div>

      {/* Interview Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-20px">
        {interviews.map((slot) => (
          <div
            key={slot.id}
            className="bg-card border border-border hover:border-ember/50 transition-colors rounded-lg p-16px shadow-card flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-8px">
                <span className="text-xs font-semibold px-8px py-2px rounded-md bg-surface text-foreground border border-border">
                  {slot.type}
                </span>
                <span className="text-11px font-semibold text-success bg-success/10 px-8px py-2px rounded-full flex items-center gap-4px border border-success/20">
                  <CheckCircle2 className="size-12px" />
                  <span>Passed</span>
                </span>
              </div>

              <h3 className="text-base font-display font-normal text-foreground mb-8px">
                {slot.roundName}
              </h3>

              {/* Interviewer Details */}
              <div className="flex items-center gap-12px bg-surface p-10px rounded-md border border-border mb-12px">
                <img
                  src={slot.interviewerAvatar}
                  alt={slot.interviewerName}
                  className="size-36px rounded-full object-cover ring-1 ring-ember/30"
                />
                <div>
                  <div className="text-xs font-semibold text-foreground">
                    {slot.interviewerName}
                  </div>
                  <div className="text-11px text-muted-foreground">{slot.interviewerRole}</div>
                </div>
              </div>

              {/* Time & Meeting */}
              <div className="space-y-6px text-xs text-muted-foreground mb-12px">
                <div className="flex items-center gap-8px">
                  <Calendar className="size-14px text-ember" />
                  <span>{slot.date}</span>
                </div>
                <div className="flex items-center gap-8px">
                  <Clock className="size-14px text-ember" />
                  <span>
                    {slot.timeSlot} ({slot.durationMinutes} mins)
                  </span>
                </div>
              </div>

              {slot.notesForCandidate && (
                <div className="p-10px bg-surface/60 rounded-md border border-border text-11px text-muted-foreground italic mb-12px">
                  "{slot.notesForCandidate}"
                </div>
              )}
            </div>

            <a
              href={slot.meetingUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-8px rounded-md bg-surface hover:bg-accent/60 text-foreground font-medium text-xs flex items-center justify-center gap-6px border border-border transition-colors cursor-pointer"
            >
              <Video className="size-14px text-ember" />
              <span>Launch Virtual Room</span>
              <ExternalLink className="size-12px text-muted-foreground" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

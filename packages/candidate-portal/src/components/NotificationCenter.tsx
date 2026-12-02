import React from "react";
import { StageId } from "../types/candidate";
import { Bell, X, ExternalLink } from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  stageId: StageId;
}

interface NotificationCenterProps {
  notifications: NotificationItem[];
  onClose: () => void;
  onSelectStage: (stageId: StageId) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onClose,
  onSelectStage,
}) => {
  return (
    <div className="fixed inset-0px z-50 bg-background/80 backdrop-blur-xs flex justify-end font-sans">
      <div className="w-full max-w-md bg-card border-l border-border h-full p-24px shadow-lifted space-y-16px animate-in slide-in-from-right duration-150 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-border pb-12px">
            <div className="flex items-center gap-8px">
              <div className="p-6px rounded-md bg-surface text-ember border border-border">
                <Bell className="size-16px" />
              </div>
              <h3 className="text-lg font-display font-normal text-foreground">
                Notifications & Alerts
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-4px rounded-md bg-surface hover:bg-accent/60 text-muted-foreground hover:text-foreground border border-border cursor-pointer"
            >
              <X className="size-16px" />
            </button>
          </div>

          <div className="mt-16px space-y-10px overflow-y-auto max-h-[calc(100vh-160px)] pr-4px">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  onSelectStage(n.stageId);
                  onClose();
                }}
                className={`p-14px rounded-md border transition-colors cursor-pointer space-y-4px ${
                  !n.read
                    ? "bg-ember/10 border-ember/30 hover:bg-ember/15"
                    : "bg-surface border-border hover:bg-accent/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">{n.title}</span>
                  <span className="text-10px text-muted-foreground">{n.timestamp}</span>
                </div>
                <p className="text-xs text-muted-foreground">{n.message}</p>
                <div className="text-10px text-ember font-medium pt-2px flex items-center gap-4px">
                  <span>Jump to stage details</span>
                  <ExternalLink className="size-12px" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-8px rounded-md bg-surface hover:bg-accent/60 text-foreground font-medium text-xs border border-border cursor-pointer"
        >
          Close Drawer
        </button>
      </div>
    </div>
  );
};

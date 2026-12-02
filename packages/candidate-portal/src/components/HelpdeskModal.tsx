import React, { useState } from "react";
import { CandidateProfile } from "../types/candidate";
import { Send, X, Building2 } from "lucide-react";
import { CompanyDocument } from "@talent-flow/api";

interface HelpdeskModalProps {
  candidate: CandidateProfile;
  onClose: () => void;
  company?: CompanyDocument | null;
}

export const HelpdeskModal: React.FC<HelpdeskModalProps> = ({ candidate, onClose, company }) => {
  const adminName = company?.admin?.fullName || candidate.recruiter.name;
  const compName = company?.name || candidate.companyName || "Acme Corporation";
  const compColor = company?.brandColor || "#6366f1";

  const [messages, setMessages] = useState([
    {
      sender: "recruiter",
      name: adminName,
      text: `Hi ${candidate.name}! Welcome to ${compName}'s candidate onboarding hub. Feel free to message ${adminName} or HR directly if you have any questions!`,
      time: "10:00 AM",
    },
  ]);
  const [inputMsg, setInputMsg] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userMessage = {
      sender: "candidate",
      name: candidate.name,
      text: inputMsg,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages([...messages, userMessage]);
    setInputMsg("");

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: "recruiter",
          name: adminName,
          text: `Thanks for reaching out! I've received your note regarding "${inputMsg.slice(0, 30)}..." and ${compName}'s HR team will respond shortly.`,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0px z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-16px font-sans">
      <div className="bg-card border border-border rounded-lg max-w-lg w-full p-20px shadow-lifted space-y-16px animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-12px">
          <div className="flex items-center gap-12px">
            {company?.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={compName}
                className="h-32px w-auto max-w-140px object-contain shrink-0"
              />
            ) : (
              <div
                className="size-32px rounded-lg grid place-items-center text-white font-bold text-xs shadow-xs shrink-0"
                style={{ backgroundColor: compColor }}
              >
                {compName.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <div className="text-xs font-semibold text-foreground">
                {adminName} · {compName} HR
              </div>
              <div className="text-11px text-ember flex items-center gap-4px">
                <Building2 className="size-12px" />
                <span>{company?.admin?.workEmail || candidate.recruiter.role}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-4px rounded-md bg-surface hover:bg-accent/60 text-muted-foreground hover:text-foreground border border-border cursor-pointer"
          >
            <X className="size-16px" />
          </button>
        </div>

        {/* Message Thread */}
        <div className="space-y-10px max-h-320px overflow-y-auto pr-4px">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.sender === "candidate" ? "items-end" : "items-start"}`}
            >
              <div
                className={`p-12px rounded-md max-w-85pct text-xs ${
                  m.sender === "candidate"
                    ? "bg-ember text-ember-foreground"
                    : "bg-surface text-foreground border border-border"
                }`}
              >
                <p>{m.text}</p>
              </div>
              <span className="text-9px text-muted-foreground mt-2px px-4px">
                {m.name} · {m.time}
              </span>
            </div>
          ))}
        </div>

        {/* Message Input */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-8px pt-8px border-t border-border"
        >
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="Type your question for HR or Recruiter..."
            className="flex-1 px-14px py-8px rounded-md bg-surface border border-border text-foreground text-xs focus:outline-none focus:border-ember"
          />
          <button
            type="submit"
            className="px-14px py-8px rounded-md bg-ember text-ember-foreground text-xs font-semibold flex items-center gap-4px transition-colors hover:bg-ember/90 cursor-pointer shadow-xs"
          >
            <Send className="size-14px" />
          </button>
        </form>
      </div>
    </div>
  );
};

import { useState } from "react";
import { CalendarClock, Video, BellRing, CheckCircle2 } from "lucide-react";
import { toast } from "@/lib/sweetalert";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Badge } from "../ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { AppNav } from "../layout/app-nav";
import { SettingsCard } from "../settings/settings-card";
import { AuditTrail } from "../ats/audit-trail";
import { useWorkspace } from "../../lib/workspace-store";
import { AdminLoginPage } from "../admin-login-page";
import { Footer } from "../Footer";
import { getCompanyDomainUrl, getCandidateDomainUrl } from "@talent-flow/utilities";

export function InterviewsPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("talentflow_admin_auth");
  });

  const {
    candidates,
    interviews,
    audit,
    scheduleInterview,
    sendReminder,
    completeInterview,
    company,
  } = useWorkspace();

  const [candidateId, setCandidateId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [duration, setDuration] = useState("60");
  const [panel, setPanel] = useState("");

  const calendarAudit = audit.filter((a) =>
    [
      "Interview Requested",
      "Calendar Invite Sent",
      "Reminder Sent",
      "Interview Completed",
    ].includes(a.action),
  );

  function request() {
    const c = candidates.find((x) => x.id === candidateId);
    if (!c || !date) {
      toast.error("Pick a candidate and a date");
      return;
    }
    scheduleInterview({
      candidateId: c.id,
      candidateName: c.name,
      role: c.role,
      panel: panel ? panel.split(",").map((p) => p.trim()) : [c.hiringManager],
      date,
      time,
      durationMins: Number(duration),
      timezone: company.timezone,
    });
    toast.success("Google Calendar event created — Calendar Invite Sent");
    setCandidateId("");
    setDate("");
    setPanel("");
  }

  if (!isAuthenticated) {
    return <AdminLoginPage onSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <AppNav onLogout={() => setIsAuthenticated(false)} />
      <header className="border-b border-border bg-surface px-24px py-24px">
        <p className="text-xs tracking-0.18em text-muted-foreground uppercase font-semibold">
          {company.name} · Scheduling
        </p>
        <h1 className="mt-4px text-4xl leading-none font-display font-semibold">
          Interview scheduling
        </h1>
        <p className="mt-8px max-w-2xl text-sm text-muted-foreground">
          Requesting an interview creates a Google Calendar event with a Google Meet link and fires
          the Calendar Invite Sent notification automatically.
        </p>
      </header>

      <div className="grid gap-24px px-24px py-24px xl:grid-cols-split-16-10">
        <div className="space-y-24px">
          <SettingsCard
            icon={CalendarClock}
            title="Request an interview"
            description="Moves the candidate through Interview Requested → Calendar Invite Sent."
          >
            <div className="grid gap-16px sm:grid-cols-2">
              <div className="space-y-8px sm:col-span-2">
                <Label>Candidate</Label>
                <Select value={candidateId} onValueChange={setCandidateId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a candidate" />
                  </SelectTrigger>
                  <SelectContent>
                    {candidates.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} — {c.role} ({c.stage})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-8px">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="12 Aug 2026"
                />
              </div>
              <div className="space-y-8px">
                <Label htmlFor="time">Start time ({company.timezone})</Label>
                <Input id="time" value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
              <div className="space-y-8px">
                <Label htmlFor="dur">Duration (minutes)</Label>
                <Input id="dur" value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
              <div className="space-y-8px">
                <Label htmlFor="panel">Panel (comma separated)</Label>
                <Input
                  id="panel"
                  value={panel}
                  onChange={(e) => setPanel(e.target.value)}
                  placeholder="Tom Ellis, Priya Nair"
                />
              </div>
            </div>
            <div className="mt-20px flex flex-wrap items-center gap-12px">
              <Button onClick={request}>
                <Video className="size-16px" /> Create calendar invite
              </Button>
              <p className="text-xs text-muted-foreground">
                Live Google Calendar sync activates once the backend is connected — the flow,
                notifications and audit entries are already wired.
              </p>
            </div>
          </SettingsCard>

          <SettingsCard
            icon={Video}
            title="Scheduled interviews"
            description="Send reminders and record completion to unlock feedback and approvals."
          >
            <div className="space-y-12px">
              {interviews.length === 0 && (
                <p className="rounded-md border border-dashed border-border px-16px py-32px text-center text-sm text-muted-foreground">
                  Nothing scheduled for {company.name}.
                </p>
              )}
              {interviews.map((i) => (
                <article key={i.id} className="rounded-lg border border-border bg-surface p-16px">
                  <div className="flex flex-wrap items-start justify-between gap-12px">
                    <div>
                      <p className="text-sm font-medium text-foreground">{i.candidateName}</p>
                      <p className="text-xs text-muted-foreground">
                        {i.role} · {i.date} at {i.time} ({i.timezone}) · {i.durationMins} min
                      </p>
                      <p className="mt-4px text-11px text-muted-foreground">
                        Panel: {i.panel.join(", ")}
                        {i.calendarEventId ? ` · event ${i.calendarEventId}` : ""}
                      </p>
                      {i.meetLink && (
                        <a
                          href={i.meetLink}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4px inline-block text-xs text-ember underline underline-offset-2"
                        >
                          {i.meetLink}
                        </a>
                      )}
                    </div>
                    <Badge variant="outline" className="font-normal capitalize">
                      {i.status}
                    </Badge>
                  </div>
                  <div className="mt-12px flex flex-wrap gap-8px">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={i.status === "completed"}
                      onClick={() => {
                        sendReminder(i.id);
                        toast.success("Reminder Sent");
                      }}
                    >
                      <BellRing className="size-14px" /> Send reminder
                    </Button>
                    <Button
                      size="sm"
                      disabled={i.status === "completed"}
                      onClick={() => {
                        completeInterview(i.id);
                        toast.success("Interview Completed");
                      }}
                    >
                      <CheckCircle2 className="size-14px" /> Mark completed
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </SettingsCard>
        </div>

        <AuditTrail title="Scheduling audit log" entries={calendarAudit} />
      </div>

      <Footer
        linksCol1={[
          { label: "Admin Pipeline", href: "/dashboard" },
          { label: "Onboarded Companies", href: "/companies" },
          { label: "Interviews Control", href: "/interviews" },
          { label: "Offers Central", href: "/offers" },
        ]}
        linksCol2={[
          { label: "Company Portal", href: getCompanyDomainUrl() },
          { label: "Candidate Portal", href: getCandidateDomainUrl() },
          { label: "Admin Settings", href: "/settings" },
        ]}
      />
    </div>
  );
}

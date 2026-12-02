import { useMemo, useState } from "react";
import { Search, Filter, Users, Building2, Globe2 } from "lucide-react";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { AppNav } from "../layout/app-nav";
import { CandidateCard } from "../ats/candidate-card";
import { CandidateDrawer } from "../ats/candidate-drawer";
import { useWorkspace } from "../../lib/workspace-store";
import { PHASES, RECRUITERS, ROLES, STAGES, phaseOfStage } from "../../lib/ats-data";
import { COMPANIES, OPERATOR } from "../../lib/workspace-data";
import { AdminLoginPage } from "../admin-login-page";
import { Footer } from "../Footer";
import { getCompanyDomainUrl, getCandidateDomainUrl } from "@talent-flow/utilities";

export function DashboardPage() {
  const { allCandidates, advanceCandidate } = useWorkspace();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [recruiter, setRecruiter] = useState("all");
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("talentflow_admin_auth");
  });

  const filtered = useMemo(
    () =>
      allCandidates.filter((c) => {
        const q = query.trim().toLowerCase();
        const comp = COMPANIES.find((compItem) => compItem.id === c.companyId);
        const compName = comp ? comp.name.toLowerCase() : "";
        const matchQ =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.role.toLowerCase().includes(q) ||
          c.stage.toLowerCase().includes(q) ||
          compName.includes(q);
        const matchComp = selectedCompanyFilter === "all" || c.companyId === selectedCompanyFilter;
        return (
          matchQ &&
          matchComp &&
          (role === "all" || c.role === role) &&
          (recruiter === "all" || c.recruiter === recruiter)
        );
      }),
    [allCandidates, query, role, recruiter, selectedCompanyFilter],
  );

  const selected = allCandidates.find((c) => c.id === selectedId) ?? null;
  const blocked = filtered.filter((c) => c.blocked).length;

  if (!isAuthenticated) {
    return <AdminLoginPage onSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <AppNav onLogout={() => setIsAuthenticated(false)} />
      <header className="border-b border-border bg-surface">
        <div className="px-24px py-24px">
          <div className="flex flex-wrap items-end justify-between gap-16px">
            <div>
              <div className="flex items-center gap-8px">
                <p className="text-xs tracking-0.18em text-muted-foreground uppercase font-semibold">
                  {OPERATOR.name} · Global CRM Operations
                </p>
                <span className="bg-ember/15 text-ember border border-ember/30 text-10px px-8px py-2px rounded font-semibold flex items-center gap-4px">
                  <Globe2 className="size-12px" /> Route: /dashboard
                </span>
              </div>
              <h1 className="mt-4px text-4xl leading-none font-display text-foreground font-semibold">
                Global Pipeline Dashboard
              </h1>
              <p className="mt-8px max-w-xl text-sm text-muted-foreground">
                Overview of all candidates using your CRM portal across all onboarded enterprise
                companies.
              </p>
            </div>
            <div className="flex items-center gap-24px">
              <Stat label="Total Candidates" value={filtered.length} />
              <Stat label="Onboarded Companies" value={COMPANIES.length} />
              <Stat label="Needs Attention" value={blocked} accent />
              <Stat label="Micro-stages" value={STAGES.length} />
            </div>
          </div>

          <div className="mt-24px flex flex-wrap items-center gap-12px">
            <div className="relative w-full max-w-xs">
              <Search className="absolute top-1/2 left-12px size-16px -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search candidate, role, stage or company"
                className="bg-card pl-36px text-xs"
              />
            </div>

            <Select value={selectedCompanyFilter} onValueChange={setSelectedCompanyFilter}>
              <SelectTrigger className="w-224px bg-card text-xs">
                <Building2 className="size-14px text-muted-foreground" />
                <SelectValue placeholder="Company filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  All Companies ({allCandidates.length} Candidates)
                </SelectItem>
                {COMPANIES.map((comp) => {
                  const count = allCandidates.filter((cand) => cand.companyId === comp.id).length;
                  return (
                    <SelectItem key={comp.id} value={comp.id}>
                      {comp.name} ({count})
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="w-192px bg-card text-xs">
                <Filter className="size-14px text-muted-foreground" />
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={recruiter} onValueChange={setRecruiter}>
              <SelectTrigger className="w-192px bg-card text-xs">
                <Users className="size-14px text-muted-foreground" />
                <SelectValue placeholder="Recruiter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All recruiters</SelectItem>
                {RECRUITERS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      <main data-lenis-prevent className="board-scroll overflow-x-auto px-24px py-24px">
        <div className="flex min-w-max gap-16px">
          {PHASES.map((phase) => {
            const items = filtered.filter((c) => phaseOfStage(c.stage).id === phase.id);
            return (
              <section key={phase.id} className="flex w-288px shrink-0 flex-col">
                <div className="rounded-t-lg border border-b-0 border-border bg-surface px-12px py-12px">
                  <div className="flex items-center justify-between gap-8px">
                    <h2 className="text-base font-display font-semibold leading-none text-foreground">
                      {phase.label}
                    </h2>
                    <Badge variant="secondary" className="tabular-nums text-xs">
                      {items.length}
                    </Badge>
                  </div>
                  <p className="mt-4px text-11px text-muted-foreground">{phase.hint}</p>
                  <p className="mt-8px text-10px tracking-wide text-muted-foreground uppercase font-semibold">
                    {phase.stages.length} stages
                  </p>
                </div>
                <div className="stage-rail h-px bg-border" />
                <div className="flex flex-1 flex-col gap-12px rounded-b-lg border border-t-0 border-border bg-surface/40 p-12px">
                  {items.length === 0 ? (
                    <p className="rounded-md border border-dashed border-border px-12px py-24px text-center text-xs text-muted-foreground">
                      No candidates here
                    </p>
                  ) : (
                    items.map((c) => {
                      const companyObj = COMPANIES.find((item) => item.id === c.companyId);
                      return (
                        <div key={c.id} className="relative">
                          {companyObj && (
                            <div className="mb-4px flex items-center justify-between px-4px">
                              <span className="text-10px font-mono text-ember font-semibold truncate">
                                {companyObj.name}
                              </span>
                              <span className="text-9px bg-accent px-6px py-0.8px rounded text-muted-foreground">
                                {companyObj.short}
                              </span>
                            </div>
                          )}
                          <CandidateCard candidate={c} onOpen={(cand) => setSelectedId(cand.id)} />
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <CandidateDrawer
        candidate={selected}
        onOpenChange={(open) => !open && setSelectedId(null)}
        onAdvance={(id) => advanceCandidate(id)}
      />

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

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div>
      <p
        className={`font-display text-3xl font-bold leading-none ${accent && value > 0 ? "text-ember" : "text-foreground"}`}
      >
        {value}
      </p>
      <p className="mt-4px text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

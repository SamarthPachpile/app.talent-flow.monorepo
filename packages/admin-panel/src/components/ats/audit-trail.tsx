import { History } from "lucide-react";
import { Badge } from "../ui/badge";
import { ScrollArea } from "../ui/scroll-area";
import type { AuditEntry } from "../../lib/workspace-data";

export function AuditTrail({
  title = "Audit log",
  entries,
}: {
  title?: string;
  entries: AuditEntry[];
}) {
  return (
    <section className="rounded-lg border border-border bg-card">
      <header className="flex items-center gap-12px border-b border-border px-20px py-16px">
        <span className="flex size-32px items-center justify-center rounded-md bg-accent text-foreground">
          <History className="size-16px" />
        </span>
        <div>
          <h2 className="text-base font-medium text-foreground">{title}</h2>
          <p className="text-xs text-muted-foreground">
            Immutable record — one entry per lifecycle action.
          </p>
        </div>
      </header>
      <ScrollArea className="max-h-512px">
        <ol className="divide-y divide-border">
          {entries.length === 0 && (
            <li className="px-20px py-32px text-center text-sm text-muted-foreground">
              No activity recorded yet.
            </li>
          )}
          {entries.map((e) => (
            <li key={e.id} className="px-20px py-14px">
              <div className="flex items-start justify-between gap-12px">
                <p className="text-sm font-medium text-foreground">{e.action}</p>
                <Badge variant="outline" className="shrink-0 font-normal">
                  {e.channel}
                </Badge>
              </div>
              <p className="mt-2px text-xs text-muted-foreground">
                {e.candidateName} · {e.actor} · {e.at}
              </p>
              {e.detail && (
                <p className="mt-4px text-xs break-words text-muted-foreground">{e.detail}</p>
              )}
            </li>
          ))}
        </ol>
      </ScrollArea>
    </section>
  );
}

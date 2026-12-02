import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function SettingsCard({
  icon: Icon,
  title,
  description,
  action,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-card">
      <header className="flex flex-wrap items-start justify-between gap-12px border-b border-border px-20px py-16px">
        <div className="flex gap-12px">
          {Icon ? (
            <span className="mt-2px flex size-32px items-center justify-center rounded-md bg-accent text-foreground">
              <Icon className="size-16px" />
            </span>
          ) : null}
          <div>
            <h2 className="text-base font-medium text-foreground">{title}</h2>
            {description ? (
              <p className="mt-4px max-w-xl text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        {action}
      </header>
      <div className="px-20px py-20px">{children}</div>
    </section>
  );
}

export function SettingsRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-24px py-14px first:pt-0px last:pb-0px">
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description ? <p className="mt-2px text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}

type BadgeVariant =
  | "unobserved"
  | "observing"
  | "ready"
  | "learning"
  | "mastered"
  | "forgotten";

type BadgeProps = {
  variant: BadgeVariant;
  children: React.ReactNode;
};

const BADGE_STYLES: Record<BadgeVariant, string> = {
  unobserved: "border-border bg-surface text-text-tertiary",
  observing: "border-accent-border bg-accent-muted text-accent-text",
  ready: "border-border bg-surface text-text-secondary",
  learning: "border-accent-border bg-accent-muted text-accent-text",
  mastered: "border-success-border bg-success-muted text-success",
  forgotten: "border-error-border bg-error-muted text-error",
};

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 font-medium text-xs ${BADGE_STYLES[variant]}`}
    >
      {children}
    </span>
  );
}

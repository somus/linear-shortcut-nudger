type CardProps = {
  children: React.ReactNode;
  variant?: "default" | "accent" | "success" | "error";
  className?: string;
};

const CARD_STYLES = {
  default: "border-border bg-surface",
  accent: "border-accent-border bg-accent-muted",
  success: "border-success-border bg-success-muted",
  error: "border-error-border bg-error-muted",
};

export function Card({
  children,
  variant = "default",
  className = "",
}: CardProps) {
  return (
    <div
      className={`rounded-lg border p-lg ${CARD_STYLES[variant]} ${className}`}
    >
      {children}
    </div>
  );
}

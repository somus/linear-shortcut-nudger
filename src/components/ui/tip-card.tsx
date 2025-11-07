type TipCardProps = {
  icon?: string;
  title: string;
  description: string;
};

export function TipCard({ icon = "💡", title, description }: TipCardProps) {
  return (
    <div className="flex gap-md rounded-md border border-accent-border bg-accent-muted p-lg">
      <div className="shrink-0 text-xl leading-none">{icon}</div>
      <div>
        <div className="mb-xs font-semibold text-accent-text text-base">
          {title}
        </div>
        <div className="text-sm text-text-secondary leading-snug">
          {description}
        </div>
      </div>
    </div>
  );
}

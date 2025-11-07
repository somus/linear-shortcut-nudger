type InputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
};

export function Input({
  value,
  onChange,
  placeholder,
  type = "text",
  className = "",
}: InputProps) {
  return (
    <input
      className={`rounded border border-border bg-surface px-md py-sm font-sans text-base text-text-primary transition-all placeholder:text-text-tertiary focus:border-accent focus:bg-surface-elevated focus:outline-none ${className}`}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      type={type}
      value={value}
    />
  );
}

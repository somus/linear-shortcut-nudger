type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
};

export function Select({
  value,
  onChange,
  options,
  className = "",
}: SelectProps) {
  return (
    <select
      className={`w-full cursor-pointer rounded border border-border bg-surface px-md py-sm font-sans text-base text-text-primary transition-all hover:border-border-hover hover:bg-surface-hover focus:border-accent focus:outline-none ${className}`}
      onChange={(e) => onChange(e.target.value)}
      value={value}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

type ButtonProps = {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
};

export function Button({
  variant = "primary",
  onClick,
  children,
  className = "",
  type = "button",
  disabled = false,
}: ButtonProps) {
  const baseStyles =
    "cursor-pointer rounded border px-lg py-2.5 font-medium text-md transition-all";

  const variantStyles = {
    primary:
      "border-accent bg-accent-muted text-accent-text hover:bg-accent hover:text-white",
    secondary:
      "border-border bg-surface text-text-primary hover:border-border-hover hover:bg-surface-hover",
    danger: "border-2 border-red-500 bg-red-50 text-red-700 hover:bg-red-100",
    ghost: "border-none bg-transparent text-accent hover:bg-accent-muted",
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  );
}

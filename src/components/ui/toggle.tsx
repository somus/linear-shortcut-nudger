type ToggleProps = {
  checked: boolean;
  onChange: () => void;
  label?: string;
};

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <label className="toggle">
      {label && <span className="mr-md">{label}</span>}
      <input checked={checked} onChange={onChange} type="checkbox" />
      <span className="toggle-slider" />
    </label>
  );
}

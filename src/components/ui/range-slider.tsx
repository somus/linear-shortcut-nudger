type RangeSliderProps = {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  label?: string;
  formatValue?: (value: number) => string;
  showValue?: boolean;
};

export function RangeSlider({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  formatValue,
  showValue = true,
}: RangeSliderProps) {
  const displayValue = formatValue ? formatValue(value) : value.toString();

  return (
    <div>
      {label && (
        <div className="mb-xs flex items-center justify-between">
          <div className="text-sm text-text-secondary">{label}</div>
          {showValue && (
            <div className="font-semibold text-accent text-sm">
              {displayValue}
            </div>
          )}
        </div>
      )}
      <div className="flex items-center gap-md">
        <input
          className="range-slider flex-1"
          max={max}
          min={min}
          onChange={(e) => onChange(Number.parseFloat(e.target.value))}
          step={step}
          type="range"
          value={value}
        />
        {!label && showValue && (
          <div className="min-w-[50px] text-right font-semibold text-accent text-md">
            {displayValue}
          </div>
        )}
      </div>
    </div>
  );
}

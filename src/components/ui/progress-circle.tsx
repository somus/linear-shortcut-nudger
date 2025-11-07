type ProgressCircleProps = {
  progress: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
};

export function ProgressCircle({
  progress,
  size = 120,
  strokeWidth = 8,
  className = "",
}: ProgressCircleProps) {
  const radius = 40;
  const _circumference = 2 * Math.PI * radius;
  const strokeDasharray = `${progress * 2.51} 251`;

  return (
    <div
      className={`relative mx-auto ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        aria-label="progress indicator"
        className="-rotate-90 h-full w-full"
        role="img"
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          fill="none"
          r={radius}
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth={strokeWidth}
        />
        <circle
          className="transition-all duration-300"
          cx="50"
          cy="50"
          fill="none"
          r={radius}
          stroke="#5E6AD2"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
      </svg>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 font-bold text-[32px] text-accent leading-none">
        {progress}%
      </div>
    </div>
  );
}

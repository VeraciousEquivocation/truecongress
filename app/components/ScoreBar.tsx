interface ScoreBarProps {
  score: number; // 0-100
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  animated?: boolean;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-yellow-500";
  if (score >= 40) return "bg-orange-500";
  return "bg-red-500";
}

function getScoreTextColor(score: number): string {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  if (score >= 40) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
}

const sizeClasses = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

const labelSizeClasses = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
};

export function ScoreBar({
  score,
  size = "md",
  showLabel = false,
  animated = true,
}: ScoreBarProps) {
  // Clamp score between 0 and 100
  const clampedScore = Math.min(100, Math.max(0, score));

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1">
          <span className={`font-medium ${labelSizeClasses[size]} text-slate-700 dark:text-slate-200`}>
            Alignment
          </span>
          <span className={`font-bold ${labelSizeClasses[size]} ${getScoreTextColor(clampedScore)}`}>
            {clampedScore.toFixed(1)}%
          </span>
        </div>
      )}
      <div
        className={`w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden ${sizeClasses[size]}`}
      >
        <div
          className={`${sizeClasses[size]} rounded-full ${getScoreColor(clampedScore)} ${
            animated ? "motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-out" : ""
          }`}
          style={{ width: `${clampedScore}%` }}
          role="progressbar"
          aria-valuenow={clampedScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Alignment score: ${clampedScore.toFixed(1)}%`}
        />
      </div>
    </div>
  );
}

interface ScoreGaugeProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

const gaugeSizeClasses = {
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32",
};

const gaugeFontClasses = {
  sm: "text-sm",
  md: "text-lg",
  lg: "text-2xl",
};

export function ScoreGauge({ score, size = "md" }: ScoreGaugeProps) {
  const clampedScore = Math.min(100, Math.max(0, score));
  const circumference = 2 * Math.PI * 40; // r = 40
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <div
      className={`relative ${gaugeSizeClasses[size]} flex items-center justify-center`}
      role="img"
      aria-label={`Score: ${clampedScore.toFixed(1)}%`}
    >
      <svg
        className="absolute inset-0 w-full h-full -rotate-90"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          className="stroke-slate-200 dark:stroke-slate-700"
          strokeWidth="8"
        />
        {/* Score arc */}
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          className={`${getScoreColor(clampedScore).replace("bg-", "stroke-")} motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <span className={`${gaugeFontClasses[size]} font-bold ${getScoreTextColor(clampedScore)}`}>
        {clampedScore.toFixed(0)}%
      </span>
    </div>
  );
}

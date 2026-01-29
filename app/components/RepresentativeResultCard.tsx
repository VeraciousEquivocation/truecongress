import { RepAvatar } from "./RepAvatar";

interface RepresentativeResultCardProps {
  representative: {
    id: string;
    name: string;
    party: string;
    state?: string;
    bioguideId?: string;
  };
  score: number;
  matchedBills: number;
  totalBills: number;
  isExpanded?: boolean;
  onClick?: () => void;
}

// Party-based color configurations for neon glow effects
const partyColors = {
  D: {
    stroke: "stroke-blue-400",
    text: "text-blue-400",
    glow: "drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]",
    textGlow: "drop-shadow-[0_0_12px_rgba(96,165,250,0.9)]",
    ringGlow: "drop-shadow-[0_0_10px_rgba(96,165,250,0.6)]",
  },
  R: {
    stroke: "stroke-red-400",
    text: "text-red-400",
    glow: "drop-shadow-[0_0_8px_rgba(248,113,113,0.8)]",
    textGlow: "drop-shadow-[0_0_12px_rgba(248,113,113,0.9)]",
    ringGlow: "drop-shadow-[0_0_10px_rgba(248,113,113,0.6)]",
  },
  I: {
    stroke: "stroke-slate-200",
    text: "text-slate-200",
    glow: "drop-shadow-[0_0_8px_rgba(226,232,240,0.8)]",
    textGlow: "drop-shadow-[0_0_12px_rgba(226,232,240,0.9)]",
    ringGlow: "drop-shadow-[0_0_10px_rgba(226,232,240,0.6)]",
  },
};

export function RepresentativeResultCard({
  representative,
  score,
  matchedBills,
  totalBills,
  isExpanded,
  onClick,
}: RepresentativeResultCardProps) {
  const partyKey =
    representative.party === "D"
      ? "D"
      : representative.party === "R"
        ? "R"
        : "I";
  const colors = partyColors[partyKey];
  const partyLabel = partyKey;
  const stateLabel = representative.state ?? "";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative w-full text-left p-4 rounded-3xl border backdrop-blur-xl shadow-2xl overflow-hidden motion-safe:transition-all motion-safe:duration-200 ${
        isExpanded
          ? "bg-[#121926]/90 border-cyan-500/30 shadow-cyan-500/10"
          : "bg-[#121926]/80 border-white/10 hover:border-white/20 hover:bg-[#121926]/90"
      }`}
      aria-expanded={isExpanded}
      aria-label={`${representative.name}, ${score.toFixed(0)}% match`}
    >
      {/* Glass gradient overlay */}
      <div className="absolute inset-0 bg-linear-to-b from-white/5 to-transparent pointer-events-none" />

      <div className="relative flex items-center gap-4">
        {/* Avatar with Progress Ring */}
        <div className="relative shrink-0">
          {/* Progress ring SVG with neon glow */}
          <svg
            className={`absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] -rotate-90 pointer-events-none ${colors.ringGlow}`}
            viewBox="0 0 100 100"
          >
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-slate-700/40"
            />
            {/* Progress circle with party color */}
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              className={colors.stroke}
              strokeDasharray={`${score * 2.76} 276`}
            />
          </svg>
          <RepAvatar
            name={representative.name}
            party={representative.party}
            bioguideId={representative.bioguideId}
            size="xl"
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-white truncate text-sm">
              {representative.name}
            </h4>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                representative.party === "D"
                  ? "bg-blue-500/20 text-blue-400"
                  : representative.party === "R"
                    ? "bg-red-500/20 text-red-400"
                    : "bg-slate-500/20 text-slate-400"
              }`}
            >
              {partyLabel}-{stateLabel}
            </span>
          </div>

          {/* Score with neon glow */}
          <p
            className={`text-5xl font-black ${+score.toFixed(0) > 0 ? colors.text + " " + colors.textGlow : "text-slate-400"}`}
          >
            {score.toFixed(0)}% <span className="text-2xl">Match</span>
          </p>

          {/* Alignment detail */}
          <p className="text-[10px] text-slate-500 mt-0.5 uppercase tracking-wider">
            Aligned on {matchedBills} of {totalBills} bills
          </p>
        </div>

        {/* Expand indicator */}
        <svg
          className={`w-4 h-4 text-slate-600 shrink-0 motion-safe:transition-transform ${
            isExpanded ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </button>
  );
}

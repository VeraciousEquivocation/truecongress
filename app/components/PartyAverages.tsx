interface PartyAveragesProps {
  averages: Record<string, number>;
}

function getPartyDisplayName(party: string): string {
  switch (party.toUpperCase()) {
    case "D":
      return "Democrats";
    case "R":
      return "Republicans";
    case "I":
      return "Independents";
    default:
      return party;
  }
}

function getPartyBarColor(party: string): string {
  switch (party.toUpperCase()) {
    case "D":
    case "DEMOCRAT":
    case "DEMOCRATS":
      return "bg-blue-500";
    case "R":
    case "REPUBLICAN":
    case "REPUBLICANS":
      return "bg-red-500";
    case "I":
    case "INDEPENDENT":
    case "INDEPENDENTS":
      return "bg-purple-500";
    default:
      return "bg-slate-500";
  }
}

function getPartyBadgeColor(party: string): string {
  switch (party.toUpperCase()) {
    case "D":
    case "DEMOCRAT":
    case "DEMOCRATS":
      return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "R":
    case "REPUBLICAN":
    case "REPUBLICANS":
      return "bg-red-500/20 text-red-400 border-red-500/30";
    case "I":
    case "INDEPENDENT":
    case "INDEPENDENTS":
      return "bg-purple-500/20 text-purple-400 border-purple-500/30";
    default:
      return "bg-slate-500/20 text-slate-400 border-slate-500/30";
  }
}

function getPartyIcon(party: string): string {
  switch (party.toUpperCase()) {
    case "D":
    case "DEMOCRAT":
    case "DEMOCRATS":
      return "D";
    case "R":
    case "REPUBLICAN":
    case "REPUBLICANS":
      return "R";
    case "I":
    case "INDEPENDENT":
    case "INDEPENDENTS":
      return "I";
    default:
      return "?";
  }
}

export function PartyAverages({ averages }: PartyAveragesProps) {
  const parties = Object.entries(averages);

  if (parties.length === 0) {
    return null;
  }

  // Sort by score descending
  const sortedParties = parties.sort(([, a], [, b]) => b - a);

  // Find the highest score for relative bar sizing
  const maxScore = Math.max(...parties.map(([, score]) => score));

  return (
    <div className="space-y-4 p-4 bg-slate-900/50 rounded-2xl border border-white/5">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
          Party Averages
        </h3>
        <span className="text-[10px] text-slate-600">
          {parties.length} {parties.length === 1 ? "party" : "parties"}
        </span>
      </div>
      <div className="space-y-4">
        {sortedParties.map(([party, score], index) => (
          <div
            key={party}
            className="space-y-2 group"
            style={{
              animationDelay: `${index * 100}ms`,
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {/* Party icon badge */}
                <span
                  className={`flex items-center justify-center w-6 h-6 text-[10px] font-bold rounded-full border ${getPartyBadgeColor(
                    party
                  )} motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-110`}
                  aria-hidden="true"
                >
                  {getPartyIcon(party)}
                </span>
                <span className="text-xs font-medium text-slate-300">
                  {getPartyDisplayName(party)}
                </span>
              </div>
              <span className="text-sm font-bold tabular-nums text-cyan-400">
                {score.toFixed(1)}%
              </span>
            </div>
            {/* Progress bar container */}
            <div className="relative h-1.5 bg-slate-800 rounded-full overflow-hidden">
              {/* Animated fill */}
              <div
                className={`absolute inset-y-0 left-0 rounded-full ${getPartyBarColor(
                  party
                )} motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out`}
                style={{
                  width: `${Math.min(100, Math.max(0, score))}%`,
                }}
                role="progressbar"
                aria-valuenow={score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${getPartyDisplayName(party)} average score: ${score.toFixed(1)}%`}
              />
            </div>
            {/* Relative score indicator (compared to max) */}
            {maxScore > 0 && score === maxScore && sortedParties.length > 1 && (
              <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Highest alignment
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

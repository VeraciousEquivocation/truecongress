interface RepresentativeCardProps {
  representative: { id: string; name: string; party: string; state?: string };
  score: number;
  errorCount: number;
  billScores?: Record<string, { match: boolean; weight: number } | null>;
  onClose?: () => void;
}

function getPartyColor(party: string): string {
  switch (party.toUpperCase()) {
    case "D":
    case "DEMOCRAT":
      return "bg-blue-500 text-white";
    case "R":
    case "REPUBLICAN":
      return "bg-red-500 text-white";
    case "I":
    case "INDEPENDENT":
      return "bg-purple-500 text-white";
    default:
      return "bg-gray-500 text-white";
  }
}

function getPartyLabel(party: string): string {
  switch (party.toUpperCase()) {
    case "D":
      return "Democrat";
    case "R":
      return "Republican";
    case "I":
      return "Independent";
    default:
      return party;
  }
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  if (score >= 40) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
}

export function RepresentativeCard({
  representative,
  score,
  errorCount,
  billScores,
  onClose,
}: RepresentativeCardProps) {
  const billEntries = billScores ? Object.entries(billScores) : [];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {representative.name}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${getPartyColor(
                  representative.party
                )}`}
              >
                {getPartyLabel(representative.party)}
              </span>
              {representative.state && (
                <span className="inline-block px-3 py-1 text-sm font-medium bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full">
                  {representative.state}
                </span>
              )}
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500"
              aria-label="Close details"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Score Summary */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-700">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
              Alignment Score
            </p>
            <p className={`text-3xl font-bold ${getScoreColor(score)}`}>
              {score.toFixed(1)}%
            </p>
          </div>
          <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
              Missing Votes
            </p>
            <p className="text-3xl font-bold text-slate-700 dark:text-slate-200">
              {errorCount}
            </p>
          </div>
        </div>
      </div>

      {/* Bill Breakdown */}
      {billEntries.length > 0 && (
        <div className="p-4 sm:p-6">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wide mb-3">
            Bill Breakdown
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {billEntries.map(([billId, billScore]) => (
              <div
                key={billId}
                className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
              >
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate mr-2">
                  {billId}
                </span>
                {billScore === null ? (
                  <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    No vote
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Weight: {billScore.weight}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded ${
                        billScore.match
                          ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300"
                          : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                      }`}
                    >
                      {billScore.match ? (
                        <>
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
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          Match
                        </>
                      ) : (
                        <>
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
                              strokeWidth={3}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                          Mismatch
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

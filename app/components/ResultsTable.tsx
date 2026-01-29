import { RepresentativeResultCard } from "./RepresentativeResultCard";

interface ResultsTableProps {
  results: Array<{
    representative: { id: string; name: string; party: string; state?: string };
    score: number;
    errorCount: number;
    matchedBills?: number;
  }>;
  totalBills: number;
  selectedRepId?: string | null;
  onSelectRep?: (repId: string) => void;
}

export function ResultsTable({
  results,
  totalBills,
  selectedRepId,
  onSelectRep,
}: ResultsTableProps) {
  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600 mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
          No Results Yet
        </h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Select your positions on bills to see which congress members align
          with your views.
        </p>
      </div>
    );
  }

  // Sort by score descending
  const sortedResults = [...results].sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          Congress Alignment Results
          <span className="ml-2 text-slate-400 dark:text-slate-500">
            ({results.length} congress member{results.length !== 1 ? "s" : ""})
          </span>
        </h2>
      </div>

      {/* Card Grid */}
      <div className="space-y-3">
        {sortedResults.map((result) => {
          // Calculate matched bills from score and total
          // Score = (matched / total) * 100, so matched = (score * total) / 100
          const matchedBills =
            result.matchedBills ??
            Math.round((result.score * totalBills) / 100);

          return (
            <RepresentativeResultCard
              key={result.representative.id}
              representative={result.representative}
              score={result.score}
              matchedBills={matchedBills}
              totalBills={totalBills}
              isExpanded={selectedRepId === result.representative.id}
              onClick={() => onSelectRep?.(result.representative.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

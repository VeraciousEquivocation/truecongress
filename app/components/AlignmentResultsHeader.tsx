interface AlignmentResultsHeaderProps {
  totalReps: number;
  answeredBills: number;
  totalBills: number;
}

export function AlignmentResultsHeader({
  totalReps,
  answeredBills,
  totalBills,
}: AlignmentResultsHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
          Alignment Results
        </h2>
      </div>

      {/* Main headline */}
      <div>
        <h3 className="text-2xl sm:text-3xl font-bold text-white">
          Your Political Match:{" "}
          <span className="text-cyan-400">{totalReps} Reps</span>
        </h3>
        {answeredBills > 0 && (
          <p className="text-xs text-slate-500 mt-2">
            Based on {answeredBills} of {totalBills} bills answered
          </p>
        )}
      </div>
    </div>
  );
}

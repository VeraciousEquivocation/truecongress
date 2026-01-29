import { useState, useCallback, useEffect } from "react";
import { SwipeableBillCard } from "./SwipeableBillCard";

interface Bill {
  id: string;
  name: string;
  title?: string;
  category?: string;
  shouldWe?: string;
  defaultWeight: number;
}

interface SwipeableCardStackProps {
  bills: Bill[];
  currentIndex: number;
  selections: Record<string, { agreement: boolean | undefined; weight: number }>;
  onVote: (billId: string, agreement: boolean | undefined, weight: number) => void;
  onIndexChange: (index: number) => void;
}

export function SwipeableCardStack({
  bills,
  currentIndex,
  selections,
  onVote,
  onIndexChange,
}: SwipeableCardStackProps) {
  const [animatingOut, setAnimatingOut] = useState<"left" | "right" | null>(null);

  useEffect(() => {
    setAnimatingOut(null);
  }, [currentIndex]);

  const handleSwipeComplete = useCallback((direction: "left" | "right", billId: string, agreement: boolean | undefined) => {
    const bill = bills.find(b => b.id === billId);
    if (!bill) return;

    const weight = selections[billId]?.weight ?? bill.defaultWeight;

    setAnimatingOut(direction);
    onVote(billId, agreement, weight);

    setTimeout(() => {
      onIndexChange(Math.min(currentIndex + 1, bills.length));
      setAnimatingOut(null);
    }, 300);
  }, [bills, currentIndex, selections, onVote, onIndexChange]);

  const handleVote = useCallback((value: boolean | null) => {
    if (currentIndex >= bills.length) return;

    const billId = bills[currentIndex].id;
    const direction = value === false ? "left" : "right";
    const agreement = value === null ? undefined : value;

    handleSwipeComplete(direction, billId, agreement);
  }, [currentIndex, bills, handleSwipeComplete]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentIndex >= bills.length) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleVote(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleVote(true);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        handleVote(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, bills, handleVote]);

  const visibleBills = bills.slice(currentIndex, currentIndex + 3);
  const isFinished = currentIndex >= bills.length;

  // Completed state
  if (isFinished) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
          <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-cyan-500/20">
            <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Voting Complete</h2>
          <p className="text-slate-500 text-sm mb-8">You've reached the end of the session.</p>
          <button
            onClick={() => onIndexChange(0)}
            className="px-6 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2 mx-auto"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Restart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">
          Bill Voting
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-400">
            <span className="text-cyan-400 font-bold">{currentIndex + 1}</span>
            /{bills.length} Bills
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-0.75 bg-slate-900 rounded-full mb-16 overflow-hidden relative">
        <div
          className="absolute left-0 top-0 h-full bg-cyan-400 shadow-[0_0_15px_#22d3ee] rounded-full motion-safe:transition-all motion-safe:duration-300"
          style={{ width: `${((currentIndex + 1) / bills.length) * 100}%` }}
        />
      </div>

      {/* Card Stack */}
      <div className="relative flex-1 flex flex-col items-center justify-start pt-10 min-h-80">
        {[...visibleBills].reverse().map((bill) => {
          const actualIndex = visibleBills.indexOf(bill);
          const isCurrentCard = actualIndex === 0;

          return (
            <SwipeableBillCard
              key={bill.id}
              bill={bill}
              currentIndex={currentIndex}
              totalBills={bills.length}
              stackPosition={actualIndex}
              isAnimatingOut={isCurrentCard ? animatingOut : null}
              onAgreementChange={() => {}}
              onSwipeComplete={(direction) => {
                const agreement = direction === "right" ? true : direction === "left" ? false : undefined;
                handleSwipeComplete(direction, bill.id, agreement);
              }}
            />
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="mt-auto flex justify-center items-center gap-8 pb-4 pt-8">
        <button
          disabled={isFinished}
          onClick={() => handleVote(false)}
          className="flex flex-col items-center gap-3 group disabled:opacity-20"
        >
          <div className="w-16 h-16 rounded-full border border-red-500/30 bg-red-500/5 flex items-center justify-center transition-all group-hover:bg-red-500/20 group-hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] group-active:scale-90 shadow-inner">
            <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500 group-hover:text-red-500 transition-colors">
            Disagree
          </span>
        </button>

        <button
          disabled={isFinished}
          onClick={() => handleVote(null)}
          className="flex flex-col items-center gap-3 group disabled:opacity-20"
        >
          <div className="w-14 h-14 rounded-full border border-slate-700 bg-slate-800/20 flex items-center justify-center transition-all group-hover:bg-slate-700 group-active:scale-90">
            <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500 group-hover:text-slate-300 transition-colors">
            Skip
          </span>
        </button>

        <button
          disabled={isFinished}
          onClick={() => handleVote(true)}
          className="flex flex-col items-center gap-3 group disabled:opacity-20"
        >
          <div className="w-16 h-16 rounded-full border border-emerald-500/30 bg-emerald-500/5 flex items-center justify-center transition-all group-hover:bg-emerald-500/20 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] group-active:scale-90 shadow-inner">
            <svg className="w-7 h-7 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500 group-hover:text-emerald-500 transition-colors">
            Agree
          </span>
        </button>
      </div>
    </div>
  );
}

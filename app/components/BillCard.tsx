interface BillCardProps {
  bill: { id: string; name: string; title?: string; category?: string };
  agreement: boolean | undefined;
  weight: number;
  onAgreementChange: (agree: boolean | undefined) => void;
  onWeightChange: (weight: number) => void;
}

export function BillCard({
  bill,
  agreement,
  weight,
  onAgreementChange,
  onWeightChange,
}: BillCardProps) {
  // Determine border color based on selection state
  const getBorderColor = () => {
    if (agreement === true) return "border-green-300 dark:border-green-700";
    if (agreement === false) return "border-red-300 dark:border-red-700";
    return "border-slate-200 dark:border-slate-700";
  };

  // Determine background highlight based on selection state
  const getBackgroundHighlight = () => {
    if (agreement === true) return "bg-green-50/50 dark:bg-green-900/10";
    if (agreement === false) return "bg-red-50/50 dark:bg-red-900/10";
    return "bg-slate-50 dark:bg-slate-800/50";
  };

  return (
    <article
      className={`p-4 border rounded-lg space-y-3 motion-safe:transition-all motion-safe:duration-300 ${getBorderColor()} ${getBackgroundHighlight()} shadow-sm hover:shadow-md`}
    >
      {/* Bill Info */}
      <div className="space-y-1">
        <h3 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base leading-tight">
          {bill.name}
        </h3>
        {bill.title && (
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
            {bill.title}
          </p>
        )}
        {bill.category && (
          <span className="inline-block px-2 py-0.5 text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded motion-safe:transition-colors motion-safe:duration-200">
            {bill.category}
          </span>
        )}
      </div>

      {/* Agreement Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          Your Position
        </span>
        <div
          className="flex gap-1"
          role="group"
          aria-label={`Select your position on ${bill.name}`}
        >
          <button
            type="button"
            onClick={() => onAgreementChange(true)}
            aria-pressed={agreement === true}
            aria-label="Agree with this bill"
            className={`flex-1 sm:flex-none px-3 py-2.5 min-h-[44px] text-sm font-medium rounded-l-lg motion-safe:transition-all motion-safe:duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-slate-800 ${
              agreement === true
                ? "bg-green-500 text-white shadow-md motion-safe:scale-[1.02] focus:ring-green-500"
                : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-green-100 dark:hover:bg-green-900/30 focus:ring-slate-400"
            }`}
          >
            Agree
          </button>
          <button
            type="button"
            onClick={() => onAgreementChange(undefined)}
            aria-pressed={agreement === undefined}
            aria-label="Skip this bill"
            className={`flex-1 sm:flex-none px-3 py-2.5 min-h-[44px] text-sm font-medium motion-safe:transition-all motion-safe:duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-slate-800 ${
              agreement === undefined
                ? "bg-gray-500 text-white shadow-md motion-safe:scale-[1.02] focus:ring-gray-500"
                : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-900/30 focus:ring-slate-400"
            }`}
          >
            Skip
          </button>
          <button
            type="button"
            onClick={() => onAgreementChange(false)}
            aria-pressed={agreement === false}
            aria-label="Disagree with this bill"
            className={`flex-1 sm:flex-none px-3 py-2.5 min-h-[44px] text-sm font-medium rounded-r-lg motion-safe:transition-all motion-safe:duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-slate-800 ${
              agreement === false
                ? "bg-red-500 text-white shadow-md motion-safe:scale-[1.02] focus:ring-red-500"
                : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-red-100 dark:hover:bg-red-900/30 focus:ring-slate-400"
            }`}
          >
            Disagree
          </button>
        </div>
      </div>

      {/* Weight Slider */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <label
          htmlFor={`weight-${bill.id}`}
          className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap"
        >
          Importance ({weight})
        </label>
        <div className="flex items-center gap-3 flex-1">
          <input
            type="range"
            id={`weight-${bill.id}`}
            min={1}
            max={10}
            value={weight}
            onChange={(e) => onWeightChange(Number(e.target.value))}
            className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-600 dark:accent-slate-400 motion-safe:transition-all motion-safe:duration-200"
            aria-label={`Set importance weight for ${bill.name}, currently ${weight}`}
          />
          <input
            type="number"
            min={1}
            max={10}
            value={weight}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (val >= 1 && val <= 10) {
                onWeightChange(val);
              }
            }}
            className="w-14 px-2 py-1.5 min-h-[44px] text-center text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-500 motion-safe:transition-all motion-safe:duration-200"
            aria-label={`Weight value for ${bill.name}`}
          />
        </div>
      </div>

      {/* Selection indicator bar */}
      <div
        className={`h-1 -mx-4 -mb-4 mt-3 rounded-b-lg motion-safe:transition-all motion-safe:duration-300 ${
          agreement === true
            ? "bg-green-500"
            : agreement === false
            ? "bg-red-500"
            : "bg-transparent"
        }`}
        aria-hidden="true"
      />
    </article>
  );
}

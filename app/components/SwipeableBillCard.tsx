import { useSwipeGesture } from "~/lib/hooks/useSwipeGesture";

interface SwipeableBillCardProps {
  bill: { id: string; name: string; title?: string; category?: string; shouldWe?: string };
  currentIndex: number;
  totalBills: number;
  stackPosition: number; // 0 = front, 1+ = behind
  isAnimatingOut?: "left" | "right" | null;
  onAgreementChange: (agree: boolean | undefined) => void;
  onSwipeComplete?: (direction: "left" | "right") => void;
}

export function SwipeableBillCard({
  bill,
  currentIndex,
  totalBills,
  stackPosition,
  isAnimatingOut,
  onAgreementChange,
  onSwipeComplete,
}: SwipeableBillCardProps) {
  const isFront = stackPosition === 0;

  const { handlers, state, style } = useSwipeGesture({
    threshold: 100,
    onSwipeLeft: () => {
      onAgreementChange(false);
      onSwipeComplete?.("left");
    },
    onSwipeRight: () => {
      onAgreementChange(true);
      onSwipeComplete?.("right");
    },
    disabled: !isFront || !!isAnimatingOut,
  });

  // Stack positioning - cards behind peek above
  const getStackStyle = (): React.CSSProperties => {
    if (isAnimatingOut) {
      return {};
    }

    const scale = 1 - stackPosition * 0.05;
    const translateY = -stackPosition * 15; // Negative to peek above
    const zIndex = 30 - stackPosition;
    const opacity = 1 - stackPosition * 0.35;

    return {
      transform: `scale(${scale}) translateY(${translateY}px)`,
      zIndex,
      opacity,
    };
  };

  const cardStyle: React.CSSProperties = isFront && !isAnimatingOut
    ? { ...getStackStyle(), ...style }
    : getStackStyle();

  const getAnimationClass = () => {
    if (isAnimatingOut === "left") return "animate-swipe-out-left";
    if (isAnimatingOut === "right") return "animate-swipe-out-right";
    return "";
  };

  const showAgreeIndicator = state.isDragging && state.direction === "right";
  const showDisagreeIndicator = state.isDragging && state.direction === "left";

  return (
    <article
      className={`absolute inset-x-0 top-0 select-none ${getAnimationClass()}`}
      style={{ ...cardStyle, maxWidth: "340px", margin: "0 auto" }}
      {...(isFront ? handlers : {})}
    >
      <div className={`relative bg-[#121926]/80 backdrop-blur-3xl border rounded-4xl p-8 min-h-75 flex flex-col justify-center text-center shadow-2xl overflow-hidden ${
        isFront ? "border-white/20 shadow-cyan-500/5" : "border-white/5"
      }`}>
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-linear-to-b from-white/3 to-transparent pointer-events-none" />

        {/* Swipe indicators */}
        {showAgreeIndicator && (
          <div
            className="absolute inset-0 bg-emerald-500/20 pointer-events-none rounded-4xl"
            style={{ opacity: state.progress }}
          >
            <div className="absolute top-6 right-6 text-emerald-400 font-bold rotate-12 border-2 border-emerald-400 rounded-lg px-3 py-1 uppercase tracking-widest text-xs">
              Agree
            </div>
          </div>
        )}
        {showDisagreeIndicator && (
          <div
            className="absolute inset-0 bg-red-500/20 pointer-events-none rounded-4xl"
            style={{ opacity: state.progress }}
          >
            <div className="absolute top-6 left-6 text-red-400 font-bold -rotate-12 border-2 border-red-400 rounded-lg px-3 py-1 uppercase tracking-widest text-xs">
              Disagree
            </div>
          </div>
        )}

        {/* Card content */}
        <div className="relative z-10">
          <h2 className={`text-2xl font-bold leading-tight mb-4 tracking-tight ${!isFront ? "opacity-40" : "opacity-100"}`}>
            {bill.name}
          </h2>

          <p className="text-slate-400/80 text-sm font-medium leading-relaxed mb-6">
            (Resolution {currentIndex + 1} of {totalBills})
          </p>

          {isFront && bill.title && (
            <p className="text-slate-500 text-xs leading-relaxed px-4 mb-6">
              {bill.title}
            </p>
          )}

          {isFront && bill.shouldWe && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-600 mb-2">
                Should we...
              </p>
              <p className="text-slate-400 text-sm leading-relaxed px-2">
                {bill.shouldWe}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

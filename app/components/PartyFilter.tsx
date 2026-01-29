interface PartyFilterProps {
  selectedParties: string[];
  selectedState: string | null;
  states: string[];
  onPartyChange: (parties: string[]) => void;
  onStateChange: (state: string | null) => void;
}

export function PartyFilter({
  selectedParties,
  selectedState,
  states,
  onPartyChange,
  onStateChange,
}: PartyFilterProps) {
  const toggleParty = (partyId: string) => {
    if (selectedParties.includes(partyId)) {
      onPartyChange(selectedParties.filter(p => p !== partyId));
    } else {
      onPartyChange([...selectedParties, partyId]);
    }
  };

  const isPartyActive = (partyId: string) => {
    return selectedParties.length === 0 || selectedParties.includes(partyId);
  };

  return (
    <div className="flex flex-wrap gap-3">
      {/* Party toggles in pill container */}
      <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5">
        <button
          type="button"
          onClick={() => toggleParty("D")}
          className={`px-4 py-2 rounded-lg text-[10px] font-bold transition-all ${
            isPartyActive("D") && (selectedParties.length === 0 || selectedParties.includes("D"))
              ? selectedParties.includes("D")
                ? "bg-blue-600/30 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.2)]"
                : "text-slate-400 border border-transparent hover:text-slate-300"
              : "text-slate-600 border border-transparent"
          }`}
          aria-pressed={selectedParties.includes("D")}
        >
          [D]
        </button>
        <button
          type="button"
          onClick={() => toggleParty("R")}
          className={`px-4 py-2 rounded-lg text-[10px] font-bold transition-all ${
            isPartyActive("R") && (selectedParties.length === 0 || selectedParties.includes("R"))
              ? selectedParties.includes("R")
                ? "bg-red-600/30 text-red-400 border border-red-500/30 shadow-[0_0_15px_rgba(220,38,38,0.2)]"
                : "text-slate-400 border border-transparent hover:text-slate-300"
              : "text-slate-600 border border-transparent"
          }`}
          aria-pressed={selectedParties.includes("R")}
        >
          [R]
        </button>
      </div>

      {/* State dropdown */}
      <div className="relative group flex-1 min-w-30">
        <select
          value={selectedState ?? "All"}
          onChange={(e) => onStateChange(e.target.value === "All" ? null : e.target.value)}
          className="w-full h-full bg-slate-900/50 border border-white/5 rounded-xl px-4 py-2 text-[10px] font-bold text-slate-300 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500/50 cursor-pointer"
          aria-label="Filter by state"
        >
          <option value="All">[State]</option>
          {states.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
        <svg
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

import { useMemo, useState, useCallback } from "react";
import type { Route } from "./+types/home";
import { Layout } from "~/components/Layout";
import { SwipeableCardStack } from "~/components/SwipeableCardStack";
import { ResultsTable } from "~/components/ResultsTable";
import { AlignmentResultsHeader } from "~/components/AlignmentResultsHeader";
import { PartyFilter } from "~/components/PartyFilter";
import { PartyAverages } from "~/components/PartyAverages";
import { RepresentativeCard } from "~/components/RepresentativeCard";
import { SearchInput } from "~/components/SearchInput";
import { ErrorDisplay } from "~/components/ErrorBoundary";
import { getDatasetWithSource } from "~/lib/dataset.server";
import { scoreDataset } from "~/lib/scoring/engine";
import { paramsToSelections } from "~/lib/url/deserialize";
import { usePersistedSelections } from "~/hooks/usePersistedSelections";
import type { UserSelections } from "~/types/dataset";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Congress Alignment Tracker" },
    {
      name: "description",
      content:
        "Find which representatives align with your beliefs on key bills",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);

  // Get the dataset (real or mock)
  const { dataset, source, error } = await getDatasetWithSource();
  console.log(
    `[Loader] Dataset source: ${source}${error ? `, error: ${error}` : ""}`,
  );

  const bills = dataset.bills;

  // Parse initial selections from URL params (for sharing/bookmarking)
  const initialSelections = paramsToSelections(url.searchParams, bills);

  return {
    dataset,
    bills,
    initialSelections,
    dataSource: source,
    dataError: error,
  };
}

// Empty state component when no selections made
function EmptyState() {
  return (
    <div className="text-center py-16 px-4">
      <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center rounded-full bg-slate-800/50 border border-white/5">
        <svg
          className="w-10 h-10 text-slate-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
          />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-white mb-2">Get Started</h2>
      <p className="text-slate-500 max-w-md mx-auto mb-8 text-sm">
        Swipe or tap on the bills to see which congress members align with your
        views.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-[10px] uppercase tracking-widest font-bold text-slate-500">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          <span>Agree</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full bg-slate-600"
            aria-hidden="true"
          />
          <span>Skip</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full bg-red-500"
            aria-hidden="true"
          />
          <span>Disagree</span>
        </div>
      </div>
    </div>
  );
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { dataset, bills, initialSelections, dataSource, dataError } =
    loaderData;

  // Log data source for debugging
  console.log(`[Home] Data source: ${dataSource}, Bills: ${bills.length}`);
  if (dataError) console.warn(`[Home] Data error: ${dataError}`);

  // Persisted selections - saved to localStorage, restored on return visits
  // URL params take priority (for shared links)
  const [selections, setSelections] = usePersistedSelections(initialSelections);

  // State for search filter
  const [searchQuery, setSearchQuery] = useState("");

  // State for party and state filters
  const [partyFilter, setPartyFilter] = useState<string[]>([]);
  const [stateFilter, setStateFilter] = useState<string | null>(null);

  // State for selected representative detail view
  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);

  // State for current card index in swipe stack
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  // Compute results CLIENT-SIDE when selections change
  const scoringResults = useMemo(() => {
    return scoreDataset(dataset, selections);
  }, [dataset, selections]);

  const results = scoringResults.scoredReps;
  const partyAverages = scoringResults.partyAverages;

  // Get unique states from results
  const uniqueStates = useMemo(() => {
    const states = new Set<string>();
    for (const result of results) {
      if (result.representative.state) {
        states.add(result.representative.state);
      }
    }
    return Array.from(states).sort();
  }, [results]);

  // Convert selections to the format expected by SwipeableCardStack
  const billSelections = useMemo(() => {
    const result: Record<
      string,
      { agreement: boolean | undefined; weight: number }
    > = {};
    for (const bill of bills) {
      result[bill.id] = {
        agreement: selections.agreements[bill.id],
        weight: selections.weights[bill.id] ?? bill.defaultWeight,
      };
    }
    return result;
  }, [bills, selections]);

  // Handle selection change - updates LOCAL state (no page refresh!)
  const handleSelectionChange = useCallback(
    (billId: string, agreement: boolean | undefined, weight: number) => {
      setSelections((prev) => ({
        agreements: { ...prev.agreements, [billId]: agreement },
        weights: { ...prev.weights, [billId]: weight },
      }));
    },
    [],
  );

  // Filter results by search query, party, and state
  const filteredResults = useMemo(() => {
    let filtered = results;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (result) =>
          result.representative.name.toLowerCase().includes(query) ||
          result.representative.state?.toLowerCase().includes(query) ||
          result.representative.party.toLowerCase().includes(query),
      );
    }

    // Filter by party
    if (partyFilter.length > 0) {
      filtered = filtered.filter((result) =>
        partyFilter.includes(result.representative.party.toUpperCase()),
      );
    }

    // Filter by state
    if (stateFilter) {
      filtered = filtered.filter(
        (result) => result.representative.state === stateFilter,
      );
    }

    return filtered;
  }, [results, searchQuery, partyFilter, stateFilter]);

  // Get selected representative data
  const selectedRep = useMemo(() => {
    if (!selectedRepId) return null;

    const result = results.find((r) => r.representative.id === selectedRepId);
    if (!result) return null;

    return result;
  }, [selectedRepId, results]);

  // Check if any bills are selected
  const hasSelections = Object.values(selections.agreements).some(
    (v) => v !== undefined,
  );

  // Count how many bills have been answered
  const answeredCount = Object.values(selections.agreements).filter(
    (v) => v !== undefined,
  ).length;

  return (
    <Layout
      sidebar={
        <SwipeableCardStack
          bills={bills}
          currentIndex={currentCardIndex}
          selections={billSelections}
          onVote={handleSelectionChange}
          onIndexChange={setCurrentCardIndex}
        />
      }
    >
      <div className="space-y-6">
        {/* Results Header */}
        {hasSelections && (
          <AlignmentResultsHeader
            totalReps={results.length}
            answeredBills={answeredCount}
            totalBills={bills.length}
          />
        )}

        {/* Party Averages */}
        {hasSelections && Object.keys(partyAverages).length > 0 && (
          <PartyAverages averages={partyAverages} />
        )}

        {/* Filters and Search */}
        {hasSelections ? (
          <div className="space-y-4">
            {/* Party and State filters */}
            <PartyFilter
              selectedParties={partyFilter}
              selectedState={stateFilter}
              states={uniqueStates}
              onPartyChange={setPartyFilter}
              onStateChange={setStateFilter}
            />

            {/* Search */}
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by name"
            />

            {filteredResults.length === 0 &&
            (searchQuery || partyFilter.length > 0 || stateFilter) ? (
              <ErrorDisplay
                error="No representatives found matching your filters"
                title="No Results"
                onRetry={() => {
                  setSearchQuery("");
                  setPartyFilter([]);
                  setStateFilter(null);
                }}
              />
            ) : (
              <ResultsTable
                results={filteredResults}
                totalBills={answeredCount}
                selectedRepId={selectedRepId}
                onSelectRep={setSelectedRepId}
              />
            )}
          </div>
        ) : (
          <EmptyState />
        )}

        {/* Selected Representative Detail */}
        {selectedRep && (
          <div
            className="mt-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300"
            role="region"
            aria-label={`Details for ${selectedRep.representative.name}`}
          >
            <RepresentativeCard
              representative={selectedRep.representative}
              score={selectedRep.score}
              errorCount={selectedRep.errorCount}
              billScores={selectedRep.billScores}
              onClose={() => setSelectedRepId(null)}
            />
          </div>
        )}
      </div>
    </Layout>
  );
}

// Error boundary for this route
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const errorMessage =
    error instanceof Error ? error.message : "An unexpected error occurred";

  return (
    <Layout>
      <ErrorDisplay
        error={errorMessage}
        title="Something went wrong"
        onRetry={() => window.location.reload()}
      />
    </Layout>
  );
}

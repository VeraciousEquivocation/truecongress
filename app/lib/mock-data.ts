/**
 * Mock data for frontend development
 *
 * This provides realistic sample data that mirrors the structure
 * we expect from the actual XLSX parsing. Use this for:
 * - Frontend development without backend
 * - Testing UI components
 * - Demonstrating the application
 */

import type {
  Bill,
  Dataset,
  Representative,
  ScoredRepresentative,
  ScoringResult,
  UserSelections,
  VoteValue,
} from "~/types/dataset";

// =============================================================================
// Mock Bills
// =============================================================================

const MOCK_BILLS: Bill[] = [
  {
    id: "HR-1",
    name: "H.R. 1",
    title: "For the People Act",
    category: "Elections",
    description: "Voting rights, campaign finance reform, and ethics",
    defaultWeight: 1,
  },
  {
    id: "S-42",
    name: "S. 42",
    title: "Bipartisan Background Checks Act",
    category: "Public Safety",
    description: "Requires background checks for all firearm sales",
    defaultWeight: 1,
  },
  {
    id: "HR-3684",
    name: "H.R. 3684",
    title: "Infrastructure Investment and Jobs Act",
    category: "Infrastructure",
    description: "Federal infrastructure investment package",
    defaultWeight: 1,
  },
  {
    id: "S-1260",
    name: "S. 1260",
    title: "U.S. Innovation and Competition Act",
    category: "Technology",
    description: "Semiconductor manufacturing and technology investment",
    defaultWeight: 1,
  },
  {
    id: "HR-1319",
    name: "H.R. 1319",
    title: "American Rescue Plan Act",
    category: "Economy",
    description: "COVID-19 relief and economic stimulus",
    defaultWeight: 1,
  },
  {
    id: "S-2747",
    name: "S. 2747",
    title: "National Defense Authorization Act",
    category: "Defense",
    description: "Annual defense spending authorization",
    defaultWeight: 1,
  },
  {
    id: "HR-5376",
    name: "H.R. 5376",
    title: "Inflation Reduction Act",
    category: "Climate",
    description: "Climate, healthcare, and tax provisions",
    defaultWeight: 1,
  },
  {
    id: "S-3373",
    name: "S. 3373",
    title: "CHIPS and Science Act",
    category: "Technology",
    description: "Domestic semiconductor manufacturing incentives",
    defaultWeight: 1,
  },
];

// =============================================================================
// Mock Representatives (congress members)
// =============================================================================

const MOCK_REPRESENTATIVES: Representative[] = [
  // Democrats
  { id: "sen-schumer", name: "Chuck Schumer", party: "D", state: "NY" },
  { id: "sen-durbin", name: "Dick Durbin", party: "D", state: "IL" },
  { id: "sen-murray", name: "Patty Murray", party: "D", state: "WA" },
  { id: "sen-warren", name: "Elizabeth Warren", party: "D", state: "MA" },
  { id: "sen-sanders", name: "Bernie Sanders", party: "I", state: "VT" },
  { id: "sen-klobuchar", name: "Amy Klobuchar", party: "D", state: "MN" },
  { id: "sen-booker", name: "Cory Booker", party: "D", state: "NJ" },
  { id: "sen-warner", name: "Mark Warner", party: "D", state: "VA" },

  // Republicans
  { id: "sen-mcconnell", name: "Mitch McConnell", party: "R", state: "KY" },
  { id: "sen-thune", name: "John Thune", party: "R", state: "SD" },
  { id: "sen-cornyn", name: "John Cornyn", party: "R", state: "TX" },
  { id: "sen-collins", name: "Susan Collins", party: "R", state: "ME" },
  { id: "sen-murkowski", name: "Lisa Murkowski", party: "R", state: "AK" },
  { id: "sen-romney", name: "Mitt Romney", party: "R", state: "UT" },
  { id: "sen-cruz", name: "Ted Cruz", party: "R", state: "TX" },
  { id: "sen-graham", name: "Lindsey Graham", party: "R", state: "SC" },

  // More variety
  { id: "sen-manchin", name: "Joe Manchin", party: "D", state: "WV" },
  { id: "sen-sinema", name: "Kyrsten Sinema", party: "I", state: "AZ" },
  { id: "sen-king", name: "Angus King", party: "I", state: "ME" },
  { id: "sen-cassidy", name: "Bill Cassidy", party: "R", state: "LA" },
];

// =============================================================================
// Mock Votes
// =============================================================================

/**
 * Generates deterministic voting patterns for consistent testing
 */
function generateDeterministicVotes(): Record<
  string,
  Record<string, VoteValue>
> {
  const votes: Record<string, Record<string, VoteValue>> = {};

  // Predefined voting matrix for consistency
  const voteMatrix: Record<string, Record<string, VoteValue>> = {
    "sen-schumer": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 1,
      "HR-5376": 1,
      "S-3373": 1,
    },
    "sen-durbin": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 1,
      "HR-5376": 1,
      "S-3373": 1,
    },
    "sen-murray": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 0,
      "HR-5376": 1,
      "S-3373": 1,
    },
    "sen-warren": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 0,
      "HR-5376": 1,
      "S-3373": 1,
    },
    "sen-sanders": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 0,
      "HR-5376": 1,
      "S-3373": 1,
    },
    "sen-klobuchar": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 1,
      "HR-5376": 1,
      "S-3373": 1,
    },
    "sen-booker": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 0,
      "HR-5376": 1,
      "S-3373": 1,
    },
    "sen-warner": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 1,
      "HR-5376": 1,
      "S-3373": 1,
    },

    "sen-mcconnell": {
      "HR-1": 0,
      "S-42": 0,
      "HR-3684": 0,
      "S-1260": 1,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
    "sen-thune": {
      "HR-1": 0,
      "S-42": 0,
      "HR-3684": 0,
      "S-1260": 1,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
    "sen-cornyn": {
      "HR-1": 0,
      "S-42": 0,
      "HR-3684": 0,
      "S-1260": 1,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
    "sen-collins": {
      "HR-1": 0,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
    "sen-murkowski": {
      "HR-1": 0,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
    "sen-romney": {
      "HR-1": 0,
      "S-42": 0,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
    "sen-cruz": {
      "HR-1": 0,
      "S-42": 0,
      "HR-3684": 0,
      "S-1260": 0,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 0,
    },
    "sen-graham": {
      "HR-1": 0,
      "S-42": 0,
      "HR-3684": 0,
      "S-1260": 1,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },

    "sen-manchin": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
    "sen-sinema": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
    "sen-king": {
      "HR-1": 1,
      "S-42": 1,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 1,
      "S-2747": 1,
      "HR-5376": 1,
      "S-3373": 1,
    },
    "sen-cassidy": {
      "HR-1": 0,
      "S-42": 0,
      "HR-3684": 1,
      "S-1260": 1,
      "HR-1319": 0,
      "S-2747": 1,
      "HR-5376": 0,
      "S-3373": 1,
    },
  };

  // Add some null votes for realism
  for (const repId of Object.keys(voteMatrix)) {
    votes[repId] = { ...voteMatrix[repId] };
  }

  // Add a few missing votes
  votes["sen-murray"]["S-2747"] = null;
  votes["sen-cruz"]["S-3373"] = null;
  votes["sen-graham"]["HR-3684"] = null;

  return votes;
}

// =============================================================================
// Exported Mock Data
// =============================================================================

/**
 * Complete mock dataset for development
 */
export const MOCK_DATASET: Dataset = {
  bills: MOCK_BILLS,
  representatives: MOCK_REPRESENTATIVES,
  votes: generateDeterministicVotes(),
};

/**
 * Sample user selections for testing
 */
export const MOCK_SELECTIONS: UserSelections = {
  agreements: {
    "HR-1": true, // User agrees with Aye on voting rights
    "S-42": true, // User agrees with Aye on background checks
    "HR-3684": true, // User agrees with infrastructure
    "S-1260": true, // User agrees with tech investment
    "HR-1319": undefined, // User skipped this one
    "S-2747": false, // User disagrees (prefers Nay on defense)
    "HR-5376": true, // User agrees with climate bill
    "S-3373": true, // User agrees with CHIPS act
  },
  weights: {
    "HR-1": 2, // User marked this as important
    "S-42": 1,
    "HR-3684": 1,
    "S-1260": 1,
    "HR-1319": 1,
    "S-2747": 1,
    "HR-5376": 3, // User marked this as very important
    "S-3373": 1,
  },
};

/**
 * Generates mock scoring results
 */
function generateMockResults(): ScoringResult {
  const votes = MOCK_DATASET.votes;
  const { agreements, weights } = MOCK_SELECTIONS;

  const scoredReps: ScoredRepresentative[] = MOCK_DATASET.representatives.map(
    (rep) => {
      let points = 0;
      let maxPoints = 0;
      let errorCount = 0;
      const billScores: Record<
        string,
        { match: boolean; weight: number } | null
      > = {};

      for (const bill of MOCK_DATASET.bills) {
        const userAgreement = agreements[bill.id];

        // Skip if user didn't select this bill
        if (userAgreement === undefined) {
          billScores[bill.id] = null;
          continue;
        }

        const weight = weights[bill.id] ?? bill.defaultWeight;
        const repVote = votes[rep.id]?.[bill.id];

        // Handle missing votes
        if (repVote === null || repVote === undefined) {
          errorCount++;
          billScores[bill.id] = null;
          continue;
        }

        // Calculate match
        // If user agrees with Aye (true), rep voting 1 is a match
        // If user disagrees (false), rep voting 0 is a match
        const match = userAgreement ? repVote === 1 : repVote === 0;

        billScores[bill.id] = { match, weight };
        maxPoints += weight;

        if (match) {
          points += weight;
        }
      }

      const score = maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 0;

      return {
        representative: rep,
        score,
        points,
        maxPoints,
        errorCount,
        billScores,
      };
    },
  );

  // Sort by score descending
  scoredReps.sort((a, b) => b.score - a.score);

  // Calculate party averages
  const partyScores: Record<string, number[]> = {};
  for (const scored of scoredReps) {
    const party = scored.representative.party;
    if (!partyScores[party]) {
      partyScores[party] = [];
    }
    partyScores[party].push(scored.score);
  }

  const partyAverages: Record<string, number> = {};
  for (const [party, scores] of Object.entries(partyScores)) {
    partyAverages[party] = Math.round(
      scores.reduce((a, b) => a + b, 0) / scores.length,
    );
  }

  // Calculate metadata
  const selectedBills = Object.entries(agreements).filter(
    ([, v]) => v !== undefined,
  ).length;
  const totalWeight = Object.entries(weights)
    .filter(([billId]) => agreements[billId] !== undefined)
    .reduce((sum, [, w]) => sum + w, 0);

  return {
    scoredReps,
    partyAverages,
    metadata: {
      totalBills: MOCK_DATASET.bills.length,
      selectedBills,
      totalWeight,
    },
  };
}

/**
 * Pre-computed mock scoring results
 */
export const MOCK_RESULTS: ScoringResult = generateMockResults();

// =============================================================================
// Helper Functions for Testing
// =============================================================================

/**
 * Creates a fresh copy of the mock dataset
 * Useful for tests that need to modify the data
 */
export function createMockDataset(): Dataset {
  return {
    bills: [...MOCK_BILLS],
    representatives: [...MOCK_REPRESENTATIVES],
    votes: generateDeterministicVotes(),
  };
}

/**
 * Creates empty user selections for all bills
 */
export function createEmptySelections(bills: Bill[]): UserSelections {
  const agreements: Record<string, boolean | undefined> = {};
  const weights: Record<string, number> = {};

  for (const bill of bills) {
    agreements[bill.id] = undefined;
    weights[bill.id] = bill.defaultWeight;
  }

  return { agreements, weights };
}

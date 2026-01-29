/**
 * Scoring Engine for Congress Alignment Tracker
 *
 * Calculates alignment scores between user selections and representative voting records.
 * The algorithm is deterministic to ensure consistent results for URL state sharing.
 */

import type {
  Dataset,
  UserSelections,
  ScoringResult,
  ScoredRepresentative,
  Representative,
  VoteValue,
} from "~/types/dataset";

/**
 * Scores a single representative against user selections
 */
function scoreRepresentative(
  representative: Representative,
  votes: Record<string, VoteValue> | undefined,
  selections: UserSelections,
  billIds: string[],
): ScoredRepresentative {
  let points = 0;
  let maxPoints = 0;
  let errorCount = 0;
  const billScores: Record<string, { match: boolean; weight: number } | null> =
    {};

  for (const billId of billIds) {
    const userAgreement = selections.agreements[billId];

    // Skip bills the user hasn't selected
    if (userAgreement === undefined) {
      continue;
    }

    const weight = selections.weights[billId] ?? 1;
    const repVote = votes?.[billId];

    // Handle missing votes (null = not voted, abstained, or present)
    // Missing votes count AGAINST the score (in denominator, not numerator)
    if (repVote === null || repVote === undefined) {
      errorCount++;
      billScores[billId] = null;
      maxPoints += weight; // Count in total, but no points awarded
      continue;
    }

    // Calculate match:
    // - User agrees (true) = wants rep to have voted Aye (1)
    // - User disagrees (false) = wants rep to have voted Nay (0)
    const match = userAgreement ? repVote === 1 : repVote === 0;

    billScores[billId] = { match, weight };
    maxPoints += weight;

    if (match) {
      points += weight;
    }
  }

  // Calculate score as percentage, rounded to 2 decimal places
  const score =
    maxPoints > 0 ? Math.round((points / maxPoints) * 10000) / 100 : 0;

  return {
    representative,
    score,
    points,
    maxPoints,
    errorCount,
    billScores,
  };
}

/**
 * Comparator for deterministic sorting: score descending, then name ascending
 */
function compareScoredReps(
  a: ScoredRepresentative,
  b: ScoredRepresentative,
): number {
  // Primary: score descending
  if (a.score !== b.score) {
    return b.score - a.score;
  }
  // Secondary: name ascending (for determinism)
  return a.representative.name.localeCompare(b.representative.name);
}

/**
 * Calculates party averages from scored representatives
 */
function calculatePartyAverages(
  scoredReps: ScoredRepresentative[],
): Record<string, number> {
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
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    // Round to 2 decimal places
    partyAverages[party] = Math.round(average * 100) / 100;
  }

  return partyAverages;
}

/**
 * Counts selected bills (where agreement is defined)
 */
function countSelectedBills(selections: UserSelections): number {
  return Object.values(selections.agreements).filter((v) => v !== undefined)
    .length;
}

/**
 * Calculates total weight of selected bills
 */
function calculateTotalWeight(selections: UserSelections): number {
  let total = 0;
  for (const [billId, agreement] of Object.entries(selections.agreements)) {
    if (agreement !== undefined) {
      total += selections.weights[billId] ?? 1;
    }
  }
  return total;
}

/**
 * Calculates alignment scores for all representatives based on user selections
 *
 * Scoring algorithm:
 * - For each selected bill (where agreement !== undefined)
 * - If rep voted (not null): check if vote matches user preference
 *   - User agrees (true) = wants rep to have voted Aye (1)
 *   - User disagrees (false) = wants rep to have voted Nay (0)
 * - If rep didn't vote (null): counts as a mismatch (no points, but adds to total)
 * - score = (matched weight / total weight) * 100
 *
 * @param dataset - The complete dataset with bills, representatives, and votes
 * @param selections - User's bill selections and weights
 * @returns Scoring results sorted by score descending, then name ascending
 */
export function scoreDataset(
  dataset: Dataset,
  selections: UserSelections,
): ScoringResult {
  const billIds = dataset.bills.map((b) => b.id);

  // Score each representative
  const scoredReps = dataset.representatives.map((rep) =>
    scoreRepresentative(rep, dataset.votes[rep.id], selections, billIds),
  );

  // Sort deterministically: score desc, name asc
  scoredReps.sort(compareScoredReps);

  // Calculate party averages
  const partyAverages = calculatePartyAverages(scoredReps);

  // Build metadata
  const metadata = {
    totalBills: dataset.bills.length,
    selectedBills: countSelectedBills(selections),
    totalWeight: calculateTotalWeight(selections),
  };

  return {
    scoredReps,
    partyAverages,
    metadata,
  };
}

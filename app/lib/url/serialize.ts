import type { UserSelections } from "~/types/dataset";

/**
 * Serialize user selections to URL search params
 * Format: ?billId=agree:weight&billId2=disagree:weight2
 * - agree = 'y' for true, 'n' for false, undefined bills are omitted
 * - weight is only included if not default (1)
 *
 * Examples:
 * - HR-1=y (agree, default weight)
 * - HR-1=y:3 (agree, weight 3)
 * - S-42=n (disagree, default weight)
 */
export function selectionsToParams(selections: UserSelections): URLSearchParams {
  const params = new URLSearchParams();

  for (const [billId, agreement] of Object.entries(selections.agreements)) {
    // Skip undefined (skipped) bills
    if (agreement === undefined) {
      continue;
    }

    const agree = agreement ? "y" : "n";
    const weight = selections.weights[billId] ?? 1;

    // Include weight only if not default (1)
    const value = weight === 1 ? agree : `${agree}:${weight}`;
    params.set(billId, value);
  }

  return params;
}

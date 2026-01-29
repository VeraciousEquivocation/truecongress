import type { Bill, UserSelections } from "~/types/dataset";

/**
 * Parse URL search params into user selections
 * Validates against known bill IDs
 * Clamps weights to valid range (1-10)
 * Returns default selections for invalid params
 */
export function paramsToSelections(
  params: URLSearchParams,
  bills: Bill[]
): UserSelections {
  const validBillIds = new Set(bills.map((b) => b.id));

  // Initialize with defaults
  const agreements: Record<string, boolean | undefined> = {};
  const weights: Record<string, number> = {};

  for (const bill of bills) {
    agreements[bill.id] = undefined;
    weights[bill.id] = bill.defaultWeight;
  }

  // Parse URL params
  for (const [billId, value] of params.entries()) {
    // Skip unknown bill IDs
    if (!validBillIds.has(billId)) {
      continue;
    }

    // Parse value format: "y" or "n" or "y:3" or "n:5"
    const parsed = parseParamValue(value);
    if (parsed === null) {
      continue;
    }

    agreements[billId] = parsed.agreement;
    weights[billId] = parsed.weight;
  }

  return { agreements, weights };
}

/**
 * Parse a single param value (e.g., "y", "n", "y:3")
 * Returns null for invalid values
 */
function parseParamValue(
  value: string
): { agreement: boolean; weight: number } | null {
  if (!value) {
    return null;
  }

  // Check if value has weight component
  const parts = value.split(":");
  if (parts.length > 2) {
    return null; // Too many colons
  }

  const agreePart = parts[0].toLowerCase();
  if (agreePart !== "y" && agreePart !== "n") {
    return null;
  }

  const agreement = agreePart === "y";
  let weight = 1;

  if (parts.length === 2) {
    const parsedWeight = parseInt(parts[1], 10);
    if (isNaN(parsedWeight)) {
      return null;
    }
    // Clamp weight to valid range (1-10)
    weight = Math.max(1, Math.min(10, parsedWeight));
  }

  return { agreement, weight };
}

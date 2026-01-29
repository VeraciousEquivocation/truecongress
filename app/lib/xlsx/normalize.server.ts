/**
 * Server-only module for normalizing raw XLSX data into typed Dataset
 *
 * This module handles:
 * - Converting raw string data to typed values
 * - Generating stable IDs for bills and representatives
 * - Normalizing vote values to 1/0/null
 * - Validating and cleaning data
 */

import type {
  Bill,
  Dataset,
  RawBillData,
  RawRepresentativeData,
  RawVoteRecord,
  RawWorkbookData,
  Representative,
  VoteValue,
} from "~/types/dataset";

// =============================================================================
// Error Types
// =============================================================================

export class NormalizeError extends Error {
  constructor(
    message: string,
    public readonly field?: string
  ) {
    super(message);
    this.name = "NormalizeError";
  }
}

// =============================================================================
// ID Generation
// =============================================================================

/**
 * Generates a stable ID from a bill name
 * Handles various input formats consistently:
 * - "H.R. 1", "H. R. 1", "HR 1", "HR1" -> "HR-1"
 * - "H.Res. 488", "H Res 488", "HRes488" -> "HRES-488"
 * - "S. 42", "S 42", "S42" -> "S-42"
 * - "S.Res. 123", "S Res 123", "SRes123" -> "SRES-123"
 */
export function generateBillId(name: string): string {
  // Normalize the bill name to a consistent ID format
  let normalized = name.trim().toUpperCase();

  // Remove all periods
  normalized = normalized.replace(/\./g, "");

  // Normalize common bill type prefixes
  // H.R., H R, HR -> HR
  // H.Res., H Res, HRes -> HRES
  // S., S -> S
  // S.Res., S Res, SRes -> SRES
  normalized = normalized
    .replace(/^H\s*R\s+/i, "HR-") // "H R 1" or "H  R  1" -> "HR-1"
    .replace(/^H\s*RES\s*/i, "HRES-") // "H Res 488" -> "HRES-488"
    .replace(/^S\s*RES\s*/i, "SRES-") // "S Res 123" -> "SRES-123"
    .replace(/^S\s+/i, "S-") // "S 42" -> "S-42"
    .replace(/^HR(?=\d)/i, "HR-") // "HR1" -> "HR-1"
    .replace(/^HRES(?=\d)/i, "HRES-") // "HRES488" -> "HRES-488"
    .replace(/^SRES(?=\d)/i, "SRES-") // "SRES123" -> "SRES-123"
    .replace(/^S(?=\d)/i, "S-"); // "S42" -> "S-42"

  // Remove any remaining whitespace
  normalized = normalized.replace(/\s+/g, "");

  // Collapse multiple hyphens
  normalized = normalized.replace(/-+/g, "-");

  // Remove leading/trailing hyphens
  normalized = normalized.replace(/^-|-$/g, "");

  return normalized;
}

/**
 * Generates a stable ID from a representative name
 * Example: "Chuck Schumer" -> "sen-chuck-schumer"
 */
function generateRepId(name: string): string {
  const normalized = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Collapse multiple hyphens
    .replace(/^-|-$/g, ""); // Trim leading/trailing hyphens

  return `sen-${normalized}`;
}

// =============================================================================
// Normalization Functions
// =============================================================================

/**
 * Normalizes party affiliation to standard codes
 */
function normalizeParty(party: string | undefined): "D" | "R" | "I" | string {
  if (!party) return "I";

  const normalized = party.trim().toUpperCase();

  // Handle full names
  if (normalized.includes("DEMOCRAT")) return "D";
  if (normalized.includes("REPUBLICAN")) return "R";
  if (normalized.includes("INDEPENDENT")) return "I";

  // Handle abbreviations
  if (normalized === "D" || normalized === "DEM") return "D";
  if (normalized === "R" || normalized === "REP" || normalized === "GOP") return "R";
  if (normalized === "I" || normalized === "IND") return "I";

  // Return as-is if unknown
  return normalized;
}

/**
 * Normalizes state abbreviation
 */
function normalizeState(state: string | undefined): string | undefined {
  if (!state) return undefined;

  const normalized = state.trim().toUpperCase();

  // Validate it looks like a state abbreviation (2 letters)
  if (/^[A-Z]{2}$/.test(normalized)) {
    return normalized;
  }

  // Handle common full state names (simplified)
  const stateMap: Record<string, string> = {
    ALABAMA: "AL",
    ALASKA: "AK",
    ARIZONA: "AZ",
    ARKANSAS: "AR",
    CALIFORNIA: "CA",
    COLORADO: "CO",
    CONNECTICUT: "CT",
    DELAWARE: "DE",
    FLORIDA: "FL",
    GEORGIA: "GA",
    HAWAII: "HI",
    IDAHO: "ID",
    ILLINOIS: "IL",
    INDIANA: "IN",
    IOWA: "IA",
    KANSAS: "KS",
    KENTUCKY: "KY",
    LOUISIANA: "LA",
    MAINE: "ME",
    MARYLAND: "MD",
    MASSACHUSETTS: "MA",
    MICHIGAN: "MI",
    MINNESOTA: "MN",
    MISSISSIPPI: "MS",
    MISSOURI: "MO",
    MONTANA: "MT",
    NEBRASKA: "NE",
    NEVADA: "NV",
    "NEW HAMPSHIRE": "NH",
    "NEW JERSEY": "NJ",
    "NEW MEXICO": "NM",
    "NEW YORK": "NY",
    "NORTH CAROLINA": "NC",
    "NORTH DAKOTA": "ND",
    OHIO: "OH",
    OKLAHOMA: "OK",
    OREGON: "OR",
    PENNSYLVANIA: "PA",
    "RHODE ISLAND": "RI",
    "SOUTH CAROLINA": "SC",
    "SOUTH DAKOTA": "SD",
    TENNESSEE: "TN",
    TEXAS: "TX",
    UTAH: "UT",
    VERMONT: "VT",
    VIRGINIA: "VA",
    WASHINGTON: "WA",
    "WEST VIRGINIA": "WV",
    WISCONSIN: "WI",
    WYOMING: "WY",
  };

  return stateMap[normalized] ?? undefined;
}

/**
 * Normalizes a raw vote string to VoteValue
 */
function normalizeVoteValue(vote: string | number | null): VoteValue {
  if (vote === null || vote === undefined) return null;

  // Handle numeric values directly
  if (typeof vote === "number") {
    if (vote === 1) return 1;
    if (vote === 0) return 0;
    return null;
  }

  // Handle string values
  const normalized = vote.toLowerCase().trim();

  if (["aye", "yes", "yea", "y", "1"].includes(normalized)) {
    return 1;
  }

  if (["nay", "no", "n", "0"].includes(normalized)) {
    return 0;
  }

  // Everything else (abstain, present, not voting, etc.) is null
  return null;
}

/**
 * Normalizes raw bill data to Bill type
 */
function normalizeBill(raw: RawBillData, index: number): Bill {
  const name = raw.name?.trim();

  if (!name) {
    throw new NormalizeError(`Bill at index ${index} has no name`, "name");
  }

  return {
    id: generateBillId(name),
    name,
    title: raw.title?.trim() || undefined,
    category: raw.category?.trim() || undefined,
    description: undefined, // Not typically in raw data
    shouldWe: raw.shouldWe?.trim() || undefined,
    defaultWeight: 1, // All weights equal for now
  };
}

/**
 * Normalizes raw representative data to Representative type
 */
function normalizeRepresentative(
  raw: RawRepresentativeData,
  index: number
): Representative {
  const name = raw.name?.trim();

  if (!name) {
    throw new NormalizeError(
      `Representative at index ${index} has no name`,
      "name"
    );
  }

  return {
    id: generateRepId(name),
    name,
    party: normalizeParty(raw.party),
    state: normalizeState(raw.state),
    bioguideId: raw.bioguideId,
  };
}

/**
 * Builds the votes lookup table from raw vote records
 */
function buildVotesTable(
  votes: RawVoteRecord[],
  billIdMap: Map<string, string>,
  repIdMap: Map<string, string>,
  validBillIds: Set<string>
): Record<string, Record<string, VoteValue>> {
  const table: Record<string, Record<string, VoteValue>> = {};
  const warnedBills = new Set<string>(); // Track bills we've already warned about
  const matchedBills = new Set<string>(); // Track successfully matched bills
  let matchedVotes = 0;
  let unmatchedVotes = 0;

  for (const record of votes) {
    const repName = record.representativeName?.trim();
    const rawBillId = record.billId?.trim();

    if (!repName || !rawBillId) continue;

    // Look up normalized IDs
    const repId = repIdMap.get(repName);

    // Try to match the vote's bill ID to a valid bill
    // First try exact raw name match, then try normalized ID match
    let billId = billIdMap.get(rawBillId);

    if (!billId) {
      // Try normalizing the raw bill ID and checking if it's valid
      const normalizedRawBillId = generateBillId(rawBillId);
      if (validBillIds.has(normalizedRawBillId)) {
        billId = normalizedRawBillId;
      } else {
        // Bill not found - this vote references an unknown bill
        // Log once per unknown bill, then skip
        if (!warnedBills.has(rawBillId)) {
          warnedBills.add(rawBillId);
          console.warn(
            `[Normalize] Skipping votes for unknown bill: "${rawBillId}" (normalized: ${normalizedRawBillId}). ` +
              `This bill is not in the Front sheet.`
          );
        }
        unmatchedVotes++;
        continue;
      }
    }

    if (!repId) {
      unmatchedVotes++;
      continue;
    }

    matchedBills.add(billId);
    matchedVotes++;

    // Initialize rep's votes object if needed
    if (!table[repId]) {
      table[repId] = {};
    }

    // Store the normalized vote
    table[repId][billId] = normalizeVoteValue(record.vote);
  }

  console.log(
    `[Normalize] Vote matching: ${matchedVotes} matched, ${unmatchedVotes} unmatched, ` +
      `${matchedBills.size} unique bills with votes`
  );

  return table;
}

// =============================================================================
// Validation
// =============================================================================

/**
 * Validates the normalized dataset
 */
function validateDataset(dataset: Dataset): void {
  // Check for duplicate bill IDs
  const billIds = new Set<string>();
  for (const bill of dataset.bills) {
    if (billIds.has(bill.id)) {
      throw new NormalizeError(`Duplicate bill ID: ${bill.id}`, "bills");
    }
    billIds.add(bill.id);
  }

  // Check for duplicate representative IDs
  const repIds = new Set<string>();
  for (const rep of dataset.representatives) {
    if (repIds.has(rep.id)) {
      throw new NormalizeError(
        `Duplicate representative ID: ${rep.id}`,
        "representatives"
      );
    }
    repIds.add(rep.id);
  }

  // Validate votes reference valid bills and reps
  for (const [repId, repVotes] of Object.entries(dataset.votes)) {
    if (!repIds.has(repId)) {
      console.warn(`Vote record references unknown representative: ${repId}`);
    }

    for (const billId of Object.keys(repVotes)) {
      if (!billIds.has(billId)) {
        console.warn(`Vote record references unknown bill: ${billId}`);
      }
    }
  }
}

// =============================================================================
// Main Export
// =============================================================================

/**
 * Normalizes raw workbook data into a typed Dataset
 *
 * @param raw - Raw data from XLSX parsing
 * @returns Normalized and validated Dataset
 * @throws {NormalizeError} If normalization fails
 */
export function normalizeDataset(raw: RawWorkbookData): Dataset {
  // Normalize bills
  const bills: Bill[] = [];
  const billIdMap = new Map<string, string>(); // raw name -> normalized ID

  for (let i = 0; i < raw.bills.length; i++) {
    const bill = normalizeBill(raw.bills[i], i);
    bills.push(bill);
    billIdMap.set(raw.bills[i].name, bill.id);
  }

  // Create set of valid bill IDs for vote matching
  const validBillIds = new Set<string>(bills.map((b) => b.id));

  // Normalize representatives
  const representatives: Representative[] = [];
  const repIdMap = new Map<string, string>(); // raw name -> normalized ID

  for (let i = 0; i < raw.representatives.length; i++) {
    const rep = normalizeRepresentative(raw.representatives[i], i);
    representatives.push(rep);
    repIdMap.set(raw.representatives[i].name, rep.id);
  }

  // Build votes table
  const votes = buildVotesTable(raw.votes, billIdMap, repIdMap, validBillIds);

  // Assemble dataset
  const dataset: Dataset = {
    bills,
    representatives,
    votes,
  };

  // Validate
  validateDataset(dataset);

  return dataset;
}

/**
 * Creates an empty dataset (useful for error states)
 */
export function createEmptyDataset(): Dataset {
  return {
    bills: [],
    representatives: [],
    votes: {},
  };
}

/**
 * Merges two datasets (useful for combining multiple sources)
 */
export function mergeDatasets(a: Dataset, b: Dataset): Dataset {
  // Merge bills (dedupe by ID)
  const billMap = new Map<string, Bill>();
  for (const bill of [...a.bills, ...b.bills]) {
    billMap.set(bill.id, bill);
  }

  // Merge representatives (dedupe by ID)
  const repMap = new Map<string, Representative>();
  for (const rep of [...a.representatives, ...b.representatives]) {
    repMap.set(rep.id, rep);
  }

  // Merge votes (later values override)
  const votes = { ...a.votes };
  for (const [repId, repVotes] of Object.entries(b.votes)) {
    votes[repId] = { ...votes[repId], ...repVotes };
  }

  return {
    bills: Array.from(billMap.values()),
    representatives: Array.from(repMap.values()),
    votes,
  };
}

/**
 * Filters a dataset to only include specified bills
 */
export function filterDatasetByBills(
  dataset: Dataset,
  billIds: string[]
): Dataset {
  const billIdSet = new Set(billIds);

  return {
    bills: dataset.bills.filter((b) => billIdSet.has(b.id)),
    representatives: dataset.representatives,
    votes: Object.fromEntries(
      Object.entries(dataset.votes).map(([repId, repVotes]) => [
        repId,
        Object.fromEntries(
          Object.entries(repVotes).filter(([billId]) => billIdSet.has(billId))
        ),
      ])
    ),
  };
}

/**
 * Server-only module for parsing XLSX workbooks
 *
 * This module handles:
 * - Reading XLSX buffer into workbook object
 * - Extracting bill information from the front sheet
 * - Extracting vote data from individual bill sheets
 * - Extracting representative data from the Ratings sheet
 */

import * as XLSX from "xlsx";
import type {
  RawBillData,
  RawRepresentativeData,
  RawVoteRecord,
  RawWorkbookData,
} from "~/types/dataset";

// =============================================================================
// Types
// =============================================================================

export class ParseError extends Error {
  constructor(
    message: string,
    public readonly sheet?: string,
    public readonly cell?: string,
  ) {
    super(message);
    this.name = "ParseError";
  }
}

/** Expected structure of the front sheet bill table */
interface FrontSheetBillRow {
  Name?: string;
  Title?: string;
  Category?: string;
  Weight?: number | string;
  "Agree/Limit"?: string;
  "Should we..."?: string;
  "Should we…"?: string; // Unicode ellipsis variant
}

/** Expected structure of vote data in bill sheets */
interface BillSheetVoteRow {
  Representative?: string;
  Name?: string;
  Vote?: string | number;
  Position?: string | number;
}

// =============================================================================
// Constants
// =============================================================================

/** Sheet names to look for */
const FRONT_SHEET_NAMES = ["Front", "Summary", "Bills", "Index"];
const RATINGS_SHEET_NAMES = ["Ratings", "Representatives", "Results"];

/** Table range for bill info on front sheet - includes "Should we…" column in B */
const BILL_TABLE_RANGE = "B9:L16";

/** Known columns that are NOT bill IDs in the Ratings sheet */
const NON_BILL_COLUMNS = new Set([
  "name",
  "representative",
  "party",
  "state",
  "district",
  "total",
  "score",
  "rank",
  "rating",
  "percent",
  "percentage",
  "__rownum__",
]);

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Finds a sheet by trying multiple possible names
 */
function findSheet(
  workbook: XLSX.WorkBook,
  possibleNames: string[],
): XLSX.WorkSheet | null {
  for (const name of possibleNames) {
    // Try exact match
    if (workbook.Sheets[name]) {
      return workbook.Sheets[name];
    }

    // Try case-insensitive match
    const sheetName = workbook.SheetNames.find(
      (n) => n.toLowerCase() === name.toLowerCase(),
    );
    if (sheetName) {
      return workbook.Sheets[sheetName];
    }
  }

  return null;
}

/**
 * Converts sheet to JSON with type safety
 */
function sheetToJson<T>(
  sheet: XLSX.WorkSheet,
  options?: XLSX.Sheet2JSONOpts,
): T[] {
  return XLSX.utils.sheet_to_json<T>(sheet, options);
}

/**
 * Normalizes vote value from various formats
 */
function normalizeVoteString(
  vote: string | number | null | undefined,
): string | null {
  if (vote === null || vote === undefined) return null;

  const voteStr = String(vote).toLowerCase().trim();

  // Handle numeric values
  if (voteStr === "1" || voteStr === "1.0") return "aye";
  if (voteStr === "0" || voteStr === "0.0") return "nay";
  if (voteStr === "-1" || voteStr === "-1.0") return "abstain";

  // Handle text values
  if (["aye", "yes", "yea", "y"].includes(voteStr)) return "aye";
  if (["nay", "no", "n"].includes(voteStr)) return "nay";
  if (["abstain", "present", "not voting", "nv", ""].includes(voteStr))
    return "abstain";

  return null;
}

/**
 * Identifies bill sheets (sheets that aren't Front, Ratings, Pivot Tables, etc.)
 * Bill sheets should have names like "H.R. 1", "S. 1582", "H.Res. 488", etc.
 */
function getBillSheetNames(workbook: XLSX.WorkBook): string[] {
  const excludedPatterns = [
    ...FRONT_SHEET_NAMES,
    ...RATINGS_SHEET_NAMES,
    "sheet1",
    "sheet2",
    "sheet3",
    "pivot",
  ].map((n) => n.toLowerCase());

  return workbook.SheetNames.filter((name) => {
    const lower = name.toLowerCase();
    // Exclude known non-bill sheets
    if (
      excludedPatterns.some(
        (pattern) =>
          lower === pattern ||
          lower.includes("rating") ||
          lower.includes("summary") ||
          lower.includes("pivot"),
      )
    ) {
      return false;
    }
    // Include only sheets that look like bill names (H.R., S., H.Res., S.Res., etc.)
    return isBillColumn(name);
  });
}

// =============================================================================
// Parsing Functions
// =============================================================================

/**
 * Parses bill information from the front sheet
 */
function parseFrontSheet(workbook: XLSX.WorkBook): RawBillData[] {
  const sheet = findSheet(workbook, FRONT_SHEET_NAMES);

  if (!sheet) {
    // Fall back to first sheet
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!firstSheet) {
      throw new ParseError("No sheets found in workbook");
    }

    // Try to extract bill info from first sheet
    const data = sheetToJson<FrontSheetBillRow>(firstSheet);
    return extractBillsFromRows(data);
  }

  // Try to read from the specific table range first
  try {
    const tableData = sheetToJson<FrontSheetBillRow>(sheet, {
      range: BILL_TABLE_RANGE,
      header: 1,
    });

    if (tableData.length > 0) {
      return extractBillsFromTable(tableData as unknown[][]);
    }
  } catch {
    // Fall back to full sheet parsing
  }

  // Parse the full sheet
  const data = sheetToJson<FrontSheetBillRow>(sheet);
  return extractBillsFromRows(data);
}

/**
 * Extracts bills from a table format (array of arrays)
 */
function extractBillsFromTable(table: unknown[][]): RawBillData[] {
  const bills: RawBillData[] = [];

  // Find header row
  const headerRow = table.find((row) =>
    row.some((cell) => String(cell).toLowerCase().includes("name")),
  );

  if (!headerRow) {
    // Assume first row is header
    return extractBillsFromRows(
      XLSX.utils.sheet_to_json(XLSX.utils.aoa_to_sheet(table)),
    );
  }

  const headers = headerRow.map((h) => String(h).toLowerCase());
  console.log(`[Parse] Front sheet headers: ${headers.join(", ")}`);

  const nameIdx = headers.findIndex((h) => h.includes("name"));
  const titleIdx = headers.findIndex((h) => h.includes("title"));
  const categoryIdx = headers.findIndex((h) => h.includes("category"));
  const weightIdx = headers.findIndex((h) => h.includes("weight"));
  const shouldWeIdx = headers.findIndex((h) => h.includes("should we"));

  console.log(`[Parse] Column indices - name: ${nameIdx}, title: ${titleIdx}, category: ${categoryIdx}, weight: ${weightIdx}, shouldWe: ${shouldWeIdx}`);

  // Process data rows
  const dataRows = table.slice(table.indexOf(headerRow) + 1);

  for (const row of dataRows) {
    const name = nameIdx >= 0 ? String(row[nameIdx] ?? "") : "";
    if (!name.trim()) continue;

    bills.push({
      name: name.trim(),
      title: titleIdx >= 0 ? String(row[titleIdx] ?? "") : undefined,
      category: categoryIdx >= 0 ? String(row[categoryIdx] ?? "") : undefined,
      weight: weightIdx >= 0 ? Number(row[weightIdx]) || 1 : 1,
      shouldWe: shouldWeIdx >= 0 ? String(row[shouldWeIdx] ?? "") : undefined,
    });
  }

  return bills;
}

/**
 * Extracts bills from row objects
 */
function extractBillsFromRows(rows: FrontSheetBillRow[]): RawBillData[] {
  const bills: RawBillData[] = [];

  for (const row of rows) {
    const name = row.Name || "";
    if (!name.trim()) continue;

    // Check both ellipsis variants: "..." (three periods) and "…" (Unicode ellipsis)
    const shouldWe = row["Should we..."] || row["Should we…"];

    bills.push({
      name: name.trim(),
      title: row.Title,
      category: row.Category,
      weight: typeof row.Weight === "number" ? row.Weight : undefined,
      agree: row["Agree/Limit"],
      shouldWe,
    });
  }

  return bills;
}

/**
 * Extracts bioguide ID from a congress.gov URL
 * e.g., "https://www.congress.gov/member/jodey-arrington/A000375" -> "A000375"
 */
function extractBioguideId(url: string | undefined): string | undefined {
  if (!url) return undefined;
  // Match the bioguide ID pattern (letter followed by 6 digits) at the end of the URL
  const match = url.match(/\/([A-Z]\d{6})(?:\/|$)/i);
  return match ? match[1].toUpperCase() : undefined;
}

/**
 * Converts column index to Excel column letter (0 = A, 1 = B, ..., 26 = AA)
 */
function colIndexToLetter(index: number): string {
  let letter = "";
  while (index >= 0) {
    letter = String.fromCharCode((index % 26) + 65) + letter;
    index = Math.floor(index / 26) - 1;
  }
  return letter;
}

/**
 * Parses the Ratings sheet for both representatives and votes
 *
 * The Ratings sheet may contain vote data as columns (one per bill)
 * in addition to representative metadata.
 */
function parseRatingsSheetFull(workbook: XLSX.WorkBook): {
  representatives: RawRepresentativeData[];
  votes: RawVoteRecord[];
  billIds: string[];
} {
  const sheet = findSheet(workbook, RATINGS_SHEET_NAMES);
  const representatives: RawRepresentativeData[] = [];
  const votes: RawVoteRecord[] = [];
  const billIds: string[] = [];

  if (!sheet) {
    return { representatives, votes, billIds };
  }

  // Get raw array data to access hyperlinks
  const rawData = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
  if (rawData.length < 2) {
    return { representatives, votes, billIds };
  }

  // Find header row (first row with "Name" column)
  let headerRowIdx = -1;
  let headers: string[] = [];
  for (let i = 0; i < Math.min(10, rawData.length); i++) {
    const row = rawData[i] as (string | number | undefined)[];
    if (row && row.some((cell) => String(cell).toLowerCase() === "name")) {
      headerRowIdx = i;
      headers = row.map((h) => String(h || "").trim());
      break;
    }
  }

  if (headerRowIdx === -1) {
    // Fallback: assume first row is headers
    headerRowIdx = 0;
    headers = (rawData[0] as (string | number | undefined)[]).map((h) =>
      String(h || "").trim(),
    );
  }

  // Find column indices
  const nameIdx = headers.findIndex(
    (h) => h.toLowerCase() === "name" || h.toLowerCase() === "representative",
  );
  const partyIdx = headers.findIndex((h) => h.toLowerCase() === "party");
  const stateIdx = headers.findIndex((h) => h.toLowerCase() === "state");

  if (nameIdx === -1) {
    console.warn("[Parse] Ratings sheet has no Name column");
    return { representatives, votes, billIds };
  }

  // Identify bill columns
  for (let i = 0; i < headers.length; i++) {
    const col = headers[i];
    const colLower = col.toLowerCase();
    if (
      !NON_BILL_COLUMNS.has(colLower) &&
      (isBillColumn(col) || !isMetadataColumn(col))
    ) {
      if (isBillColumn(col)) {
        billIds.push(col);
      }
    }
  }

  // Process data rows
  for (let rowIdx = headerRowIdx + 1; rowIdx < rawData.length; rowIdx++) {
    const row = rawData[rowIdx] as (string | number | undefined)[];
    if (!row) continue;

    const name = String(row[nameIdx] || "").trim();
    if (!name) continue;

    // Try to extract bioguide ID from hyperlink in Name cell
    const cellAddr = `${colIndexToLetter(nameIdx)}${rowIdx + 1}`;
    const cell = sheet[cellAddr];
    const bioguideId = cell?.l?.Target
      ? extractBioguideId(cell.l.Target)
      : undefined;

    // Extract representative info
    representatives.push({
      name,
      party: partyIdx !== -1 ? String(row[partyIdx] || "") : undefined,
      state: stateIdx !== -1 ? String(row[stateIdx] || "") : undefined,
      bioguideId,
    });

    // Extract votes from bill columns
    for (const billId of billIds) {
      const billColIdx = headers.indexOf(billId);
      if (billColIdx === -1) continue;
      const voteValue = row[billColIdx];
      if (voteValue !== undefined && voteValue !== null && voteValue !== "") {
        const normalizedVote = normalizeVoteString(voteValue);
        votes.push({
          representativeName: name,
          billId,
          vote: normalizedVote,
        });
      }
    }
  }

  const repsWithBioguide = representatives.filter((r) => r.bioguideId).length;
  console.log(
    `[Parse] Ratings sheet: ${representatives.length} reps (${repsWithBioguide} with bioguide IDs), ${votes.length} votes, ${billIds.length} bill columns`,
  );

  return { representatives, votes, billIds };
}

/**
 * Checks if a column name looks like a bill ID
 * Handles various spacing formats:
 * - "H.R. 1", "H. R. 1", "HR 1", "HR-1"
 * - "H.Res. 488", "H. Res. 488"
 * - "S. 42", "S 42", "S-42"
 */
function isBillColumn(col: string): boolean {
  const patterns = [
    /^H\.?\s*R\.?\s*\d+/i, // H.R. 1, H. R. 1, HR-1, etc.
    /^H\.?\s*Res\.?\s*\d+/i, // H.Res. 488, H. Res. 488
    /^S\.?\s*\d+/i, // S. 42, S-42
    /^S\.?\s*Res\.?\s*\d+/i, // S.Res. 123, S. Res. 123
    /^H\.?\s*J\.?\s*Res\.?\s*\d+/i, // H.J.Res., H. J. Res.
    /^S\.?\s*J\.?\s*Res\.?\s*\d+/i, // S.J.Res., S. J. Res.
  ];

  return patterns.some((pattern) => pattern.test(col.trim()));
}

/**
 * Checks if a column is a metadata column (not a bill)
 */
function isMetadataColumn(col: string): boolean {
  const lower = col.toLowerCase();
  return (
    NON_BILL_COLUMNS.has(lower) ||
    lower.includes("name") ||
    lower.includes("party") ||
    lower.includes("state") ||
    lower.includes("total") ||
    lower.includes("score")
  );
}

/**
 * Parses vote records from individual bill sheets
 * Bill sheet names should match the bill names from the Front sheet
 *
 * Sheet structure:
 * - Row 0: Reference/title row (to be skipped)
 * - Row 1: Headers (Name, Party, State, Vote, Value, Agree)
 * - Row 2+: Vote data
 */
function parseBillSheets(workbook: XLSX.WorkBook): {
  votes: RawVoteRecord[];
  representatives: RawRepresentativeData[];
} {
  const billSheetNames = getBillSheetNames(workbook);
  const votes: RawVoteRecord[] = [];
  const representativesSet = new Map<string, RawRepresentativeData>();

  console.log(
    `[Parse] Found ${billSheetNames.length} bill sheets: ${billSheetNames.join(", ")}`,
  );

  for (const sheetName of billSheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;

    // Get raw array data to handle the reference row
    const rawData = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
    if (rawData.length < 3) continue; // Need at least reference row, header row, and one data row

    // Find the header row (contains "Name" and "Vote")
    let headerRowIndex = -1;
    for (let i = 0; i < Math.min(5, rawData.length); i++) {
      const row = rawData[i] as (string | number | undefined)[];
      if (
        row &&
        row.some((cell) => String(cell).toLowerCase() === "name") &&
        row.some((cell) => String(cell).toLowerCase() === "vote")
      ) {
        headerRowIndex = i;
        break;
      }
    }

    if (headerRowIndex === -1) {
      console.warn(
        `[Parse] Sheet "${sheetName}" has no valid header row, skipping`,
      );
      continue;
    }

    const headers = (rawData[headerRowIndex] as string[]).map((h) =>
      String(h || "").toLowerCase(),
    );
    const nameIdx = headers.findIndex((h) => h === "name");
    const partyIdx = headers.findIndex((h) => h === "party");
    const stateIdx = headers.findIndex((h) => h === "state");
    const voteIdx = headers.findIndex((h) => h === "vote");
    const valueIdx = headers.findIndex((h) => h === "value");

    if (nameIdx === -1) {
      console.warn(`[Parse] Sheet "${sheetName}" has no Name column, skipping`);
      continue;
    }

    // Process data rows (starting after header row)
    let sheetVoteCount = 0;
    for (let i = headerRowIndex + 1; i < rawData.length; i++) {
      const row = rawData[i] as (string | number | undefined)[];
      if (!row) continue;

      const repName = String(row[nameIdx] || "").trim();
      if (!repName) continue;

      // IMPORTANT: Check Vote column FIRST for "Not Voting" or abstain values
      // The Value column may contain 0 even when someone didn't vote
      let voteValue: string | number | undefined;
      const voteText =
        voteIdx !== -1
          ? String(row[voteIdx] || "")
              .toLowerCase()
              .trim()
          : "";

      // If Vote column indicates abstain/not voting, use that regardless of Value column
      if (["not voting", "abstain", "present", "nv", ""].includes(voteText)) {
        voteValue = voteText; // normalizeVoteString will convert this to "abstain"
      } else if (valueIdx !== -1 && row[valueIdx] !== undefined) {
        // Otherwise prefer numeric Value column
        voteValue = row[valueIdx];
      } else if (voteIdx !== -1) {
        // Fall back to Vote column text
        voteValue = row[voteIdx];
      }

      const normalizedVote = normalizeVoteString(voteValue);

      // Track representative with party and state
      if (!representativesSet.has(repName)) {
        representativesSet.set(repName, {
          name: repName,
          party: partyIdx !== -1 ? String(row[partyIdx] || "") : undefined,
          state: stateIdx !== -1 ? String(row[stateIdx] || "") : undefined,
        });
      }

      // Record vote
      votes.push({
        representativeName: repName,
        billId: sheetName,
        vote: normalizedVote,
      });
      sheetVoteCount++;
    }

    console.log(`[Parse] Sheet "${sheetName}": ${sheetVoteCount} votes`);
  }

  return {
    votes,
    representatives: Array.from(representativesSet.values()),
  };
}

// =============================================================================
// Main Export
// =============================================================================

/**
 * Parses an XLSX workbook buffer into raw data structures
 *
 * @param buffer - ArrayBuffer containing the XLSX file
 * @returns Raw workbook data ready for normalization
 * @throws {ParseError} If parsing fails
 */
export function parseWorkbook(buffer: ArrayBuffer): RawWorkbookData {
  let workbook: XLSX.WorkBook;

  try {
    workbook = XLSX.read(buffer, { type: "array" });
  } catch (error) {
    throw new ParseError(
      `Failed to read XLSX file: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  if (!workbook.SheetNames.length) {
    throw new ParseError("Workbook contains no sheets");
  }

  console.log(`[Parse] Found sheets: ${workbook.SheetNames.join(", ")}`);

  // Parse all components
  const bills = parseFrontSheet(workbook);
  console.log(`[Parse] Front sheet: ${bills.length} bills`);

  // Parse ratings sheet (includes both reps and potentially votes)
  const ratingsResult = parseRatingsSheetFull(workbook);

  // Parse individual bill sheets
  const { votes: billSheetVotes, representatives: billReps } =
    parseBillSheets(workbook);
  console.log(
    `[Parse] Bill sheets: ${billSheetVotes.length} votes, ${billReps.length} reps`,
  );

  // Merge representatives from both sources
  const repMap = new Map<string, RawRepresentativeData>();

  // Bill sheet reps first (less detailed)
  for (const rep of billReps) {
    repMap.set(rep.name, rep);
  }

  // Ratings reps override (more detailed)
  for (const rep of ratingsResult.representatives) {
    const existing = repMap.get(rep.name);
    repMap.set(rep.name, {
      ...existing,
      ...rep,
    });
  }

  // IMPORTANT: Only use votes from individual bill sheets
  // The Ratings sheet columns have typos (e.g., "H.R. 22262" instead of "H.R. 2262")
  // Bill sheet names match the Front sheet bill names exactly
  const allVotes = billSheetVotes;

  console.log(
    `[Parse] Using ${allVotes.length} votes from bill sheets (ignoring Ratings sheet votes)`,
  );
  if (ratingsResult.votes.length > 0) {
    console.log(
      `[Parse] Ignored ${ratingsResult.votes.length} votes from Ratings sheet columns`,
    );
  }

  const result = {
    bills,
    representatives: Array.from(repMap.values()),
    votes: allVotes,
  };

  console.log(
    `[Parse] Final result: ${result.bills.length} bills, ${result.representatives.length} reps, ${result.votes.length} votes`,
  );

  return result;
}

/**
 * Gets sheet names from a workbook buffer (useful for debugging)
 */
export function getSheetNames(buffer: ArrayBuffer): string[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  return workbook.SheetNames;
}

/**
 * Gets a preview of a specific sheet (first N rows)
 */
export function previewSheet(
  buffer: ArrayBuffer,
  sheetName: string,
  maxRows = 10,
): Record<string, unknown>[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[sheetName];

  if (!sheet) {
    throw new ParseError(`Sheet "${sheetName}" not found`);
  }

  const data = XLSX.utils.sheet_to_json(sheet);
  return data.slice(0, maxRows) as Record<string, unknown>[];
}

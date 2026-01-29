/**
 * Core type definitions for the Congress Alignment Tracker
 *
 * These types define the data structures used throughout the application
 * for representing congressional voting data and user preferences.
 */

// =============================================================================
// Core Data Types
// =============================================================================

/**
 * Represents a bill or piece of legislation
 */
export interface Bill {
  /** Unique identifier, e.g., "HR-1", "S-42" */
  id: string;
  /** Display name from XLSX */
  name: string;
  /** Full title of the bill */
  title?: string;
  /** Category for grouping (e.g., "Healthcare", "Defense") */
  category?: string;
  /** Optional description or summary */
  description?: string;
  /** "Should we..." question text explaining what the bill does */
  shouldWe?: string;
  /** Default weight for scoring (usually 1) */
  defaultWeight: number;
}

/**
 * Represents a house representative
 */
export interface Representative {
  /** Unique identifier */
  id: string;
  /** Full name */
  name: string;
  /** Party affiliation: D = Democrat, R = Republican, I = Independent */
  party: "D" | "R" | "I" | string;
  /** State abbreviation (e.g., "CA", "TX") */
  state?: string;
  /** Bioguide ID for fetching profile images (e.g., "A000375") */
  bioguideId?: string;
}

/**
 * Vote value representation
 * - 1: Aye/Yes
 * - 0: Nay/No
 * - null: Missing, not voted, or abstained
 */
export type VoteValue = 1 | 0 | null;

/**
 * Complete dataset containing all voting information
 */
export interface Dataset {
  /** All bills in the dataset */
  bills: Bill[];
  /** All representatives in the dataset */
  representatives: Representative[];
  /**
   * Voting records indexed by representative ID then bill ID
   * votes[repId][billId] = VoteValue
   */
  votes: Record<string, Record<string, VoteValue>>;
}

// =============================================================================
// User Input Types
// =============================================================================

/**
 * User's selections for bills
 */
export interface UserSelections {
  /**
   * User's agreement with the "Aye" position on each bill
   * - true: User agrees with voting Aye
   * - false: User disagrees (prefers Nay)
   * - undefined: User skipped/hasn't selected
   */
  agreements: Record<string, boolean | undefined>;
  /**
   * Custom weights for each bill (default 1)
   * Higher weight = more important to user
   */
  weights: Record<string, number>;
}

// =============================================================================
// Scoring Types
// =============================================================================

/**
 * Detailed scoring information for a single representative
 */
export interface ScoredRepresentative {
  /** The representative being scored */
  representative: Representative;
  /** Overall alignment score (0-100 percentage) */
  score: number;
  /** Sum of weighted matches */
  points: number;
  /** Maximum possible points (sum of weights for voted bills) */
  maxPoints: number;
  /** Count of bills where representative didn't vote */
  errorCount: number;
  /**
   * Per-bill scoring breakdown
   * - { match: boolean, weight: number } if voted
   * - null if representative didn't vote on this bill
   */
  billScores: Record<string, { match: boolean; weight: number } | null>;
}

/**
 * Complete scoring results for all representatives
 */
export interface ScoringResult {
  /** All representatives with their scores, sorted by score descending */
  scoredReps: ScoredRepresentative[];
  /** Average score by party */
  partyAverages: Record<string, number>;
  /** Summary metadata */
  metadata: {
    /** Total number of bills in dataset */
    totalBills: number;
    /** Number of bills user selected */
    selectedBills: number;
    /** Total weight of selected bills */
    totalWeight: number;
  };
}

// =============================================================================
// Raw Data Types (for XLSX parsing)
// =============================================================================

/**
 * Raw bill data extracted from XLSX before normalization
 */
export interface RawBillData {
  name: string;
  title?: string;
  category?: string;
  weight?: number;
  agree?: string;
  /** "Should we..." question text */
  shouldWe?: string;
}

/**
 * Raw representative data extracted from XLSX before normalization
 */
export interface RawRepresentativeData {
  name: string;
  party?: string;
  state?: string;
  /** Bioguide ID extracted from congress.gov hyperlink */
  bioguideId?: string;
}

/**
 * Raw vote record from XLSX
 */
export interface RawVoteRecord {
  representativeName: string;
  billId: string;
  vote: string | number | null;
}

/**
 * Complete raw data from XLSX workbook before normalization
 */
export interface RawWorkbookData {
  bills: RawBillData[];
  representatives: RawRepresentativeData[];
  votes: RawVoteRecord[];
}

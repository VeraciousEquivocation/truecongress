/**
 * Server-only module providing the main data access layer
 *
 * This module is the primary interface for getting the Dataset.
 * It handles:
 * - Fetching XLSX from remote URL
 * - Parsing the workbook
 * - Normalizing to typed Dataset
 * - Caching to avoid repeated fetches
 * - Graceful fallback to mock data
 */

import type { Dataset } from "~/types/dataset";
import { getCached, clearCache } from "./cache.server";
import { fetchXlsx, FetchError } from "./xlsx/fetch.server";
import { parseWorkbook, ParseError } from "./xlsx/parse.server";
import { normalizeDataset, NormalizeError } from "./xlsx/normalize.server";
import { MOCK_DATASET } from "./mock-data";
import * as fs from "fs";
import * as path from "path";

// =============================================================================
// Constants
// =============================================================================

/** Environment variable for the XLSX source URL */
const XLSX_URL = process.env.XLSX_SOURCE_URL;

/** Local file path for development */
const LOCAL_XLSX_PATH = path.join(process.cwd(), "data", "Congress_Tracker_119th_Congress_(1_19_26).xlsx");

// Log startup configuration
console.log(`[Dataset] Server module loaded. XLSX_SOURCE_URL configured: ${!!XLSX_URL}`);
if (XLSX_URL) {
  console.log(`[Dataset] URL: ${XLSX_URL.substring(0, 50)}...`);
}
// Check for local file
const hasLocalFile = fs.existsSync(LOCAL_XLSX_PATH);
console.log(`[Dataset] Local file exists: ${hasLocalFile}`);

/** Cache key for the dataset */
const DATASET_CACHE_KEY = "dataset";

/** Cache TTL: 24 hours by default (configurable via CACHE_TTL_MS env var) */
const CACHE_TTL = process.env.CACHE_TTL_MS
  ? parseInt(process.env.CACHE_TTL_MS, 10)
  : 24 * 60 * 60 * 1000;

// =============================================================================
// Types
// =============================================================================

export interface DatasetResult {
  dataset: Dataset;
  source: "remote" | "mock";
  error?: string;
}

// =============================================================================
// Main Exports
// =============================================================================

/**
 * Gets the complete dataset, either from remote XLSX or mock data
 *
 * This function:
 * 1. Checks the cache for fresh data
 * 2. If not cached, fetches from XLSX_SOURCE_URL
 * 3. Parses and normalizes the data
 * 4. Falls back to mock data if any step fails
 *
 * @returns The Dataset (either real or mock)
 * @throws Never - always returns data (mock as fallback)
 */
export async function getDataset(): Promise<Dataset> {
  const result = await getDatasetWithSource();
  return result.dataset;
}

/**
 * Gets the dataset with metadata about its source
 *
 * Useful for debugging or showing users whether they're viewing real data
 */
export async function getDatasetWithSource(): Promise<DatasetResult> {
  // Check if URL is configured or local file exists
  const useLocalFile = !XLSX_URL && fs.existsSync(LOCAL_XLSX_PATH);

  if (!XLSX_URL && !useLocalFile) {
    console.warn(
      "[Dataset] XLSX_SOURCE_URL not set and no local file found, using mock data"
    );
    return {
      dataset: MOCK_DATASET,
      source: "mock",
      error: "XLSX_SOURCE_URL environment variable not set",
    };
  }

  try {
    const dataset = await getCached(
      DATASET_CACHE_KEY,
      async () => {
        let buffer: ArrayBuffer;

        if (useLocalFile) {
          console.log(`[Dataset] Loading from local file: ${LOCAL_XLSX_PATH}`);
          const fileBuffer = fs.readFileSync(LOCAL_XLSX_PATH);
          buffer = fileBuffer.buffer.slice(
            fileBuffer.byteOffset,
            fileBuffer.byteOffset + fileBuffer.byteLength
          );
          console.log(`[Dataset] Read ${buffer.byteLength} bytes from local file`);
        } else {
          console.log(`[Dataset] Fetching from: ${XLSX_URL}`);
          buffer = await fetchXlsx(XLSX_URL!);
          console.log(`[Dataset] Fetched ${buffer.byteLength} bytes`);
        }

        // Parse the workbook
        const raw = parseWorkbook(buffer);
        console.log(
          `[Dataset] Parsed: ${raw.bills.length} bills, ${raw.representatives.length} reps, ${raw.votes.length} votes`
        );

        // Normalize to typed Dataset
        const dataset = normalizeDataset(raw);
        console.log(
          `[Dataset] Normalized: ${dataset.bills.length} bills, ${dataset.representatives.length} reps`
        );

        // Validate we have meaningful data
        if (dataset.bills.length === 0 || dataset.representatives.length === 0) {
          throw new Error("Dataset appears empty after parsing");
        }

        return dataset;
      },
      CACHE_TTL
    );

    return {
      dataset,
      source: useLocalFile ? "remote" : "remote", // Both are "real" data
    };
  } catch (error) {
    // Log the error for debugging
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    console.error(`[Dataset] Failed to load remote data: ${errorMessage}`);

    // Categorize the error
    let errorCategory = "Unknown error";
    if (error instanceof FetchError) {
      errorCategory = `Fetch error: ${errorMessage}`;
    } else if (error instanceof ParseError) {
      errorCategory = `Parse error: ${errorMessage}`;
    } else if (error instanceof NormalizeError) {
      errorCategory = `Normalize error: ${errorMessage}`;
    }

    // Fall back to mock data
    console.warn("[Dataset] Falling back to mock data");
    return {
      dataset: MOCK_DATASET,
      source: "mock",
      error: errorCategory,
    };
  }
}

/**
 * Forces a refresh of the dataset by clearing the cache
 *
 * Call this when you know the source data has changed
 */
export function refreshDataset(): void {
  clearCache(DATASET_CACHE_KEY);
  console.log("[Dataset] Cache cleared, next request will fetch fresh data");
}

/**
 * Gets the currently configured XLSX URL (for debugging)
 */
export function getXlsxUrl(): string | undefined {
  return XLSX_URL;
}

/**
 * Checks if the remote data source is configured
 */
export function isRemoteConfigured(): boolean {
  return !!XLSX_URL;
}

/**
 * Server-only module for fetching XLSX files from remote URLs
 *
 * This module handles:
 * - Fetching XLSX from Google Drive or other URLs
 * - Timeout handling (30 seconds)
 * - Max file size validation (10MB)
 * - Error handling with descriptive messages
 */

// =============================================================================
// Constants
// =============================================================================

/** Maximum time to wait for fetch (30 seconds) */
const FETCH_TIMEOUT_MS = 30_000;

/** Maximum file size (10MB) */
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

// =============================================================================
// Error Types
// =============================================================================

export class FetchError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "FetchError";
  }
}

export class TimeoutError extends FetchError {
  constructor(url: string) {
    super(`Request timed out after ${FETCH_TIMEOUT_MS}ms: ${url}`);
    this.name = "TimeoutError";
  }
}

export class FileTooLargeError extends FetchError {
  constructor(size: number) {
    super(
      `File size ${formatBytes(size)} exceeds maximum allowed size of ${formatBytes(MAX_FILE_SIZE_BYTES)}`,
    );
    this.name = "FileTooLargeError";
  }
}

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Formats bytes to human-readable string
 */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Validates a URL string
 */
function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Converts Google Drive share URL to direct download URL
 *
 * Handles URLs like:
 * - https://drive.google.com/file/d/FILE_ID/view
 * - https://drive.google.com/open?id=FILE_ID
 */
function convertGoogleDriveUrl(url: string): string {
  const fileIdMatch =
    url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);

  if (!fileIdMatch) {
    return url;
  }

  const fileId = fileIdMatch[1];
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
}

// =============================================================================
// Main Export
// =============================================================================

/**
 * Fetches an XLSX file from a remote URL
 *
 * @param url - The URL to fetch from (supports Google Drive share links)
 * @returns ArrayBuffer containing the XLSX file data
 * @throws {FetchError} If the fetch fails
 * @throws {TimeoutError} If the request times out
 * @throws {FileTooLargeError} If the file exceeds the size limit
 */
export async function fetchXlsx(url: string): Promise<ArrayBuffer> {
  // Validate URL
  if (!isValidUrl(url)) {
    throw new FetchError(`Invalid URL: ${url}`);
  }

  // Convert Google Drive URLs to direct download format
  const fetchUrl = url.includes("drive.google.com")
    ? convertGoogleDriveUrl(url)
    : url;

  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(fetchUrl, {
      signal: controller.signal,
      headers: {
        // Some servers require a user agent
        "User-Agent": "Congress-Alignment-Tracker/1.0",
      },
    });

    clearTimeout(timeoutId);

    // Check for HTTP errors
    if (!response.ok) {
      throw new FetchError(
        `HTTP error ${response.status}: ${response.statusText}`,
      );
    }

    // Check content length if available
    const contentLength = response.headers.get("content-length");
    if (contentLength) {
      const size = parseInt(contentLength, 10);
      if (size > MAX_FILE_SIZE_BYTES) {
        throw new FileTooLargeError(size);
      }
    }

    // Read response as ArrayBuffer
    const buffer = await response.arrayBuffer();

    // Validate actual size (in case content-length was missing/wrong)
    if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
      throw new FileTooLargeError(buffer.byteLength);
    }

    // Basic validation: XLSX files start with PK (ZIP signature)
    const header = new Uint8Array(buffer.slice(0, 4));
    if (header[0] !== 0x50 || header[1] !== 0x4b) {
      throw new FetchError(
        "Invalid file format: expected XLSX (ZIP) file signature",
      );
    }

    return buffer;
  } catch (error) {
    clearTimeout(timeoutId);

    // Handle abort (timeout)
    if (error instanceof Error && error.name === "AbortError") {
      throw new TimeoutError(url);
    }

    // Re-throw our custom errors
    if (error instanceof FetchError) {
      throw error;
    }

    // Wrap other errors
    throw new FetchError(
      `Failed to fetch XLSX: ${error instanceof Error ? error.message : String(error)}`,
      error,
    );
  }
}

/**
 * Checks if a URL is accessible without downloading the full file
 *
 * Useful for validating URLs before attempting full download
 */
export async function checkXlsxUrl(url: string): Promise<boolean> {
  if (!isValidUrl(url)) {
    return false;
  }

  const fetchUrl = url.includes("drive.google.com")
    ? convertGoogleDriveUrl(url)
    : url;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(fetchUrl, {
      method: "HEAD",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    clearTimeout(timeoutId);
    return false;
  }
}

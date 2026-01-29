/**
 * Server-only in-memory TTL cache for data caching
 *
 * This module provides a simple caching mechanism to avoid
 * repeatedly fetching and parsing the XLSX file on every request.
 *
 * Features:
 * - Configurable TTL (time-to-live) per entry
 * - Automatic expiration checking
 * - Clear individual keys or entire cache
 */

// =============================================================================
// Types
// =============================================================================

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

// =============================================================================
// Constants
// =============================================================================

/** Default cache TTL: 5 minutes */
const DEFAULT_TTL = 5 * 60 * 1000;

// =============================================================================
// Cache Store
// =============================================================================

const cache = new Map<string, CacheEntry<unknown>>();

// =============================================================================
// Main Exports
// =============================================================================

/**
 * Gets a value from cache, or fetches it if not present/expired
 *
 * @param key - Unique cache key
 * @param fetcher - Async function to fetch the data if not cached
 * @param ttl - Time-to-live in milliseconds (default: 5 minutes)
 * @returns The cached or freshly fetched data
 */
export async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl = DEFAULT_TTL
): Promise<T> {
  const now = Date.now();
  const cached = cache.get(key) as CacheEntry<T> | undefined;

  // Check if cache entry exists and is still fresh
  if (cached && now - cached.timestamp < ttl) {
    console.log(`[Cache] Hit for key: ${key}`);
    return cached.data;
  }

  // Cache miss or expired - fetch new data
  console.log(`[Cache] Miss for key: ${key}, fetching...`);

  try {
    const data = await fetcher();

    // Store in cache
    cache.set(key, {
      data,
      timestamp: now,
    });

    console.log(`[Cache] Stored key: ${key}`);
    return data;
  } catch (error) {
    // If fetch fails but we have stale data, return it
    if (cached) {
      console.warn(
        `[Cache] Fetch failed for key: ${key}, returning stale data`
      );
      return cached.data;
    }

    // No stale data available, re-throw the error
    throw error;
  }
}

/**
 * Clears cached entries
 *
 * @param key - Specific key to clear, or undefined to clear all
 */
export function clearCache(key?: string): void {
  if (key) {
    cache.delete(key);
    console.log(`[Cache] Cleared key: ${key}`);
  } else {
    cache.clear();
    console.log(`[Cache] Cleared all entries`);
  }
}

/**
 * Gets cache statistics
 */
export function getCacheStats(): {
  size: number;
  keys: string[];
} {
  return {
    size: cache.size,
    keys: Array.from(cache.keys()),
  };
}

/**
 * Checks if a key exists and is still valid
 */
export function isCached(key: string, ttl = DEFAULT_TTL): boolean {
  const cached = cache.get(key);
  if (!cached) return false;

  const now = Date.now();
  return now - cached.timestamp < ttl;
}

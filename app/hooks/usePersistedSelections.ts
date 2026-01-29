import { useState, useEffect, useCallback } from "react";
import type { UserSelections } from "~/types/dataset";

const STORAGE_KEY = "congress-alignment-selections";
const STORAGE_VERSION = 1;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface StoredData {
  version: number;
  timestamp: number;
  selections: UserSelections;
}

/**
 * Hook that persists user selections to localStorage
 *
 * - Loads saved selections on mount (if not expired)
 * - URL params take priority over localStorage (for sharing)
 * - Saves selections whenever they change
 * - Expires after 7 days of inactivity
 */
type SetSelectionsAction =
  | UserSelections
  | ((prev: UserSelections) => UserSelections);

export function usePersistedSelections(
  initialSelections: UserSelections,
): [UserSelections, (action: SetSelectionsAction) => void, () => void] {
  // Initialize state - merge localStorage with URL params
  const [selections, setSelectionsState] = useState<UserSelections>(() => {
    // URL params always take priority (for sharing links)
    const hasUrlSelections =
      Object.keys(initialSelections.agreements).length > 0;
    if (hasUrlSelections) {
      return initialSelections;
    }

    // Try to load from localStorage
    if (typeof window === "undefined") {
      return initialSelections;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return initialSelections;

      const data: StoredData = JSON.parse(stored);

      // Check version compatibility
      if (data.version !== STORAGE_VERSION) {
        localStorage.removeItem(STORAGE_KEY);
        return initialSelections;
      }

      // Check if expired
      if (Date.now() - data.timestamp > MAX_AGE_MS) {
        localStorage.removeItem(STORAGE_KEY);
        return initialSelections;
      }

      return data.selections;
    } catch {
      // Invalid data, start fresh
      return initialSelections;
    }
  });

  // Save to localStorage whenever selections change
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Only save if there are actual selections
    const hasSelections = Object.values(selections.agreements).some(
      (v) => v !== undefined,
    );

    if (hasSelections) {
      const data: StoredData = {
        version: STORAGE_VERSION,
        timestamp: Date.now(),
        selections,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // localStorage might be full or disabled
      }
    }
  }, [selections]);

  // Wrapper to update selections (supports function updater pattern like useState)
  const setSelections = useCallback(
    (
      newSelections:
        | UserSelections
        | ((prev: UserSelections) => UserSelections),
    ) => {
      if (typeof newSelections === "function") {
        setSelectionsState(newSelections);
      } else {
        setSelectionsState(newSelections);
      }
    },
    [],
  );

  // Clear saved selections
  const clearSelections = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
    }
    setSelectionsState({ agreements: {}, weights: {} });
  }, []);

  return [selections, setSelections, clearSelections];
}
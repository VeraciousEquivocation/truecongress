/**
 * Unit tests for the Scoring Engine
 *
 * Tests cover all scoring scenarios including edge cases
 * to ensure deterministic and correct behavior.
 */

import { describe, it, expect } from "vitest";
import { scoreDataset } from "./engine";
import type { Dataset, UserSelections, Representative, Bill } from "~/types/dataset";

// =============================================================================
// Test Helpers
// =============================================================================

function createBill(id: string, defaultWeight = 1): Bill {
  return { id, name: id, defaultWeight };
}

function createRep(id: string, name: string, party: "D" | "R" | "I" = "D"): Representative {
  return { id, name, party };
}

function createDataset(
  bills: Bill[],
  representatives: Representative[],
  votes: Record<string, Record<string, 1 | 0 | null>>
): Dataset {
  return { bills, representatives, votes };
}

function createSelections(
  agreements: Record<string, boolean | undefined>,
  weights: Record<string, number> = {}
): UserSelections {
  return { agreements, weights };
}

// =============================================================================
// Basic Scoring Tests
// =============================================================================

describe("scoreDataset", () => {
  describe("perfect alignment", () => {
    it("returns 100% when rep votes match all user preferences", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 0 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({
        "bill-1": true, // User agrees with Aye, rep voted Aye
        "bill-2": false, // User disagrees (wants Nay), rep voted Nay
      });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].score).toBe(100);
      expect(result.scoredReps[0].points).toBe(2);
      expect(result.scoredReps[0].maxPoints).toBe(2);
      expect(result.scoredReps[0].errorCount).toBe(0);
    });
  });

  describe("zero alignment", () => {
    it("returns 0% when rep votes oppose all user preferences", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 0 as const, "bill-2": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({
        "bill-1": true, // User agrees with Aye, but rep voted Nay
        "bill-2": false, // User disagrees (wants Nay), but rep voted Aye
      });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].score).toBe(0);
      expect(result.scoredReps[0].points).toBe(0);
      expect(result.scoredReps[0].maxPoints).toBe(2);
    });
  });

  describe("partial alignment", () => {
    it("returns 50% when half the votes match", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({
        "bill-1": true, // Match
        "bill-2": false, // No match
      });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].score).toBe(50);
      expect(result.scoredReps[0].points).toBe(1);
      expect(result.scoredReps[0].maxPoints).toBe(2);
    });

    it("returns 66.67% when 2 of 3 votes match", () => {
      const bills = [createBill("bill-1"), createBill("bill-2"), createBill("bill-3")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 0 as const, "bill-3": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({
        "bill-1": true, // Match
        "bill-2": false, // Match
        "bill-3": false, // No match
      });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].score).toBe(66.67);
      expect(result.scoredReps[0].points).toBe(2);
      expect(result.scoredReps[0].maxPoints).toBe(3);
    });
  });

  describe("weight multiplication", () => {
    it("applies weights correctly to matching votes", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 0 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      // bill-1 has weight 3, bill-2 has weight 1
      const selections = createSelections(
        { "bill-1": true, "bill-2": true },
        { "bill-1": 3, "bill-2": 1 }
      );

      const result = scoreDataset(dataset, selections);

      // bill-1 matches (3 points), bill-2 doesn't (0 points)
      // Total: 3/4 = 75%
      expect(result.scoredReps[0].score).toBe(75);
      expect(result.scoredReps[0].points).toBe(3);
      expect(result.scoredReps[0].maxPoints).toBe(4);
    });

    it("uses default weight of 1 when not specified", () => {
      const bills = [createBill("bill-1", 1), createBill("bill-2", 1)];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections(
        { "bill-1": true, "bill-2": true },
        {} // No weights specified
      );

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].maxPoints).toBe(2); // Default weights of 1 each
    });
  });

  describe("missing votes", () => {
    it("increases errorCount for null votes", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": null },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true, "bill-2": true });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].errorCount).toBe(1);
      expect(result.scoredReps[0].billScores["bill-2"]).toBeNull();
    });

    it("does not count missing votes toward score", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": null },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true, "bill-2": true });

      const result = scoreDataset(dataset, selections);

      // Only bill-1 counts: 1/1 = 100%
      expect(result.scoredReps[0].score).toBe(100);
      expect(result.scoredReps[0].points).toBe(1);
      expect(result.scoredReps[0].maxPoints).toBe(1);
    });
  });

  describe("empty selections", () => {
    it("returns 0 scores when no bills are selected", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice"), createRep("rep-2", "Bob")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 1 as const },
        "rep-2": { "bill-1": 0 as const, "bill-2": 0 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({
        "bill-1": undefined,
        "bill-2": undefined,
      });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].score).toBe(0);
      expect(result.scoredReps[1].score).toBe(0);
      expect(result.scoredReps[0].maxPoints).toBe(0);
      expect(result.metadata.selectedBills).toBe(0);
    });
  });

  describe("deterministic sorting", () => {
    it("sorts by score descending", () => {
      const bills = [createBill("bill-1")];
      const reps = [
        createRep("rep-1", "Alice"),
        createRep("rep-2", "Bob"),
        createRep("rep-3", "Carol"),
      ];
      const votes = {
        "rep-1": { "bill-1": 0 as const }, // No match
        "rep-2": { "bill-1": 1 as const }, // Match
        "rep-3": { "bill-1": 0 as const }, // No match
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].representative.name).toBe("Bob"); // 100%
      // Alice and Carol tied at 0%, sorted by name
      expect(result.scoredReps[1].representative.name).toBe("Alice");
      expect(result.scoredReps[2].representative.name).toBe("Carol");
    });

    it("sorts by name ascending when scores are equal", () => {
      const bills = [createBill("bill-1")];
      const reps = [
        createRep("rep-1", "Zoe"),
        createRep("rep-2", "Alice"),
        createRep("rep-3", "Mike"),
      ];
      const votes = {
        "rep-1": { "bill-1": 1 as const },
        "rep-2": { "bill-1": 1 as const },
        "rep-3": { "bill-1": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true });

      const result = scoreDataset(dataset, selections);

      // All have 100%, should be sorted alphabetically
      expect(result.scoredReps[0].representative.name).toBe("Alice");
      expect(result.scoredReps[1].representative.name).toBe("Mike");
      expect(result.scoredReps[2].representative.name).toBe("Zoe");
    });
  });

  describe("party averages", () => {
    it("calculates correct averages per party", () => {
      const bills = [createBill("bill-1")];
      const reps = [
        createRep("rep-1", "Alice", "D"),
        createRep("rep-2", "Bob", "D"),
        createRep("rep-3", "Carol", "R"),
        createRep("rep-4", "Dan", "R"),
      ];
      const votes = {
        "rep-1": { "bill-1": 1 as const }, // D: 100%
        "rep-2": { "bill-1": 0 as const }, // D: 0%
        "rep-3": { "bill-1": 1 as const }, // R: 100%
        "rep-4": { "bill-1": 1 as const }, // R: 100%
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true });

      const result = scoreDataset(dataset, selections);

      expect(result.partyAverages["D"]).toBe(50); // (100 + 0) / 2
      expect(result.partyAverages["R"]).toBe(100); // (100 + 100) / 2
    });

    it("handles Independent party correctly", () => {
      const bills = [createBill("bill-1")];
      const reps = [
        createRep("rep-1", "Alice", "D"),
        createRep("rep-2", "Bernie", "I"),
      ];
      const votes = {
        "rep-1": { "bill-1": 1 as const },
        "rep-2": { "bill-1": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true });

      const result = scoreDataset(dataset, selections);

      expect(result.partyAverages["I"]).toBe(100);
    });
  });

  describe("edge cases", () => {
    it("handles representative with no votes at all", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes: Record<string, Record<string, 1 | 0 | null>> = {
        "rep-1": {}, // No votes recorded
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true, "bill-2": true });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].score).toBe(0);
      expect(result.scoredReps[0].errorCount).toBe(2);
      expect(result.scoredReps[0].maxPoints).toBe(0);
    });

    it("handles all weights being 0", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections(
        { "bill-1": true, "bill-2": true },
        { "bill-1": 0, "bill-2": 0 }
      );

      const result = scoreDataset(dataset, selections);

      // With 0 weights, maxPoints is 0, so score should be 0 (avoid division by zero)
      expect(result.scoredReps[0].score).toBe(0);
      expect(result.scoredReps[0].maxPoints).toBe(0);
    });

    it("handles missing representative in votes object", () => {
      const bills = [createBill("bill-1")];
      const reps = [createRep("rep-1", "Alice")];
      const votes: Record<string, Record<string, 1 | 0 | null>> = {};
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].score).toBe(0);
      expect(result.scoredReps[0].errorCount).toBe(1);
    });
  });

  describe("metadata", () => {
    it("correctly counts total bills", () => {
      const bills = [createBill("bill-1"), createBill("bill-2"), createBill("bill-3")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 1 as const, "bill-3": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true, "bill-2": undefined });

      const result = scoreDataset(dataset, selections);

      expect(result.metadata.totalBills).toBe(3);
    });

    it("correctly counts selected bills", () => {
      const bills = [createBill("bill-1"), createBill("bill-2"), createBill("bill-3")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 1 as const, "bill-3": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({
        "bill-1": true,
        "bill-2": false,
        "bill-3": undefined,
      });

      const result = scoreDataset(dataset, selections);

      expect(result.metadata.selectedBills).toBe(2);
    });

    it("correctly calculates total weight", () => {
      const bills = [createBill("bill-1"), createBill("bill-2"), createBill("bill-3")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 1 as const, "bill-3": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections(
        { "bill-1": true, "bill-2": true, "bill-3": undefined },
        { "bill-1": 2, "bill-2": 3, "bill-3": 5 }
      );

      const result = scoreDataset(dataset, selections);

      // Only bill-1 (2) and bill-2 (3) are selected
      expect(result.metadata.totalWeight).toBe(5);
    });
  });

  describe("bill scores breakdown", () => {
    it("correctly tracks individual bill matches", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 0 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections(
        { "bill-1": true, "bill-2": true },
        { "bill-1": 2, "bill-2": 3 }
      );

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].billScores["bill-1"]).toEqual({ match: true, weight: 2 });
      expect(result.scoredReps[0].billScores["bill-2"]).toEqual({ match: false, weight: 3 });
    });

    it("returns null for bills user didn't select", () => {
      const bills = [createBill("bill-1"), createBill("bill-2")];
      const reps = [createRep("rep-1", "Alice")];
      const votes = {
        "rep-1": { "bill-1": 1 as const, "bill-2": 1 as const },
      };
      const dataset = createDataset(bills, reps, votes);
      const selections = createSelections({ "bill-1": true, "bill-2": undefined });

      const result = scoreDataset(dataset, selections);

      expect(result.scoredReps[0].billScores["bill-1"]).toEqual({ match: true, weight: 1 });
      // bill-2 not in billScores since user didn't select it
      expect(result.scoredReps[0].billScores["bill-2"]).toBeUndefined();
    });
  });
});

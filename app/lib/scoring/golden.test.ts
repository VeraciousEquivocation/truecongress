/**
 * Golden Fixture Tests for the Scoring Engine
 *
 * These tests use the mock data from mock-data.ts to verify
 * deterministic output against pre-calculated expected values.
 */

import { describe, it, expect } from "vitest";
import { scoreDataset } from "./engine";
import { MOCK_DATASET, MOCK_SELECTIONS } from "~/lib/mock-data";
import type { UserSelections } from "~/types/dataset";

describe("Golden Fixture Tests", () => {
  describe("with MOCK_DATASET and MOCK_SELECTIONS", () => {
    /**
     * Pre-calculated expected results based on MOCK_SELECTIONS:
     *
     * Selected bills with user preferences:
     * - HR-1: agree=true, weight=2 (user wants Aye)
     * - S-42: agree=true, weight=1 (user wants Aye)
     * - HR-3684: agree=true, weight=1 (user wants Aye)
     * - S-1260: agree=true, weight=1 (user wants Aye)
     * - HR-1319: SKIPPED (undefined)
     * - S-2747: agree=false, weight=1 (user wants Nay)
     * - HR-5376: agree=true, weight=3 (user wants Aye)
     * - S-3373: agree=true, weight=1 (user wants Aye)
     *
     * Total weight of selected bills: 2+1+1+1+1+3+1 = 10
     * Total selected bills: 7
     */

    it("calculates correct metadata", () => {
      const result = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);

      expect(result.metadata.totalBills).toBe(8);
      expect(result.metadata.selectedBills).toBe(7);
      expect(result.metadata.totalWeight).toBe(10);
    });

    it("scores Chuck Schumer correctly", () => {
      /**
       * Chuck Schumer votes: HR-1=1, S-42=1, HR-3684=1, S-1260=1, HR-1319=1, S-2747=1, HR-5376=1, S-3373=1
       *
       * Against user selections (excluding HR-1319):
       * - HR-1: user=true, vote=1 -> MATCH (weight 2)
       * - S-42: user=true, vote=1 -> MATCH (weight 1)
       * - HR-3684: user=true, vote=1 -> MATCH (weight 1)
       * - S-1260: user=true, vote=1 -> MATCH (weight 1)
       * - S-2747: user=false, vote=1 -> NO MATCH (weight 1) - user wants Nay but rep voted Aye
       * - HR-5376: user=true, vote=1 -> MATCH (weight 3)
       * - S-3373: user=true, vote=1 -> MATCH (weight 1)
       *
       * Points: 2+1+1+1+0+3+1 = 9
       * MaxPoints: 10
       * Score: 9/10 = 90%
       */
      const result = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);
      const schumer = result.scoredReps.find((r) => r.representative.id === "sen-schumer");

      expect(schumer).toBeDefined();
      expect(schumer!.points).toBe(9);
      expect(schumer!.maxPoints).toBe(10);
      expect(schumer!.score).toBe(90);
      expect(schumer!.errorCount).toBe(0);
    });

    it("scores Ted Cruz correctly (lowest expected)", () => {
      /**
       * Ted Cruz votes: HR-1=0, S-42=0, HR-3684=0, S-1260=0, HR-1319=0, S-2747=1, HR-5376=0, S-3373=null
       *
       * Against user selections (excluding HR-1319):
       * - HR-1: user=true, vote=0 -> NO MATCH (weight 2)
       * - S-42: user=true, vote=0 -> NO MATCH (weight 1)
       * - HR-3684: user=true, vote=0 -> NO MATCH (weight 1)
       * - S-1260: user=true, vote=0 -> NO MATCH (weight 1)
       * - S-2747: user=false, vote=1 -> NO MATCH (weight 1) - user wants Nay but rep voted Aye
       * - HR-5376: user=true, vote=0 -> NO MATCH (weight 3)
       * - S-3373: user=true, vote=null -> MISSING (errorCount)
       *
       * Points: 0
       * MaxPoints: 2+1+1+1+1+3 = 9 (S-3373 excluded due to null)
       * Score: 0/9 = 0%
       * errorCount: 1
       */
      const result = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);
      const cruz = result.scoredReps.find((r) => r.representative.id === "sen-cruz");

      expect(cruz).toBeDefined();
      expect(cruz!.points).toBe(0);
      expect(cruz!.maxPoints).toBe(9);
      expect(cruz!.score).toBe(0);
      expect(cruz!.errorCount).toBe(1);
    });

    it("scores Patty Murray correctly (has null vote)", () => {
      /**
       * Patty Murray votes: HR-1=1, S-42=1, HR-3684=1, S-1260=1, HR-1319=1, S-2747=null, HR-5376=1, S-3373=1
       *
       * Against user selections (excluding HR-1319):
       * - HR-1: user=true, vote=1 -> MATCH (weight 2)
       * - S-42: user=true, vote=1 -> MATCH (weight 1)
       * - HR-3684: user=true, vote=1 -> MATCH (weight 1)
       * - S-1260: user=true, vote=1 -> MATCH (weight 1)
       * - S-2747: user=false, vote=null -> MISSING (errorCount)
       * - HR-5376: user=true, vote=1 -> MATCH (weight 3)
       * - S-3373: user=true, vote=1 -> MATCH (weight 1)
       *
       * Points: 2+1+1+1+3+1 = 9
       * MaxPoints: 2+1+1+1+3+1 = 9 (S-2747 excluded due to null)
       * Score: 9/9 = 100%
       * errorCount: 1
       */
      const result = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);
      const murray = result.scoredReps.find((r) => r.representative.id === "sen-murray");

      expect(murray).toBeDefined();
      expect(murray!.points).toBe(9);
      expect(murray!.maxPoints).toBe(9);
      expect(murray!.score).toBe(100);
      expect(murray!.errorCount).toBe(1);
    });

    it("scores Joe Manchin correctly (moderate voting pattern)", () => {
      /**
       * Joe Manchin votes: HR-1=1, S-42=1, HR-3684=1, S-1260=1, HR-1319=1, S-2747=1, HR-5376=0, S-3373=1
       *
       * Against user selections (excluding HR-1319):
       * - HR-1: user=true, vote=1 -> MATCH (weight 2)
       * - S-42: user=true, vote=1 -> MATCH (weight 1)
       * - HR-3684: user=true, vote=1 -> MATCH (weight 1)
       * - S-1260: user=true, vote=1 -> MATCH (weight 1)
       * - S-2747: user=false, vote=1 -> NO MATCH (weight 1)
       * - HR-5376: user=true, vote=0 -> NO MATCH (weight 3)
       * - S-3373: user=true, vote=1 -> MATCH (weight 1)
       *
       * Points: 2+1+1+1+0+0+1 = 6
       * MaxPoints: 10
       * Score: 6/10 = 60%
       */
      const result = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);
      const manchin = result.scoredReps.find((r) => r.representative.id === "sen-manchin");

      expect(manchin).toBeDefined();
      expect(manchin!.points).toBe(6);
      expect(manchin!.maxPoints).toBe(10);
      expect(manchin!.score).toBe(60);
      expect(manchin!.errorCount).toBe(0);
    });

    it("returns results sorted by score descending, then name ascending", () => {
      const result = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);

      // Verify sorting
      for (let i = 1; i < result.scoredReps.length; i++) {
        const prev = result.scoredReps[i - 1];
        const curr = result.scoredReps[i];

        if (prev.score === curr.score) {
          // Same score: should be sorted by name ascending
          expect(prev.representative.name.localeCompare(curr.representative.name)).toBeLessThanOrEqual(0);
        } else {
          // Different scores: should be descending
          expect(prev.score).toBeGreaterThan(curr.score);
        }
      }
    });

    it("has correct party averages", () => {
      const result = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);

      // Calculate expected averages manually
      const dems = result.scoredReps.filter((r) => r.representative.party === "D");
      const reps = result.scoredReps.filter((r) => r.representative.party === "R");
      const inds = result.scoredReps.filter((r) => r.representative.party === "I");

      const demAvg = dems.reduce((sum, r) => sum + r.score, 0) / dems.length;
      const repAvg = reps.reduce((sum, r) => sum + r.score, 0) / reps.length;
      const indAvg = inds.reduce((sum, r) => sum + r.score, 0) / inds.length;

      expect(result.partyAverages["D"]).toBe(Math.round(demAvg * 100) / 100);
      expect(result.partyAverages["R"]).toBe(Math.round(repAvg * 100) / 100);
      expect(result.partyAverages["I"]).toBe(Math.round(indAvg * 100) / 100);
    });

    it("includes all 20 representatives in results", () => {
      const result = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);
      expect(result.scoredReps.length).toBe(20);
    });

    it("produces deterministic output on repeated calls", () => {
      const result1 = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);
      const result2 = scoreDataset(MOCK_DATASET, MOCK_SELECTIONS);

      // Check all scores match
      for (let i = 0; i < result1.scoredReps.length; i++) {
        expect(result1.scoredReps[i].representative.id).toBe(result2.scoredReps[i].representative.id);
        expect(result1.scoredReps[i].score).toBe(result2.scoredReps[i].score);
      }

      // Check party averages match
      expect(result1.partyAverages).toEqual(result2.partyAverages);

      // Check metadata matches
      expect(result1.metadata).toEqual(result2.metadata);
    });
  });

  describe("edge case fixtures", () => {
    it("handles all bills skipped", () => {
      const emptySelections: UserSelections = {
        agreements: {
          "HR-1": undefined,
          "S-42": undefined,
          "HR-3684": undefined,
          "S-1260": undefined,
          "HR-1319": undefined,
          "S-2747": undefined,
          "HR-5376": undefined,
          "S-3373": undefined,
        },
        weights: {},
      };

      const result = scoreDataset(MOCK_DATASET, emptySelections);

      // All reps should have 0 score
      for (const scored of result.scoredReps) {
        expect(scored.score).toBe(0);
        expect(scored.maxPoints).toBe(0);
      }

      expect(result.metadata.selectedBills).toBe(0);
      expect(result.metadata.totalWeight).toBe(0);
    });

    it("handles single bill selection", () => {
      const singleSelection: UserSelections = {
        agreements: {
          "HR-1": true, // Only this selected
          "S-42": undefined,
          "HR-3684": undefined,
          "S-1260": undefined,
          "HR-1319": undefined,
          "S-2747": undefined,
          "HR-5376": undefined,
          "S-3373": undefined,
        },
        weights: {
          "HR-1": 1,
        },
      };

      const result = scoreDataset(MOCK_DATASET, singleSelection);

      expect(result.metadata.selectedBills).toBe(1);
      expect(result.metadata.totalWeight).toBe(1);

      // Democrats voted Aye (1) on HR-1, should get 100%
      const schumer = result.scoredReps.find((r) => r.representative.id === "sen-schumer");
      expect(schumer!.score).toBe(100);

      // Republicans voted Nay (0) on HR-1, should get 0%
      const mcconnell = result.scoredReps.find((r) => r.representative.id === "sen-mcconnell");
      expect(mcconnell!.score).toBe(0);
    });

    it("handles opposite user preferences (disagree with everything)", () => {
      const oppositeSelections: UserSelections = {
        agreements: {
          "HR-1": false, // User disagrees (prefers Nay)
          "S-42": false,
          "HR-3684": false,
          "S-1260": false,
          "HR-1319": undefined, // Still skip one
          "S-2747": true, // User agrees (prefers Aye on defense)
          "HR-5376": false,
          "S-3373": false,
        },
        weights: {
          "HR-1": 1,
          "S-42": 1,
          "HR-3684": 1,
          "S-1260": 1,
          "S-2747": 1,
          "HR-5376": 1,
          "S-3373": 1,
        },
      };

      const result = scoreDataset(MOCK_DATASET, oppositeSelections);

      // With opposite preferences, Republicans should score higher
      // McConnell votes: HR-1=0 (match), S-42=0 (match), HR-3684=0 (match),
      // S-1260=1 (no match), S-2747=1 (match), HR-5376=0 (match), S-3373=1 (no match)
      // Points: 5, MaxPoints: 7, Score: ~71.43%
      const mcconnell = result.scoredReps.find((r) => r.representative.id === "sen-mcconnell");
      expect(mcconnell!.points).toBe(5);
      expect(mcconnell!.score).toBe(71.43);

      // Schumer votes all Aye (1), with user wanting Nay on most
      // HR-1=1 (no match), S-42=1 (no match), HR-3684=1 (no match),
      // S-1260=1 (no match), S-2747=1 (match), HR-5376=1 (no match), S-3373=1 (no match)
      // Points: 1, MaxPoints: 7, Score: ~14.29%
      const schumer = result.scoredReps.find((r) => r.representative.id === "sen-schumer");
      expect(schumer!.points).toBe(1);
      expect(schumer!.score).toBe(14.29);
    });
  });
});

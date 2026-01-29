import { describe, it, expect } from "vitest";
import { selectionsToParams } from "./serialize";
import { paramsToSelections } from "./deserialize";
import type { Bill, UserSelections } from "~/types/dataset";

// Test bills for validation
const testBills: Bill[] = [
  { id: "HR-1", name: "H.R. 1", title: "Test Bill 1", defaultWeight: 1 },
  { id: "S-42", name: "S. 42", title: "Test Bill 2", defaultWeight: 1 },
  { id: "HR-3684", name: "H.R. 3684", title: "Test Bill 3", defaultWeight: 1 },
];

describe("URL serialization", () => {
  describe("selectionsToParams", () => {
    it("serializes agree with default weight", () => {
      const selections: UserSelections = {
        agreements: { "HR-1": true },
        weights: { "HR-1": 1 },
      };

      const params = selectionsToParams(selections);
      expect(params.get("HR-1")).toBe("y");
    });

    it("serializes disagree with default weight", () => {
      const selections: UserSelections = {
        agreements: { "HR-1": false },
        weights: { "HR-1": 1 },
      };

      const params = selectionsToParams(selections);
      expect(params.get("HR-1")).toBe("n");
    });

    it("serializes agree with custom weight", () => {
      const selections: UserSelections = {
        agreements: { "HR-1": true },
        weights: { "HR-1": 3 },
      };

      const params = selectionsToParams(selections);
      expect(params.get("HR-1")).toBe("y:3");
    });

    it("serializes disagree with custom weight", () => {
      const selections: UserSelections = {
        agreements: { "S-42": false },
        weights: { "S-42": 5 },
      };

      const params = selectionsToParams(selections);
      expect(params.get("S-42")).toBe("n:5");
    });

    it("omits undefined (skipped) bills", () => {
      const selections: UserSelections = {
        agreements: { "HR-1": true, "S-42": undefined, "HR-3684": false },
        weights: { "HR-1": 1, "S-42": 1, "HR-3684": 1 },
      };

      const params = selectionsToParams(selections);
      expect(params.get("HR-1")).toBe("y");
      expect(params.get("S-42")).toBeNull();
      expect(params.get("HR-3684")).toBe("n");
    });

    it("returns empty params for empty selections", () => {
      const selections: UserSelections = {
        agreements: {},
        weights: {},
      };

      const params = selectionsToParams(selections);
      expect(params.toString()).toBe("");
    });

    it("returns empty params for all undefined agreements", () => {
      const selections: UserSelections = {
        agreements: { "HR-1": undefined, "S-42": undefined },
        weights: { "HR-1": 1, "S-42": 1 },
      };

      const params = selectionsToParams(selections);
      expect(params.toString()).toBe("");
    });
  });

  describe("paramsToSelections", () => {
    it("parses agree with default weight", () => {
      const params = new URLSearchParams("HR-1=y");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["HR-1"]).toBe(true);
      expect(selections.weights["HR-1"]).toBe(1);
    });

    it("parses disagree with default weight", () => {
      const params = new URLSearchParams("HR-1=n");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["HR-1"]).toBe(false);
      expect(selections.weights["HR-1"]).toBe(1);
    });

    it("parses agree with custom weight", () => {
      const params = new URLSearchParams("HR-1=y:3");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["HR-1"]).toBe(true);
      expect(selections.weights["HR-1"]).toBe(3);
    });

    it("parses disagree with custom weight", () => {
      const params = new URLSearchParams("S-42=n:7");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["S-42"]).toBe(false);
      expect(selections.weights["S-42"]).toBe(7);
    });

    it("ignores unknown bill IDs", () => {
      const params = new URLSearchParams("UNKNOWN-BILL=y:5&HR-1=n");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["UNKNOWN-BILL"]).toBeUndefined();
      expect(selections.agreements["HR-1"]).toBe(false);
    });

    it("clamps weight below minimum to 1", () => {
      const params = new URLSearchParams("HR-1=y:0");
      const selections = paramsToSelections(params, testBills);

      expect(selections.weights["HR-1"]).toBe(1);
    });

    it("clamps weight above maximum to 10", () => {
      const params = new URLSearchParams("HR-1=y:100");
      const selections = paramsToSelections(params, testBills);

      expect(selections.weights["HR-1"]).toBe(10);
    });

    it("clamps negative weight to 1", () => {
      const params = new URLSearchParams("HR-1=y:-5");
      const selections = paramsToSelections(params, testBills);

      expect(selections.weights["HR-1"]).toBe(1);
    });

    it("ignores invalid agreement values", () => {
      const params = new URLSearchParams("HR-1=x&S-42=yes&HR-3684=y");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["HR-1"]).toBeUndefined();
      expect(selections.agreements["S-42"]).toBeUndefined();
      expect(selections.agreements["HR-3684"]).toBe(true);
    });

    it("ignores malformed weight values", () => {
      const params = new URLSearchParams("HR-1=y:abc");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["HR-1"]).toBeUndefined();
    });

    it("ignores values with too many colons", () => {
      const params = new URLSearchParams("HR-1=y:3:extra");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["HR-1"]).toBeUndefined();
    });

    it("returns defaults for empty params", () => {
      const params = new URLSearchParams("");
      const selections = paramsToSelections(params, testBills);

      for (const bill of testBills) {
        expect(selections.agreements[bill.id]).toBeUndefined();
        expect(selections.weights[bill.id]).toBe(bill.defaultWeight);
      }
    });

    it("handles case-insensitive agreement values", () => {
      const params = new URLSearchParams("HR-1=Y&S-42=N");
      const selections = paramsToSelections(params, testBills);

      expect(selections.agreements["HR-1"]).toBe(true);
      expect(selections.agreements["S-42"]).toBe(false);
    });
  });

  describe("round-trip tests", () => {
    it("round-trips selections with agree and default weight", () => {
      const original: UserSelections = {
        agreements: { "HR-1": true, "S-42": undefined, "HR-3684": false },
        weights: { "HR-1": 1, "S-42": 1, "HR-3684": 1 },
      };

      const params = selectionsToParams(original);
      const result = paramsToSelections(params, testBills);

      expect(result.agreements["HR-1"]).toBe(true);
      expect(result.agreements["S-42"]).toBeUndefined();
      expect(result.agreements["HR-3684"]).toBe(false);
    });

    it("round-trips selections with custom weights", () => {
      const original: UserSelections = {
        agreements: { "HR-1": true, "S-42": false },
        weights: { "HR-1": 5, "S-42": 8 },
      };

      const params = selectionsToParams(original);
      const result = paramsToSelections(params, testBills);

      expect(result.agreements["HR-1"]).toBe(true);
      expect(result.weights["HR-1"]).toBe(5);
      expect(result.agreements["S-42"]).toBe(false);
      expect(result.weights["S-42"]).toBe(8);
    });

    it("round-trips empty selections", () => {
      const original: UserSelections = {
        agreements: {},
        weights: {},
      };

      const params = selectionsToParams(original);
      const result = paramsToSelections(params, testBills);

      // All should be undefined after round-trip
      for (const bill of testBills) {
        expect(result.agreements[bill.id]).toBeUndefined();
      }
    });

    it("round-trips all agreement states", () => {
      const original: UserSelections = {
        agreements: { "HR-1": true, "S-42": false, "HR-3684": undefined },
        weights: { "HR-1": 3, "S-42": 7, "HR-3684": 1 },
      };

      const params = selectionsToParams(original);
      const result = paramsToSelections(params, testBills);

      expect(result.agreements["HR-1"]).toBe(true);
      expect(result.weights["HR-1"]).toBe(3);
      expect(result.agreements["S-42"]).toBe(false);
      expect(result.weights["S-42"]).toBe(7);
      expect(result.agreements["HR-3684"]).toBeUndefined();
    });

    it("round-trips max weight correctly", () => {
      const original: UserSelections = {
        agreements: { "HR-1": true },
        weights: { "HR-1": 10 },
      };

      const params = selectionsToParams(original);
      const result = paramsToSelections(params, testBills);

      expect(result.weights["HR-1"]).toBe(10);
    });
  });
});

import { describe, it, expect } from "vitest";
import { generateBillId } from "./normalize.server";

describe("generateBillId", () => {
  describe("H.R. bills (House Resolutions)", () => {
    it('normalizes "H.R. 1" to "HR-1"', () => {
      expect(generateBillId("H.R. 1")).toBe("HR-1");
    });

    it('normalizes "H. R. 1" (extra space) to "HR-1"', () => {
      expect(generateBillId("H. R. 1")).toBe("HR-1");
    });

    it('normalizes "HR 1" (no periods) to "HR-1"', () => {
      expect(generateBillId("HR 1")).toBe("HR-1");
    });

    it('normalizes "HR1" (no space) to "HR-1"', () => {
      expect(generateBillId("HR1")).toBe("HR-1");
    });

    it('normalizes "H.R.1" (no space after period) to "HR-1"', () => {
      expect(generateBillId("H.R.1")).toBe("HR-1");
    });

    it("handles larger bill numbers", () => {
      expect(generateBillId("H.R. 7006")).toBe("HR-7006");
      expect(generateBillId("H. R. 7006")).toBe("HR-7006");
      expect(generateBillId("HR7006")).toBe("HR-7006");
      expect(generateBillId("HR 7006")).toBe("HR-7006");
    });

    it("handles bill number 2262", () => {
      expect(generateBillId("H.R.2262")).toBe("HR-2262");
      expect(generateBillId("H.R. 2262")).toBe("HR-2262");
      expect(generateBillId("HR2262")).toBe("HR-2262");
    });
  });

  describe("H.Res. bills (House Simple Resolutions)", () => {
    it('normalizes "H.Res. 488" to "HRES-488"', () => {
      expect(generateBillId("H.Res. 488")).toBe("HRES-488");
    });

    it('normalizes "H Res 488" to "HRES-488"', () => {
      expect(generateBillId("H Res 488")).toBe("HRES-488");
    });

    it('normalizes "HRes488" to "HRES-488"', () => {
      expect(generateBillId("HRes488")).toBe("HRES-488");
    });

    it('normalizes "HRes 488" to "HRES-488"', () => {
      expect(generateBillId("HRes 488")).toBe("HRES-488");
    });

    it('normalizes "HRES488" to "HRES-488"', () => {
      expect(generateBillId("HRES488")).toBe("HRES-488");
    });
  });

  describe("S. bills (Senate)", () => {
    it('normalizes "S. 42" to "S-42"', () => {
      expect(generateBillId("S. 42")).toBe("S-42");
    });

    it('normalizes "S 42" to "S-42"', () => {
      expect(generateBillId("S 42")).toBe("S-42");
    });

    it('normalizes "S42" to "S-42"', () => {
      expect(generateBillId("S42")).toBe("S-42");
    });

    it('normalizes "S.42" (no space) to "S-42"', () => {
      expect(generateBillId("S.42")).toBe("S-42");
    });
  });

  describe("S.Res. bills (Senate Resolutions)", () => {
    it('normalizes "S.Res. 123" to "SRES-123"', () => {
      expect(generateBillId("S.Res. 123")).toBe("SRES-123");
    });

    it('normalizes "S Res 123" to "SRES-123"', () => {
      expect(generateBillId("S Res 123")).toBe("SRES-123");
    });

    it('normalizes "SRes123" to "SRES-123"', () => {
      expect(generateBillId("SRes123")).toBe("SRES-123");
    });

    it('normalizes "SRES123" to "SRES-123"', () => {
      expect(generateBillId("SRES123")).toBe("SRES-123");
    });
  });

  describe("edge cases", () => {
    it("handles leading and trailing whitespace", () => {
      expect(generateBillId("  H.R. 1  ")).toBe("HR-1");
      expect(generateBillId("\tS. 42\n")).toBe("S-42");
    });

    it("handles lowercase input", () => {
      expect(generateBillId("h.r. 1")).toBe("HR-1");
      expect(generateBillId("s. 42")).toBe("S-42");
      expect(generateBillId("h.res. 488")).toBe("HRES-488");
    });

    it("handles mixed case input", () => {
      expect(generateBillId("H.r. 1")).toBe("HR-1");
      expect(generateBillId("h.R. 1")).toBe("HR-1");
    });

    it("handles multiple spaces", () => {
      expect(generateBillId("H.R.  1")).toBe("HR-1");
      expect(generateBillId("HR   7006")).toBe("HR-7006");
    });
  });

  describe("consistency between Front sheet and Ratings sheet formats", () => {
    // These test cases reflect the actual mismatch scenarios from the logs
    it('Front: "H.Res. 488" and Ratings: "HRES 488" produce same ID', () => {
      expect(generateBillId("H.Res. 488")).toBe(generateBillId("HRES 488"));
    });

    it('Front: "H.R. 7006" and Ratings: "H. R. 7006" produce same ID', () => {
      expect(generateBillId("H.R. 7006")).toBe(generateBillId("H. R. 7006"));
    });

    it('Front: "H.R. 2262" and Ratings: "H.R.2262" produce same ID', () => {
      expect(generateBillId("H.R. 2262")).toBe(generateBillId("H.R.2262"));
    });
  });
});

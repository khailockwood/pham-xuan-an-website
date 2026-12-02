import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { fold, matchPassages, queryWords, type SearchIndex } from "./passage-search";

describe("fold", () => {
  it("drops case and Vietnamese diacritics, including đ", () => {
    expect(fold("Ngô Đình Diệm")).toBe("ngo dinh diem");
    expect(fold("Phạm Xuân Ẩn")).toBe("pham xuan an");
  });
  it("keeps the original length, so highlights line up", () => {
    for (const s of ["Phạm Xuân Ẩn", "Trần Kim Tuyến", "Huế", "plain"]) expect(fold(s)).toHaveLength(s.length);
  });
});

describe("matchPassages", () => {
  const passages = [
    { t: 0, h: "Labor Unions", p: "We talked about Trần Kim Tuyến at length.", s: "", k: "" },
    { t: 590, h: "Huế", p: "", s: "The city of Huế in 1954.", k: "Hue; Huế" },
  ];
  it("finds a passage by an accent-free query and quotes the original text", () => {
    const [hit] = matchPassages(passages, queryWords("tran kim tuyen"));
    expect(hit.time).toBe(0);
    expect(hit.snippet?.match).toBe("Trần");
    expect(hit.snippet?.field).toBe("p");
  });
  it("needs every word in the same passage", () => {
    expect(matchPassages(passages, queryWords("tuyen hue"))).toHaveLength(0);
  });
  it("returns nothing for an empty query", () => {
    expect(matchPassages(passages, [])).toEqual([]);
  });
});

describe("the committed search file", () => {
  const path = "public/ohms-search.json";
  it("exists and has one entry per indexed passage", () => {
    expect(existsSync(path)).toBe(true);
    const idx = JSON.parse(readFileSync(path, "utf8")) as SearchIndex;
    const total = Object.values(idx).reduce((n, list) => n + list.length, 0);
    expect(total).toBe(113);
    expect(matchPassages(idx["/ohms/interview36980.xml"], queryWords("ngo dinh can")).length).toBeGreaterThan(0);
  });
});

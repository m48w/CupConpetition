import { expect, test } from "vitest";
import { DEFAULT_HOME_CONTENT, HomeContentError, pickText, validateHomeSection } from "./content";

test("ミャンマー語が空なら英語を出す", () => {
  expect(pickText({ en: "Final", my: "" }, "my")).toBe("Final");
  expect(pickText({ en: "Final", my: "ဗိုလ်လုပွဲ" }, "my")).toBe("ဗိုလ်လုပွဲ");
  expect(pickText({ en: "Final", my: "ဗိုလ်လုပွဲ" }, "en")).toBe("Final");
});

test("最初の値はそのまま正しい形", () => {
  for (const section of ["matchRules", "info"] as const) {
    expect(validateHomeSection(section, DEFAULT_HOME_CONTENT[section])).toEqual(
      DEFAULT_HOME_CONTENT[section],
    );
  }
  expect(validateHomeSection("rules", { rules: [] })).toEqual([]);
});

test("空の行は消し、英語が無い行・長すぎる文・https でない URL は断る", () => {
  expect(
    validateHomeSection("rules", {
      rules: [
        { en: "  Fair play  ", my: "" },
        { en: "", my: "" },
      ],
    }),
  ).toEqual([{ en: "Fair play", my: "" }]);
  expect(() => validateHomeSection("rules", { rules: [{ en: "", my: "x" }] })).toThrow(
    HomeContentError,
  );
  expect(() => validateHomeSection("rules", { rules: [{ en: "x".repeat(2001), my: "" }] })).toThrow(
    HomeContentError,
  );
  expect(() =>
    validateHomeSection("info", { ...DEFAULT_HOME_CONTENT.info, mapUrl: "http://example.com" }),
  ).toThrow(HomeContentError);
  expect(() =>
    validateHomeSection("rules", {
      rules: Array.from({ length: 41 }, () => ({ en: "x", my: "" })),
    }),
  ).toThrow(HomeContentError);
});

test("Competition rules の行は2000文字まで・改行あり（ほかの欄は300文字まで）", () => {
  const long = "a".repeat(1980);
  expect(
    validateHomeSection("rules", { rules: [{ en: `Line 1\r\nLine 2\n${long}`, my: "" }] })[0].en,
  ).toBe(`Line 1\nLine 2\n${long}`);
  expect(() => validateHomeSection("rules", { rules: [{ en: "x".repeat(2001), my: "" }] })).toThrow(
    HomeContentError,
  );
  expect(() =>
    validateHomeSection("matchRules", {
      ...DEFAULT_HOME_CONTENT.matchRules,
      standingsNote: { en: "x".repeat(301), my: "" },
    }),
  ).toThrow(HomeContentError);
});

test("Competition rules の最初の中身は大会ルール33個（番号なし、ルール1は eleven）", () => {
  const rules = DEFAULT_HOME_CONTENT.rules;
  expect(rules).toHaveLength(33);
  expect(rules[0].en).toMatch(/^Each team may register up to a total of eleven \(11\) players\./);
  expect(rules[0].en).not.toContain("twelve");
  expect(rules[9].en).toContain("two 10-minute halves");
  for (const rule of rules) {
    expect(rule.en).not.toMatch(/^\d+\.|[*\\]/);
    expect(rule.my).not.toMatch(/^[၀-၉]+။/);
    expect(rule.my.length).toBeGreaterThan(0);
  }
  // 最初の中身もサーバーの確認を通る形。
  expect(validateHomeSection("rules", { rules })).toEqual(rules);
  expect(
    DEFAULT_HOME_CONTENT.matchRules.durations.find((row) => row.label.en === "Final")?.value,
  ).toEqual({
    en: "10-minute halves",
    my: "ပိုင်းတစ်ပိုင်း 10 မိနစ်",
  });
});

test("Competition rules は40行まで、ほかの欄は20行まで", () => {
  const row = { en: "x", my: "" };
  expect(
    validateHomeSection("rules", { rules: Array.from({ length: 40 }, () => row) }),
  ).toHaveLength(40);
  expect(() =>
    validateHomeSection("rules", { rules: Array.from({ length: 41 }, () => row) }),
  ).toThrow("up to 40 rows");
  expect(() =>
    validateHomeSection("matchRules", {
      ...DEFAULT_HOME_CONTENT.matchRules,
      standings: Array.from({ length: 21 }, () => row),
    }),
  ).toThrow("up to 20 rows");
});

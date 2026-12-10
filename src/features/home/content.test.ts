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
      rules: Array.from({ length: 21 }, () => ({ en: "x", my: "" })),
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

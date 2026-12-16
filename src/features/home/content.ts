import type { HomeContent, HomeSection, LocalText } from "../../types";
import { DEFAULT_RULES } from "./defaultRules";

/** Home で Super Admin が編集する3つの欄の最初の中身（保存されていない欄はこれを出す）。 */
export const DEFAULT_HOME_CONTENT: HomeContent = {
  matchRules: {
    durations: [
      {
        label: { en: "Group stage", my: "အုပ်စုအဆင့်" },
        value: { en: "12 minutes", my: "12 မိနစ်" },
      },
      {
        label: { en: "Round of 16", my: "16 သင်းအဆင့်" },
        value: {
          en: "7-minute halves",
          my: "ပိုင်းတစ်ပိုင်း 7 မိနစ်",
        },
      },
      {
        label: { en: "Quarter-finals", my: "ကွာတားဖိုင်နယ်" },
        value: {
          en: "7-minute halves",
          my: "ပိုင်းတစ်ပိုင်း 7 မိနစ်",
        },
      },
      {
        label: { en: "Semi-finals", my: "ဆီမီးဖိုင်နယ်" },
        value: {
          en: "10-minute halves",
          my: "ပိုင်းတစ်ပိုင်း 10 မိနစ်",
        },
      },
      {
        label: { en: "Final", my: "ဗိုလ်လုပွဲ" },
        value: {
          en: "10-minute halves",
          my: "ပိုင်းတစ်ပိုင်း 10 မိနစ်",
        },
      },
      {
        label: { en: "Break between matches", my: "ပွဲများကြား နားချိန်" },
        value: {
          en: "3 minutes",
          my: "3 မိနစ်",
        },
      },
    ],
    standingsIntro: {
      en: "Win 3 points · Draw 1 point · Loss 0 points. Teams are ranked by:",
      my: "နိုင် 3 မှတ် · သရေ 1 မှတ် · ရှုံး 0 မှတ်။ အဆင့်ကို အောက်ပါအတိုင်း သတ်မှတ်သည်:",
    },
    standings: [
      { en: "Points", my: "ရမှတ်" },
      { en: "Goal difference", my: "ဂိုးကွာခြားချက်" },
      { en: "Goals scored", my: "သွင်းဂိုး" },
      {
        en: "Head-to-head (points, goal difference, goals scored between the tied teams)",
        my: "ထိပ်တိုက်တွေ့ဆုံမှု",
      },
      {
        en: "If teams are still level, a penalty shoot-out decides the order.",
        my: "နံပါတ် ၄ အထိ တူနေပါက ပင်နယ်တီ ကန်ခြင်းဖြင့် အဆင့်ကို ဆုံးဖြတ်သည်။",
      },
    ],
    standingsNote: {
      en: "The top 2 teams of each group go to the Round of 16.",
      my: "အုပ်စုတစ်ခုစီမှ ထိပ်ဆုံး 2 သင်း 16 သင်းအဆင့်သို့ တက်မည်။",
    },
  },
  rules: DEFAULT_RULES,
  info: {
    date: { en: "Sunday, 20 December 2026", my: "2026 ဒီဇင်ဘာလ 20 ရက် (တနင်္ဂနွေနေ့)" },
    time: { en: "9:00 – 21:00", my: "9:00 – 21:00" },
    venueName: { en: "FUT MESSE Ebie", my: "FUT MESSE Ebie" },
    address: {
      en: "8-16 Ebie, Fukushima-ku, Osaka 553-0001, Japan",
      my: "8-16 Ebie, Fukushima-ku, Osaka 553-0001, Japan",
    },
    addressJa: "〒553-0001 大阪府大阪市福島区海老江８丁目１６",
    mapUrl: "https://maps.app.goo.gl/k6uMpg4X18z44hNT9",
    facebookUrl: "https://www.facebook.com/profile.php?id=61590473070977",
  },
};

export const HOME_SECTIONS: HomeSection[] = ["matchRules", "rules", "info"];
export const HOME_TEXT_MAX = 300;
/** Competition rules の1行は長い文・改行を入れられる（2026-12-10）。 */
export const RULE_TEXT_MAX = 2000;
export const HOME_ROWS_MAX = 20;
/** Competition rules は大会ルール33個が入るように40行まで（2026-12-16）。 */
export const RULE_ROWS_MAX = 40;

/** 画面の言語の文。ミャンマー語が空なら英語。 */
export const pickText = (text: LocalText, lang: "en" | "my") =>
  lang === "my" && text.my.trim() ? text.my : text.en;

/** 形が違うときに投げる（サーバーで 400 INVALID_HOME_CONTENT にする）。 */
export class HomeContentError extends Error {}

const plain = (value: unknown, name: string, required: boolean, max = HOME_TEXT_MAX): string => {
  if (typeof value !== "string") throw new HomeContentError(`${name} must be text`);
  // 改行は \n にそろえる（Windows の \r\n も）。
  const text = value.replace(/\r\n?/g, "\n").trim();
  if (required && !text) throw new HomeContentError(`${name} (English) is required`);
  if (text.length > max) {
    throw new HomeContentError(`${name} must be ${max} characters or fewer`);
  }
  return text;
};

const localText = (value: unknown, name: string, max = HOME_TEXT_MAX): LocalText => {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return { en: plain(raw.en, name, true, max), my: plain(raw.my ?? "", name, false, max) };
};

/** 文字が1つも入っていない行（追加したまま空の行）。保存しない。 */
const isBlank = (value: unknown): boolean =>
  typeof value === "string"
    ? value.trim() === ""
    : value && typeof value === "object"
      ? Object.values(value).every(isBlank)
      : value === undefined || value === null;

const rows = <T>(
  value: unknown,
  name: string,
  each: (row: unknown, index: number) => T,
  max = HOME_ROWS_MAX,
): T[] => {
  if (!Array.isArray(value)) throw new HomeContentError(`${name} must be a list`);
  const filled = value.filter((row) => !isBlank(row));
  if (filled.length > max) {
    throw new HomeContentError(`${name} can have up to ${max} rows`);
  }
  return filled.map(each);
};

const httpsUrl = (value: unknown, name: string): string => {
  const text = plain(value, name, true);
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw new HomeContentError(`${name} must be a web address`);
  }
  if (url.protocol !== "https:") throw new HomeContentError(`${name} must start with https://`);
  return text;
};

/** 1つの欄の中身を確かめて、前後の空白を取った形で返す。 */
export function validateHomeSection<S extends HomeSection>(
  section: S,
  value: unknown,
): HomeContent[S] {
  const input = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  if (section === "matchRules") {
    return {
      durations: rows(input.durations, "Match duration", (row, index) => {
        const item = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
        return {
          label: localText(item.label, `Match duration ${index + 1} stage`),
          value: localText(item.value, `Match duration ${index + 1} time`),
        };
      }),
      standingsIntro: localText(input.standingsIntro, "Standings intro"),
      standings: rows(input.standings, "Standings", (row, index) =>
        localText(row, `Standings rule ${index + 1}`),
      ),
      standingsNote: localText(input.standingsNote, "Standings note"),
    } as HomeContent[S];
  }
  if (section === "rules") {
    return rows(
      input.rules,
      "Competition rules",
      (row, index) => localText(row, `Rule ${index + 1}`, RULE_TEXT_MAX),
      RULE_ROWS_MAX,
    ) as HomeContent[S];
  }
  if (section === "info") {
    return {
      date: localText(input.date, "Date"),
      time: localText(input.time, "Time"),
      venueName: localText(input.venueName, "Venue"),
      address: localText(input.address, "Address"),
      addressJa: plain(input.addressJa, "Address in Japanese", true),
      mapUrl: httpsUrl(input.mapUrl, "Google Maps URL"),
      facebookUrl: httpsUrl(input.facebookUrl, "Facebook URL"),
    } as HomeContent[S];
  }
  throw new HomeContentError(`unknown section: ${String(section)}`);
}

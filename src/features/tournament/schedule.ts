import type { Match, Team } from "../../types";

export const COURT_COUNT = 3;
export const GROUP_MATCH_MINUTES = 12;
/** 各試合・ラウンドの間に空ける時間。 */
export const MATCH_BREAK_MINUTES = 3;
export const TOURNAMENT_START = "2026-12-20T09:00:00+09:00";
/** Court 3 はこの時刻から使える。それより前は Court 1・2 のみ。 */
export const COURT_3_OPENS_AT = "2026-12-20T12:15:00+09:00";
export const TBD = "TBD";
export const GROUP_IDS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;

/** Round of 16 のシード表。`A1` は Group A の1位を指す。 */
export const R16_SEEDS = [
  ["A1", "H2"],
  ["H1", "A2"],
  ["B1", "G2"],
  ["G1", "B2"],
  ["C1", "F2"],
  ["F1", "C2"],
  ["D1", "E2"],
  ["E1", "D2"],
] as const;

/** durationMinutes はプレー時間。ハーフタイムは含めず、各試合の間に3分空ける。 */
const KNOCKOUT_ROUNDS = [
  { stage: "R16", count: 8, minutes: 7 * 2, sourcePrefix: null },
  { stage: "QF", count: 4, minutes: 7 * 2, sourcePrefix: "R16" },
  { stage: "SF", count: 2, minutes: 10 * 2, sourcePrefix: "QF" },
  { stage: "FINAL", count: 1, minutes: 10 * 2, sourcePrefix: "SF" },
] as const;

interface Pairing {
  id: string;
  groupId: string;
  homeTeamId: string;
  awayTeamId: string;
}

export function matchEndMs(match: Match): number {
  return Date.parse(match.scheduledStart) + match.durationMinutes * 60_000;
}

/** 同じコートで時間帯が重なる試合の組を返す。重複がなければ空配列。 */
export function findCourtConflicts(matches: Match[]): [Match, Match][] {
  const conflicts: [Match, Match][] = [];
  const ordered = [...matches].sort(
    (a, b) => Date.parse(a.scheduledStart) - Date.parse(b.scheduledStart),
  );
  for (let i = 0; i < ordered.length; i += 1) {
    for (let j = i + 1; j < ordered.length; j += 1) {
      const [a, b] = [ordered[i], ordered[j]];
      if (Date.parse(b.scheduledStart) >= matchEndMs(a)) break;
      if (a.court === b.court) conflicts.push([a, b]);
    }
  }
  return conflicts;
}

/** 大会の日（日本時間 2026-12-20）の始まり。試合の時刻はこの日の中だけ。 */
export const TOURNAMENT_DAY_START = "2026-12-20T00:00:00+09:00";
const DAY_MS = 24 * 60 * 60_000;
const JST_OFFSET_MS = 9 * 60 * 60_000;

/** Super Admin が直す試合の開始時刻とコート（2026-12-16）。 */
export interface MatchTimeChange {
  id: string;
  scheduledStart: string;
  court: number;
}

export type MatchTimeErrorCode =
  "INVALID_MATCH_TIME" | "UNKNOWN_MATCH" | "MATCH_ALREADY_STARTED" | "MATCH_TIME_OVERLAP";

export class MatchTimeError extends Error {
  constructor(
    message: string,
    readonly code: MatchTimeErrorCode,
  ) {
    super(message);
    this.name = "MatchTimeError";
  }
}

/** 日本時間の HH:MM（端末のタイムゾーンに関係なく）。 */
export const jstClock = (ms: number) => new Date(ms + JST_OFFSET_MS).toISOString().slice(11, 16);

/** 日本時間の HH:MM を、大会の日のその時刻（ISO）にする。形が違えば null。 */
export function matchStartFromClock(clock: string): string | null {
  const match = /^(\d{2}):(\d{2})$/.exec(clock.trim());
  if (!match) return null;
  const [hours, minutes] = [Number(match[1]), Number(match[2])];
  if (hours > 23 || minutes > 59) return null;
  return new Date(Date.parse(TOURNAMENT_DAY_START) + (hours * 60 + minutes) * 60_000).toISOString();
}

const invalid = (message: string) => new MatchTimeError(message, "INVALID_MATCH_TIME");

/**
 * 試合の開始時刻とコートを直した、新しい試合の一覧を返す。直すのはその試合だけで、ほかはずらさない。
 * 始まった・終わった試合は直せない。直した試合が同じコートでほかの試合と重なるときは保存させない
 * （試合と試合の間の3分は確かめない）。問題があれば MatchTimeError を投げる。
 */
export function applyMatchTimes(matches: Match[], input: unknown): Match[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw invalid("changes must be a list with at least one match");
  }
  if (input.length > matches.length) throw invalid("too many changes");
  const dayStart = Date.parse(TOURNAMENT_DAY_START);
  const byId = new Map(matches.map((match) => [match.id, match]));
  const seen = new Set<string>();
  const changed = new Map<string, Match>();
  for (const raw of input) {
    const item = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
    const id = item.id;
    if (typeof id !== "string" || !id) throw invalid("each change needs a match id");
    if (seen.has(id)) throw invalid(`${id} is listed more than once`);
    seen.add(id);
    const current = byId.get(id);
    if (!current) throw new MatchTimeError(`unknown match: ${id}`, "UNKNOWN_MATCH");
    const court = item.court;
    if (typeof court !== "number" || !Number.isInteger(court) || court < 1 || court > COURT_COUNT) {
      throw invalid(`${id}: court must be 1 to ${COURT_COUNT}`);
    }
    const startMs = typeof item.scheduledStart === "string" ? Date.parse(item.scheduledStart) : NaN;
    if (
      Number.isNaN(startMs) ||
      startMs % 60_000 !== 0 ||
      startMs < dayStart ||
      startMs >= dayStart + DAY_MS
    ) {
      throw invalid(`${id}: the start time must be a time on 20 December 2026`);
    }
    if (court === current.court && startMs === Date.parse(current.scheduledStart)) continue;
    if (current.status !== "SCHEDULED") {
      throw new MatchTimeError(
        `${id} has already started; its time and court can no longer be changed`,
        "MATCH_ALREADY_STARTED",
      );
    }
    changed.set(id, { ...current, court, scheduledStart: new Date(startMs).toISOString() });
  }
  const updated = matches.map((match) => changed.get(match.id) ?? match);
  const clash = findCourtConflicts(updated).find(
    ([a, b]) => changed.has(a.id) || changed.has(b.id),
  );
  if (clash) {
    const span = (match: Match) =>
      `${jstClock(Date.parse(match.scheduledStart))}–${jstClock(matchEndMs(match))}`;
    const [a, b] = clash;
    throw new MatchTimeError(
      `Court ${a.court}: ${a.id} (${span(a)}) overlaps ${b.id} (${span(b)}).`,
      "MATCH_TIME_OVERLAP",
    );
  }
  return updated;
}

function buildGroupPairings(teams: Team[]): Pairing[] {
  const pairings: Pairing[] = [];
  for (const groupId of GROUP_IDS) {
    const ids = teams.filter((team) => team.groupId === groupId).map((team) => team.id);
    let number = 1;
    for (let i = 0; i < ids.length; i += 1) {
      for (let j = i + 1; j < ids.length; j += 1) {
        pairings.push({
          id: `G-${groupId}-${number}`,
          groupId,
          homeTeamId: ids[i],
          awayTeamId: ids[j],
        });
        number += 1;
      }
    }
  }
  return pairings;
}

/**
 * 15分スロット（12分の試合 + 3分の間隔）へ貪欲に詰める。
 * 制約: 1スロットの試合数は `courtsAt(スロット番号)` まで、同一スロットに同じ
 * チームは1回まで、直前スロットに出たチームは選ばない（試合間隔18分以上）。
 */
function packIntoSlots(pairings: Pairing[], courtsAt: (slotIndex: number) => number): Pairing[][] {
  const remaining = new Map<string, number>();
  for (const pairing of pairings) {
    remaining.set(pairing.homeTeamId, (remaining.get(pairing.homeTeamId) ?? 0) + 1);
    remaining.set(pairing.awayTeamId, (remaining.get(pairing.awayTeamId) ?? 0) + 1);
  }

  const load = (pairing: Pairing) =>
    (remaining.get(pairing.homeTeamId) ?? 0) + (remaining.get(pairing.awayTeamId) ?? 0);

  const unscheduled = new Set(pairings);
  const slots: Pairing[][] = [];
  let previousSlotTeams = new Set<string>();
  const maxSlots = pairings.length + 1;

  while (unscheduled.size > 0) {
    if (slots.length >= maxSlots) {
      throw new Error(`schedule packing failed: ${unscheduled.size} matches could not be placed`);
    }

    const busy = new Set<string>();
    const slot: Pairing[] = [];
    const candidates = [...unscheduled]
      .filter(
        (pairing) =>
          !previousSlotTeams.has(pairing.homeTeamId) && !previousSlotTeams.has(pairing.awayTeamId),
      )
      .sort((a, b) => load(b) - load(a) || a.id.localeCompare(b.id));

    for (const pairing of candidates) {
      if (slot.length >= courtsAt(slots.length)) break;
      if (busy.has(pairing.homeTeamId) || busy.has(pairing.awayTeamId)) continue;
      slot.push(pairing);
      busy.add(pairing.homeTeamId);
      busy.add(pairing.awayTeamId);
    }

    for (const pairing of slot) {
      unscheduled.delete(pairing);
      remaining.set(pairing.homeTeamId, (remaining.get(pairing.homeTeamId) ?? 0) - 1);
      remaining.set(pairing.awayTeamId, (remaining.get(pairing.awayTeamId) ?? 0) - 1);
    }

    slots.push(slot);
    previousSlotTeams = busy;
  }

  return slots;
}

/**
 * 全95試合を未開始状態で生成する。
 * グループ戦は 09:00 から15分刻み（12分試合 + 3分の間隔、Court 3 は 12:15 から）。
 * ノックアウトは前の試合・ラウンド終了から3分空けて始める。
 */
export function buildTournamentSchedule(teams: Team[]): Match[] {
  const pairings = buildGroupPairings(teams);
  if (pairings.length === 0) return [];
  const startMs = Date.parse(TOURNAMENT_START);
  const court3OpensMs = Date.parse(COURT_3_OPENS_AT);
  // 1スロット = 12分の試合 + 3分の間隔 = 15分。
  const slotStartMs = (slotIndex: number) =>
    startMs + slotIndex * (GROUP_MATCH_MINUTES + MATCH_BREAK_MINUTES) * 60_000;
  const slots = packIntoSlots(pairings, (slotIndex) =>
    slotStartMs(slotIndex) < court3OpensMs ? COURT_COUNT - 1 : COURT_COUNT,
  );

  const groupMatches: Match[] = slots.flatMap((slot, slotIndex) =>
    slot.map((pairing, courtIndex) => ({
      id: pairing.id,
      stage: "GROUP" as const,
      groupId: pairing.groupId,
      court: courtIndex + 1,
      scheduledStart: new Date(slotStartMs(slotIndex)).toISOString(),
      durationMinutes: GROUP_MATCH_MINUTES,
      status: "SCHEDULED" as const,
      homeTeamId: pairing.homeTeamId,
      awayTeamId: pairing.awayTeamId,
      homeScore: 0,
      awayScore: 0,
    })),
  );

  const knockoutMatches: Match[] = [];
  // 次のスロットの開始 = 最後のグループ戦の終了から3分後。
  let roundStartMs = slotStartMs(slots.length);

  for (const round of KNOCKOUT_ROUNDS) {
    for (let index = 0; index < round.count; index += 1) {
      const row = Math.floor(index / COURT_COUNT);
      knockoutMatches.push({
        id: `${round.stage}-${index + 1}`,
        stage: round.stage,
        court: (index % COURT_COUNT) + 1,
        scheduledStart: new Date(
          roundStartMs + row * (round.minutes + MATCH_BREAK_MINUTES) * 60_000,
        ).toISOString(),
        durationMinutes: round.minutes,
        status: "SCHEDULED",
        homeTeamId: TBD,
        awayTeamId: TBD,
        homeScore: 0,
        awayScore: 0,
        ...(round.sourcePrefix
          ? {
              sourceMatchIds: [
                `${round.sourcePrefix}-${index * 2 + 1}`,
                `${round.sourcePrefix}-${index * 2 + 2}`,
              ],
            }
          : {}),
      });
    }
    const rows = Math.ceil(round.count / COURT_COUNT);
    roundStartMs += rows * (round.minutes + MATCH_BREAK_MINUTES) * 60_000;
  }

  return [...groupMatches, ...knockoutMatches];
}

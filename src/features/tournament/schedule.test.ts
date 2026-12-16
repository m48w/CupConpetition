import { describe, expect, test } from "vitest";
import { teams } from "./data";
import {
  buildTournamentSchedule,
  findCourtConflicts,
  GROUP_IDS,
  GROUP_MATCH_MINUTES,
  MATCH_BREAK_MINUTES,
  matchEndMs,
  TBD,
} from "./schedule";
import type { Match } from "../../types";

const schedule = buildTournamentSchedule(teams);

describe("buildTournamentSchedule", () => {
  test("生成する試合数はグループ80・ノックアウト15の計95", () => {
    expect(schedule).toHaveLength(95);
    expect(schedule.filter((m) => m.stage === "GROUP")).toHaveLength(80);
    expect(schedule.filter((m) => m.stage !== "GROUP")).toHaveLength(15);
  });

  test("全試合が未開始・スコア0・タイマーなし", () => {
    for (const match of schedule) {
      expect(match.status).toBe("SCHEDULED");
      expect(match.homeScore).toBe(0);
      expect(match.awayScore).toBe(0);
      expect(match.timerServerStartedAt).toBeUndefined();
      expect(match.timerElapsedSecondsAtPause).toBeUndefined();
    }
  });

  test("ノックアウトの対戦相手は TBD", () => {
    for (const match of schedule.filter((m) => m.stage !== "GROUP")) {
      expect(match.homeTeamId).toBe(TBD);
      expect(match.awayTeamId).toBe(TBD);
    }
  });

  test("コート重複が0件", () => {
    expect(findCourtConflicts(schedule)).toEqual([]);
  });

  test("同一チームの試合間隔が18分以上", () => {
    const byTeam = new Map<string, Match[]>();
    for (const match of schedule.filter((m) => m.stage === "GROUP")) {
      for (const teamId of [match.homeTeamId, match.awayTeamId]) {
        byTeam.set(teamId, [...(byTeam.get(teamId) ?? []), match]);
      }
    }

    expect(byTeam.size).toBe(40);
    for (const [teamId, played] of byTeam) {
      expect(played, `${teamId} の試合数`).toHaveLength(4);
      const ordered = [...played].sort(
        (a, b) => Date.parse(a.scheduledStart) - Date.parse(b.scheduledStart),
      );
      for (let i = 1; i < ordered.length; i += 1) {
        const restMinutes =
          (Date.parse(ordered[i].scheduledStart) - matchEndMs(ordered[i - 1])) / 60_000;
        expect(restMinutes, `${teamId} の休憩`).toBeGreaterThanOrEqual(
          GROUP_MATCH_MINUTES + MATCH_BREAK_MINUTES * 2,
        );
      }
    }
  });

  test("同一スロットに同じチームは2回現れない", () => {
    const bySlot = new Map<string, string[]>();
    for (const match of schedule.filter((m) => m.stage === "GROUP")) {
      bySlot.set(match.scheduledStart, [
        ...(bySlot.get(match.scheduledStart) ?? []),
        match.homeTeamId,
        match.awayTeamId,
      ]);
    }
    for (const [slot, teamIds] of bySlot) {
      expect(new Set(teamIds).size, `スロット ${slot}`).toBe(teamIds.length);
    }
  });

  test("Court 3 は 12:15 JST より前に試合を入れない", () => {
    const court3Opens = Date.parse("2026-12-20T12:15:00+09:00");
    const early = schedule.filter(
      (m) => m.court === 3 && Date.parse(m.scheduledStart) < court3Opens,
    );
    expect(early.map((m) => m.id)).toEqual([]);
    expect(
      schedule.some((m) => m.court === 3 && Date.parse(m.scheduledStart) === court3Opens),
    ).toBe(true);
  });

  test("グループ戦は31スロットに収まる", () => {
    const slots = new Set(schedule.filter((m) => m.stage === "GROUP").map((m) => m.scheduledStart));
    expect(slots.size).toBe(31);
  });

  test("試合時間はグループ12分、R16・準々決勝14分、準決勝20分、決勝20分（10分ハーフ。2026-12-16）", () => {
    const minutes = (stage: Match["stage"]) =>
      new Set(schedule.filter((m) => m.stage === stage).map((m) => m.durationMinutes));
    expect(minutes("GROUP")).toEqual(new Set([GROUP_MATCH_MINUTES]));
    expect(minutes("R16")).toEqual(new Set([14]));
    expect(minutes("QF")).toEqual(new Set([14]));
    expect(minutes("SF")).toEqual(new Set([20]));
    expect(minutes("FINAL")).toEqual(new Set([20]));
  });

  test("各ラウンドは前のラウンド終了の3分後に始まる", () => {
    const stages: Match["stage"][] = ["GROUP", "R16", "QF", "SF", "FINAL"];
    for (let i = 1; i < stages.length; i += 1) {
      const previousEnd = Math.max(
        ...schedule.filter((m) => m.stage === stages[i - 1]).map(matchEndMs),
      );
      const start = Math.min(
        ...schedule.filter((m) => m.stage === stages[i]).map((m) => Date.parse(m.scheduledStart)),
      );
      expect((start - previousEnd) / 60_000, `${stages[i - 1]} → ${stages[i]}`).toBe(3);
    }
  });

  test("決勝は 2026-12-20 18:33〜18:53 JST で、最終試合の終了は 18:53", () => {
    const final = schedule.filter((m) => m.stage === "FINAL");
    expect(final).toHaveLength(1);
    expect(final[0].scheduledStart).toBe("2026-12-20T09:33:00.000Z");
    expect(new Date(matchEndMs(final[0])).toISOString()).toBe("2026-12-20T09:53:00.000Z");
    const finish = Math.max(...schedule.map(matchEndMs));
    expect(new Date(finish).toISOString()).toBe("2026-12-20T09:53:00.000Z");
  });

  test("同じ入力から常に同じ出力を返す", () => {
    expect(buildTournamentSchedule(teams)).toEqual(schedule);
  });
});

test("チーム数が少なくても（16〜33チーム）、総当たりがそろいコートが重ならない", () => {
  for (const sizes of [
    [2, 2, 2, 2, 2, 2, 2, 2],
    [3, 3, 3, 3, 3, 3, 3, 3],
    [5, 4, 5, 4, 5, 4, 3, 3],
  ]) {
    const teams = sizes.flatMap((size, groupIndex) =>
      Array.from({ length: size }, (_, index) => ({
        id: `${GROUP_IDS[groupIndex]}${index + 1}`,
        name: `${GROUP_IDS[groupIndex]}${index + 1}`,
        groupId: GROUP_IDS[groupIndex],
        color: "#000000",
      })),
    );
    const matches = buildTournamentSchedule(teams);
    const groupMatches = matches.filter((match) => match.stage === "GROUP");
    const expected = sizes.reduce((sum, size) => sum + (size * (size - 1)) / 2, 0);
    expect(groupMatches).toHaveLength(expected);
    expect(matches).toHaveLength(expected + 15);
    expect(findCourtConflicts(matches)).toEqual([]);
  }
});

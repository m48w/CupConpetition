import { describe, expect, test } from "vitest";
import { teams } from "./data";
import {
  applyMatchTimes,
  buildTournamentSchedule,
  findCourtConflicts,
  jstClock,
  MatchTimeError,
  matchStartFromClock,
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

describe("applyMatchTimes（Super Admin が開始時刻とコートを直す。2026-12-16）", () => {
  const find = (matches: Match[], id: string) => matches.find((m) => m.id === id)!;
  const codeOf = (work: () => unknown) => {
    try {
      work();
    } catch (error) {
      if (error instanceof MatchTimeError) return error.code;
      throw error;
    }
    return "none";
  };
  const final = find(schedule, "FINAL-1");

  test("日本時間の HH:MM と大会の日の時刻を行き来できる", () => {
    expect(matchStartFromClock("09:05")).toBe("2026-12-20T00:05:00.000Z");
    expect(matchStartFromClock("18:53")).toBe("2026-12-20T09:53:00.000Z");
    expect(matchStartFromClock("24:00")).toBeNull();
    expect(matchStartFromClock("9:5")).toBeNull();
    expect(jstClock(Date.parse("2026-12-20T09:33:00.000Z"))).toBe("18:33");
  });

  test("直した試合だけ変わり、ほかの試合はそのまま", () => {
    const updated = applyMatchTimes(schedule, [
      { id: "FINAL-1", scheduledStart: "2026-12-20T19:00:00+09:00", court: 2 },
    ]);
    expect(find(updated, "FINAL-1")).toMatchObject({
      court: 2,
      scheduledStart: "2026-12-20T10:00:00.000Z",
      durationMinutes: final.durationMinutes,
    });
    for (const match of updated.filter((m) => m.id !== "FINAL-1")) {
      expect(match).toBe(find(schedule, match.id));
    }
  });

  test("同じコートで重なるときは保存させない（どの試合と重なるかを出す）", () => {
    const first = schedule[0];
    const other = schedule.find(
      (m) => m.court !== first.court && m.scheduledStart === first.scheduledStart,
    )!;
    expect(() =>
      applyMatchTimes(schedule, [
        { id: other.id, scheduledStart: other.scheduledStart, court: first.court },
      ]),
    ).toThrow(/overlaps/);
    expect(
      codeOf(() =>
        applyMatchTimes(schedule, [
          { id: other.id, scheduledStart: other.scheduledStart, court: first.court },
        ]),
      ),
    ).toBe("MATCH_TIME_OVERLAP");
  });

  test("2試合の時間をまとめて入れ替えられる", () => {
    const [a, b] = [
      schedule[0],
      schedule.find((m) => m.court === schedule[0].court && m !== schedule[0])!,
    ];
    const updated = applyMatchTimes(schedule, [
      { id: a.id, scheduledStart: b.scheduledStart, court: b.court },
      { id: b.id, scheduledStart: a.scheduledStart, court: a.court },
    ]);
    expect(find(updated, a.id).scheduledStart).toBe(new Date(b.scheduledStart).toISOString());
    expect(find(updated, b.id).scheduledStart).toBe(new Date(a.scheduledStart).toISOString());
    expect(findCourtConflicts(updated)).toEqual([]);
  });

  test("始まった・終わった試合は直せない（同じ値なら何もしない）", () => {
    const started = schedule.map((m, index) =>
      index === 0 ? { ...m, status: "LIVE" as const } : m,
    );
    const live = started[0];
    expect(
      codeOf(() =>
        applyMatchTimes(started, [
          { id: live.id, scheduledStart: "2026-12-20T20:00:00+09:00", court: live.court },
        ]),
      ),
    ).toBe("MATCH_ALREADY_STARTED");
    expect(
      applyMatchTimes(started, [
        { id: live.id, scheduledStart: live.scheduledStart, court: live.court },
      ]),
    ).toEqual(started);
  });

  test("形が違う・知らない試合は断る", () => {
    const ok = { id: "FINAL-1", scheduledStart: "2026-12-20T19:00:00+09:00", court: 1 };
    expect(codeOf(() => applyMatchTimes(schedule, []))).toBe("INVALID_MATCH_TIME");
    expect(codeOf(() => applyMatchTimes(schedule, "x"))).toBe("INVALID_MATCH_TIME");
    expect(codeOf(() => applyMatchTimes(schedule, [{ ...ok, court: 4 }]))).toBe(
      "INVALID_MATCH_TIME",
    );
    expect(codeOf(() => applyMatchTimes(schedule, [{ ...ok, court: 1.5 }]))).toBe(
      "INVALID_MATCH_TIME",
    );
    expect(
      codeOf(() =>
        applyMatchTimes(schedule, [{ ...ok, scheduledStart: "2026-12-21T10:00:00+09:00" }]),
      ),
    ).toBe("INVALID_MATCH_TIME");
    expect(codeOf(() => applyMatchTimes(schedule, [{ ...ok, scheduledStart: "soon" }]))).toBe(
      "INVALID_MATCH_TIME",
    );
    expect(codeOf(() => applyMatchTimes(schedule, [ok, ok]))).toBe("INVALID_MATCH_TIME");
    expect(codeOf(() => applyMatchTimes(schedule, [{ ...ok, id: "Z-9" }]))).toBe("UNKNOWN_MATCH");
  });
});

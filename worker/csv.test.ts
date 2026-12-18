import { describe, expect, test } from "vitest";
import { csvCell, groupRows, matchRows, registrationRows, toCsv } from "./csv";
import { teams } from "../src/features/tournament/data";
import { buildTournamentSchedule } from "../src/features/tournament/schedule";
import type { Match } from "../src/types";

test("カンマ・ダブルクォート・改行を含む値は囲む", () => {
  expect(csvCell("plain")).toBe("plain");
  expect(csvCell("a,b")).toBe('"a,b"');
  expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  expect(csvCell("line1\nline2")).toBe('"line1\nline2"');
  expect(csvCell(null)).toBe("");
  expect(csvCell(7)).toBe("7");
});

test("式として動く値の先頭に ' を付ける（CSVインジェクション対策）", () => {
  expect(csvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
  expect(csvCell("+81 90")).toBe("'+81 90");
  expect(csvCell("-1")).toBe("'-1");
  expect(csvCell("@cmd")).toBe("'@cmd");
});

test("BOM付き・CRLFで出力する", () => {
  expect(
    toCsv([
      ["a", "b"],
      ["c", "d"],
    ]),
  ).toBe("\uFEFFa,b\r\nc,d\r\n");
});

test("1行 = 1選手。選手がいないチームは1行", () => {
  const rows = registrationRows([
    {
      clubName: "Club",
      teamName: "A",
      representativeName: "Rep",
      email: "a@example.com",
      phone: "09000000000",
      createdAt: "2026-11-01T00:00:00.000Z",
      members: [
        { name: "P1", backNumber: 1 },
        { name: "P2", backNumber: 2 },
      ],
    },
    {
      clubName: "Club",
      teamName: "B",
      representativeName: "Rep",
      email: "a@example.com",
      phone: "09000000000",
      createdAt: "2026-11-02T00:00:00.000Z",
      members: [],
    },
  ]);
  expect(rows).toHaveLength(4);
  expect(rows[0][0]).toBe("Club");
  expect(rows[1]).toEqual([
    "Club",
    "A",
    "Rep",
    "a@example.com",
    "09000000000",
    "P1",
    1,
    "2026-11-01T00:00:00.000Z",
  ]);
  expect(rows[3].slice(5, 7)).toEqual(["", ""]);
});

describe("試合とグループの CSV（2026-12-19）", () => {
  const schedule = buildTournamentSchedule(teams);
  const [first, second] = schedule.filter((m) => m.groupId === "A");
  const final = schedule.find((m) => m.stage === "FINAL")!;
  const matches: Match[] = schedule.map((m) =>
    m.id === first.id
      ? { ...m, status: "FINISHED", homeScore: 3, awayScore: 1 }
      : m.id === second.id
        ? { ...m, status: "LIVE", homeScore: 0, awayScore: 0 }
        : m.id === final.id
          ? {
              ...m,
              homeTeamId: first.homeTeamId,
              awayTeamId: first.awayTeamId,
              status: "FINISHED",
              homeScore: 1,
              awayScore: 1,
              isPenaltyShootout: true,
              penaltyHomeScore: 4,
              penaltyAwayScore: 3,
            }
          : m,
  );
  const name = (id: string) => teams.find((team) => team.id === id)!.name;

  test("試合: 1行 = 1試合、時刻の順、日本時間、スコアは始まった試合だけ", () => {
    const rows = matchRows({ teams, matches });
    expect(rows[0]).toEqual([
      "Match",
      "Stage",
      "Group",
      "Court",
      "Date",
      "Start",
      "End",
      "Home",
      "Away",
      "Home score",
      "Away score",
      "PK home",
      "PK away",
      "Status",
    ]);
    expect(rows).toHaveLength(96);
    const byId = new Map(rows.slice(1).map((row) => [row[0], row]));
    expect(byId.get(first.id)).toEqual([
      first.id,
      "Group stage",
      "A",
      first.court,
      "2026-12-20",
      "09:00",
      "09:12",
      name(first.homeTeamId),
      name(first.awayTeamId),
      3,
      1,
      "",
      "",
      "Finished",
    ]);
    expect(byId.get(second.id)?.slice(9)).toEqual([0, 0, "", "", "Live"]);
    const notStarted = rows.find((row) => row[13] === "Not started" && row[1] === "Round of 16")!;
    expect(notStarted.slice(7, 11)).toEqual(["TBD", "TBD", "", ""]);
    expect(byId.get(final.id)?.slice(4, 14)).toEqual([
      "2026-12-20",
      "18:33",
      "18:53",
      name(first.homeTeamId),
      name(first.awayTeamId),
      1,
      1,
      4,
      3,
      "Finished",
    ]);
    const starts = rows.slice(1).map((row) => `${row[5]}-${row[3]}`);
    expect([...starts].sort()).toEqual(starts);
  });

  test("グループ: 順位表、終わった試合だけ数える、得失点差はマイナスも数", () => {
    const rows = groupRows({ teams, matches, groupOrders: {} });
    expect(rows[0]).toEqual([
      "Group",
      "Position",
      "Team",
      "Played",
      "Won",
      "Drawn",
      "Lost",
      "Goals for",
      "Goals against",
      "Goal difference",
      "Points",
    ]);
    expect(rows).toHaveLength(1 + teams.length);
    const groupA = rows.filter((row) => row[0] === "A");
    expect(groupA[0]).toEqual(["A", 1, name(first.homeTeamId), 1, 1, 0, 0, 3, 1, 2, 3]);
    expect(groupA.at(-1)).toEqual(["A", 5, name(first.awayTeamId), 1, 0, 0, 1, 1, 3, -2, 0]);
    expect(toCsv([groupA.at(-1)!])).toContain(",-2,0");
  });
});

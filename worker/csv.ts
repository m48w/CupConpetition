import type { Match, TournamentState } from "../src/types";
import { rankGroup } from "../src/features/tournament/progression";
import { GROUP_IDS, jstClock, matchEndMs, TBD } from "../src/features/tournament/schedule";

/** Excel で開いたときに式として動かないよう、先頭がこれらの文字なら ' を付ける（CSVインジェクション対策）。 */
const FORMULA_START = /^[=+\-@\t\r]/;

/** CSV の1つの値。`,` `"` 改行を含むときは "..." で囲み、`"` は `""` にする。 */
export function csvCell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  // 数（得失点差の -2 など）は式にならないので、そのまま数として出す。
  if (typeof value !== "number" && FORMULA_START.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** 行の配列を CSV にする。Excel で文字化けしないよう先頭に BOM を付け、改行は CRLF。 */
export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

export interface CsvTeam {
  clubName: string;
  teamName: string;
  representativeName: string;
  email: string;
  phone: string;
  createdAt: string;
  members: { name: string; backNumber: number }[];
}

export const REGISTRATION_CSV_HEADER = [
  "Club",
  "Team",
  "Leader",
  "Email",
  "Phone",
  "Player",
  "Back number",
  "Registered at",
];

/** 1行 = 1選手。選手がいないチームは1行（選手の列は空）。 */
export function registrationRows(teams: CsvTeam[]): (string | number)[][] {
  const rows: (string | number)[][] = [REGISTRATION_CSV_HEADER];
  for (const team of teams) {
    const base = [team.clubName, team.teamName, team.representativeName, team.email, team.phone];
    if (team.members.length === 0) {
      rows.push([...base, "", "", team.createdAt]);
      continue;
    }
    for (const member of team.members) {
      rows.push([...base, member.name, member.backNumber, team.createdAt]);
    }
  }
  return rows;
}

const STAGE_LABELS: Record<Match["stage"], string> = {
  GROUP: "Group stage",
  R16: "Round of 16",
  QF: "Quarter-final",
  SF: "Semi-final",
  FINAL: "Final",
};

const STATUS_LABELS: Record<Match["status"], string> = {
  SCHEDULED: "Not started",
  LIVE: "Live",
  PAUSED: "Paused",
  FINISHED: "Finished",
};

/** 日本時間の日付（YYYY-MM-DD）。 */
const jstDate = (ms: number) => new Date(ms + 9 * 60 * 60_000).toISOString().slice(0, 10);

export const MATCH_CSV_HEADER = [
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
];

/**
 * 試合の CSV（2026-12-19）。1行 = 1試合。時刻の順（同じ時刻はコートの順）。時刻は日本時間。
 * スコアは始まった試合だけ、PK は PK 戦があった試合だけ入れる。未定のチームは TBD。
 */
export function matchRows(
  state: Pick<TournamentState, "teams" | "matches">,
): (string | number)[][] {
  const names = new Map(state.teams.map((team) => [team.id, team.name]));
  const teamName = (id: string) => (id === TBD ? "TBD" : (names.get(id) ?? "TBD"));
  const ordered = [...state.matches].sort(
    (a, b) => Date.parse(a.scheduledStart) - Date.parse(b.scheduledStart) || a.court - b.court,
  );
  const rows: (string | number)[][] = [MATCH_CSV_HEADER];
  for (const match of ordered) {
    const start = Date.parse(match.scheduledStart);
    const started = match.status !== "SCHEDULED";
    const penalties = Boolean(match.isPenaltyShootout);
    rows.push([
      match.id,
      STAGE_LABELS[match.stage],
      match.groupId ?? "",
      match.court,
      jstDate(start),
      jstClock(start),
      jstClock(matchEndMs(match)),
      teamName(match.homeTeamId),
      teamName(match.awayTeamId),
      started ? match.homeScore : "",
      started ? match.awayScore : "",
      penalties ? (match.penaltyHomeScore ?? 0) : "",
      penalties ? (match.penaltyAwayScore ?? 0) : "",
      STATUS_LABELS[match.status],
    ]);
  }
  return rows;
}

export const GROUP_CSV_HEADER = [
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
];

/**
 * グループの順位表の CSV（2026-12-19）。Groups ページと同じ順位（`rankGroup`、手で決めた順番も使う）。
 * 1行 = 1チーム。Group A〜H の順。終わった試合（FINISHED）だけを数える。
 */
export function groupRows(
  state: Pick<TournamentState, "teams" | "matches" | "groupOrders">,
): (string | number)[][] {
  const rows: (string | number)[][] = [GROUP_CSV_HEADER];
  for (const groupId of GROUP_IDS) {
    const ranking = rankGroup(groupId, state.teams, state.matches, state.groupOrders?.[groupId]);
    ranking.rows.forEach((row, index) => {
      rows.push([
        groupId,
        index + 1,
        row.team.name,
        row.played,
        row.won,
        row.drawn,
        row.lost,
        row.goalsFor,
        row.goalsAgainst,
        row.goalsFor - row.goalsAgainst,
        row.points,
      ]);
    });
  }
  return rows;
}

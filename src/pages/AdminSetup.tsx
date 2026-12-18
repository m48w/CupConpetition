import { useCallback, useState } from "react";
import { PageTitle } from "../components/ui/PageTitle";
import {
  AnnouncementsPanel,
  CardList,
  CardPicker,
  GoalList,
  MatchPicker,
  MatchStateBanner,
  PenaltyShootout,
  RandomResults,
  ResetButton,
  ScheduleCheck,
  ScorerPicker,
  TieDecisions,
} from "../features/admin";
import { nextMatchOnCourt } from "../features/admin/nextMatch";
import { needsPenaltyWinner } from "../features/tournament/progression";
import { SIGN_OUT_FAILED } from "../features/auth";
import {
  isOnPitch,
  statusPatch,
  TeamBadge,
  tracksScorers,
  type ConnectionState,
  TBD,
  useGroupOrders,
  useTeams,
} from "../features/tournament";
import type { CardColor, Match, MatchStatus, SessionInfo, Team } from "../types";
import { ApiError, requestJson } from "../utils/http";
import { tournamentScopedUrl } from "../config";
import { GroupBoard } from "../features/admin/grouping/GroupBoard";
import { MatchTimesPanel } from "../features/admin/components/MatchTimesPanel";

export function AdminSetup({
  eyebrow,
  account,
  onSignOut,
  matches,
  updateMatch,
  setup,
  connection,
  teams,
}: {
  eyebrow: string;
  account: SessionInfo;
  /** Resolves to whether the server confirmed the logout, so the console can report a failure. */
  onSignOut: () => Promise<boolean>;
  matches: Match[];
  teams: Team[];
  updateMatch: (id: string, patch: Partial<Match>) => void;
  /** Super-admin だけに出す大会全体の操作。 */
  setup?: {
    tournamentId: string;
    generateSchedule: () => void;
    resetTournament: () => void;
    initializeTournament: () => void;
    createSchedule: () => void;
  };
  connection: ConnectionState;
}) {
  const [selectedId, setSelectedId] = useState(() => (matches.find(isOnPitch) ?? matches[0])?.id);
  const [signOutFailed, setSignOutFailed] = useState(false);
  /** 「Who scored?」を出しているチーム（`goalId` があれば得点者の変更）。 */
  const [scorerFor, setScorerFor] = useState<{ teamId: string; goalId?: string } | null>(null);
  const [cardFor, setCardFor] = useState<{ teamId: string; color: CardColor } | null>(null);
  const [goalError, setGoalError] = useState("");
  const closeScorer = useCallback(() => setScorerFor(null), []);
  const selectableMatches = matches.filter(
    (match) => match.homeTeamId !== TBD && match.awayTeamId !== TBD,
  );
  const selected =
    selectableMatches.find((match) => match.id === selectedId) ??
    selectableMatches.find(isOnPitch) ??
    selectableMatches[0];
  const offline = connection !== "live";
  const currentTeams = useTeams();
  const groupOrders = useGroupOrders();

  const handleSignOut = async () => {
    setSignOutFailed(!(await onSignOut()));
  };

  // Each tap is saved at once so spectators see the goal immediately.
  const changeScore = (side: "homeScore" | "awayScore", delta: number) => {
    if (!selected) return;
    // 準々決勝からは得点者も記録する。「+」で選手を選び、「−」で最後のゴールを消す。
    if (tracksScorers(selected)) {
      const teamId = side === "homeScore" ? selected.homeTeamId : selected.awayTeamId;
      setGoalError("");
      if (delta > 0) {
        setScorerFor({ teamId });
        return;
      }
      void requestJson(
        `/api/matches/${encodeURIComponent(selected.id)}/goals/last?team=${encodeURIComponent(teamId)}`,
        { method: "DELETE" },
      ).catch((reason: unknown) =>
        setGoalError(
          reason instanceof ApiError ? reason.message : "The goal could not be removed.",
        ),
      );
      return;
    }
    updateMatch(selected.id, { [side]: Math.max(0, selected[side] + delta) });
  };

  const changeStatus = (status: MatchStatus) => {
    if (!selected) return;
    updateMatch(selected.id, statusPatch(selected, status));
    // 終わらせたら、同じコートの次の終わっていない試合を選ぶ。
    if (status === "FINISHED") {
      const next = nextMatchOnCourt(matches, selected);
      if (next) {
        setSelectedId(next.id);
        setScorerFor(null);
        setGoalError("");
      }
    }
  };

  return (
    <>
      <PageTitle eyebrow={eyebrow} title="Match control">
        <div className="console-account">
          <span className="admin-pill">
            {account.court === null ? "ALL COURTS" : `COURT ${account.court}`} · {account.username}
          </span>
          {signOutFailed && <div className="login-error">{SIGN_OUT_FAILED}</div>}
          <button type="button" className="outline-button" onClick={() => void handleSignOut()}>
            Sign out
          </button>
        </div>
      </PageTitle>
      {setup && (
        <GroupBoard
          teams={teams}
          matches={matches}
          tournamentId={setup.tournamentId}
          disabled={offline}
          onInitialize={setup.initializeTournament}
          onGenerateSchedule={setup.createSchedule}
        />
      )}
      {setup && <MatchTimesPanel matches={matches} teams={currentTeams} disabled={offline} />}
      {setup && (
        <TieDecisions
          teams={currentTeams}
          matches={matches}
          groupOrders={groupOrders}
          disabled={offline}
        />
      )}
      {setup && <RandomResults disabled={offline} />}
      {setup && <AnnouncementsPanel disabled={offline} />}
      <div className="admin-grid">
        <section className="admin-panel">
          <label>SELECT MATCH</label>
          <MatchPicker
            matches={matches}
            teams={currentTeams}
            selectedId={selected?.id}
            onSelect={(id) => {
              setSelectedId(id);
              setScorerFor(null);
              setCardFor(null);
              setGoalError("");
            }}
            fixedCourt={account.court}
          />
          {selected && (
            <>
              <MatchStateBanner match={selected} />
              <div className="control-score">
                {(["homeScore", "awayScore"] as const).map((side) => (
                  <div key={side}>
                    <TeamBadge
                      id={side === "homeScore" ? selected.homeTeamId : selected.awayTeamId}
                    />
                    <button
                      type="button"
                      disabled={offline || selected.status === "SCHEDULED"}
                      onClick={() => changeScore(side, -1)}
                    >
                      −
                    </button>
                    <b>{selected[side]}</b>
                    <button
                      type="button"
                      disabled={offline || selected.status === "SCHEDULED"}
                      onClick={() => changeScore(side, 1)}
                    >
                      +
                    </button>
                  </div>
                ))}
                {selected.status === "SCHEDULED" && (
                  <p className="muted">Start the match to record goals.</p>
                )}
              </div>
              <div className="card-entry-controls">
                {([selected.homeTeamId, selected.awayTeamId] as const).map((teamId) => (
                  <div className="card-entry-team" key={teamId}>
                    <TeamBadge id={teamId} />
                    <div>
                      <button
                        type="button"
                        className="yellow-card-button"
                        disabled={offline || selected.status === "SCHEDULED"}
                        onClick={() => setCardFor({ teamId, color: "YELLOW" })}
                      >
                        Yellow card
                      </button>
                      <button
                        type="button"
                        className="red-card-button"
                        disabled={offline || selected.status === "SCHEDULED"}
                        onClick={() => setCardFor({ teamId, color: "RED" })}
                      >
                        Red card
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <CardList match={selected} disabled={offline} />
              {cardFor && (
                <CardPicker
                  key={`${selected.id}:${cardFor.teamId}:${cardFor.color}`}
                  match={selected}
                  teamId={cardFor.teamId}
                  color={cardFor.color}
                  onClose={() => setCardFor(null)}
                />
              )}
              {goalError && <div className="login-error">{goalError}</div>}
              {tracksScorers(selected) && (
                <GoalList
                  match={selected}
                  disabled={offline}
                  onChange={(goal) => setScorerFor({ teamId: goal.teamId, goalId: goal.id })}
                />
              )}
              {scorerFor && (
                <ScorerPicker
                  key={`${selected.id}:${scorerFor.teamId}:${scorerFor.goalId ?? "new"}`}
                  match={selected}
                  teamId={scorerFor.teamId}
                  goalId={scorerFor.goalId}
                  onClose={closeScorer}
                />
              )}
              <PenaltyShootout
                match={selected}
                disabled={offline}
                onChange={(patch) => updateMatch(selected.id, patch)}
              />
              <div className="control-actions">
                {selected.status === "SCHEDULED" && (
                  <button
                    type="button"
                    className="primary-button"
                    disabled={offline}
                    onClick={() => changeStatus("LIVE")}
                  >
                    ▶ Start match
                  </button>
                )}
                {selected.status === "LIVE" && (
                  <button
                    type="button"
                    className="outline-button"
                    disabled={offline}
                    onClick={() => changeStatus("PAUSED")}
                  >
                    Ⅱ Pause
                  </button>
                )}
                {selected.status === "PAUSED" && (
                  <button
                    type="button"
                    className="primary-button"
                    disabled={offline}
                    onClick={() => changeStatus("LIVE")}
                  >
                    ▶ Resume
                  </button>
                )}
                {(selected.status === "LIVE" || selected.status === "PAUSED") && (
                  <button
                    type="button"
                    className="danger-button"
                    disabled={offline || needsPenaltyWinner({ ...selected, status: "FINISHED" })}
                    onClick={() => changeStatus("FINISHED")}
                  >
                    ■ Finish match
                  </button>
                )}
              </div>
            </>
          )}
        </section>
        {setup && (
          <section className="admin-panel setup-panel">
            <label>SUPERADMIN SETUP</label>
            <h3>Seed knockout teams (for testing)</h3>
            <p>
              Teams move into the knockout stage automatically when a group finishes and when a
              knockout match ends. For testing, this button fills the Round of 16 from the current
              standings even if the groups are not finished. Kick-off times do not change.
            </p>
            <ScheduleCheck matches={matches} />
            <button
              type="button"
              className="primary-button"
              disabled={offline}
              onClick={setup.generateSchedule}
            >
              ✦ Seed knockout teams
            </button>
            <ResetButton onReset={setup.resetTournament} disabled={offline} />
            <h3>Registration data</h3>
            <p>All registered teams with leader contacts and players (one row per player).</p>
            <a
              className="outline-button"
              href={tournamentScopedUrl("/api/admin/registrations.csv")}
              download
            >
              Download CSV
            </a>
            <h3>Matches and groups</h3>
            <p>
              Matches: one row per match (Japan time, scores, penalties, status). Groups: the
              standings of groups A–H (one row per team).
            </p>
            <div className="csv-buttons">
              <a
                className="outline-button"
                href={tournamentScopedUrl("/api/admin/matches.csv")}
                download
              >
                Matches CSV
              </a>
              <a
                className="outline-button"
                href={tournamentScopedUrl("/api/admin/groups.csv")}
                download
              >
                Groups CSV
              </a>
            </div>
          </section>
        )}
      </div>
    </>
  );
}

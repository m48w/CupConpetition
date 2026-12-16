import { useMemo, useState } from "react";
import type { Match, Team } from "../../../types";
import { ApiError, requestJson } from "../../../utils/http";
import {
  applyMatchTimes,
  COURT_COUNT,
  jstClock,
  MatchTimeError,
  matchEndMs,
  matchStartFromClock,
  TBD,
  type MatchTimeChange,
} from "../../tournament/schedule";

const STAGE_LABELS: Record<Match["stage"], string> = {
  GROUP: "Group",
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

interface Draft {
  court: number;
  clock: string;
}

/**
 * 試合の開始時刻とコートを Super Admin が直す表（2026-12-16）。
 * 何行か直してから「Save changes」でまとめて保存する。直すのはその試合だけで、ほかはずらさない。
 * 同じコートで重なるときは保存させない（サーバーも同じ決まりで確かめる）。
 */
export function MatchTimesPanel({
  matches,
  teams,
  disabled,
}: {
  matches: Match[];
  teams: Team[];
  disabled: boolean;
}) {
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [courtFilter, setCourtFilter] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const teamName = (id: string) =>
    id === TBD ? "TBD" : (teams.find((team) => team.id === id)?.name ?? "TBD");

  const ordered = useMemo(
    () =>
      [...matches].sort(
        (a, b) => Date.parse(a.scheduledStart) - Date.parse(b.scheduledStart) || a.court - b.court,
      ),
    [matches],
  );

  // 今の値と違う行だけを、保存する変更にする。
  const { changes, problem } = useMemo(() => {
    const list: MatchTimeChange[] = [];
    for (const match of matches) {
      const draft = drafts[match.id];
      if (!draft) continue;
      const start = matchStartFromClock(draft.clock);
      if (!start)
        return {
          changes: list,
          problem: `${match.id}: enter the start time as 24-hour HH:MM (for example 18:33).`,
        };
      if (draft.court === match.court && Date.parse(start) === Date.parse(match.scheduledStart)) {
        continue;
      }
      list.push({ id: match.id, scheduledStart: start, court: draft.court });
    }
    if (list.length === 0) return { changes: list, problem: "" };
    try {
      applyMatchTimes(matches, list);
      return { changes: list, problem: "" };
    } catch (reason) {
      return {
        changes: list,
        problem: reason instanceof MatchTimeError ? reason.message : String(reason),
      };
    }
  }, [drafts, matches]);
  const changedIds = new Set(changes.map((change) => change.id));

  if (matches.length === 0) {
    return (
      <section className="admin-panel match-times">
        <label>MATCH TIMES</label>
        <p className="muted">Generate the schedule first.</p>
      </section>
    );
  }

  const update = (match: Match, next: Partial<Draft>) => {
    setNotice("");
    setError("");
    setDrafts((current) => ({
      ...current,
      [match.id]: {
        court: current[match.id]?.court ?? match.court,
        clock: current[match.id]?.clock ?? jstClock(Date.parse(match.scheduledStart)),
        ...next,
      },
    }));
  };

  const save = async () => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestJson("/api/admin/match-times", {
        method: "PUT",
        body: JSON.stringify({ changes }),
      });
      setDrafts({});
      setNotice(`Saved ${changes.length} match${changes.length > 1 ? "es" : ""}.`);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "The changes could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  const visible = ordered.filter((match) => {
    const court = drafts[match.id]?.court ?? match.court;
    return courtFilter === null || court === courtFilter;
  });

  return (
    <section className="admin-panel match-times">
      <label>MATCH TIMES</label>
      <p className="muted">
        Change the start time or court of a match. Only that match changes. Matches that have
        started cannot be changed.
      </p>
      <div className="match-times-tools">
        <span>Court</span>
        {[null, ...Array.from({ length: COURT_COUNT }, (_, index) => index + 1)].map((court) => (
          <button
            key={court ?? "all"}
            type="button"
            className={`outline-button${courtFilter === court ? " active" : ""}`}
            aria-pressed={courtFilter === court}
            onClick={() => setCourtFilter(court)}
          >
            {court === null ? "All" : court}
          </button>
        ))}
      </div>
      <div className="match-times-scroll">
        <table className="match-times-table">
          <thead>
            <tr>
              <th>Match</th>
              <th>Stage</th>
              <th>Teams</th>
              <th>Court</th>
              <th>Start</th>
              <th>End</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((match) => {
              const draft = drafts[match.id];
              const court = draft?.court ?? match.court;
              const clock = draft?.clock ?? jstClock(Date.parse(match.scheduledStart));
              const start = matchStartFromClock(clock);
              const end = start ? jstClock(matchEndMs({ ...match, scheduledStart: start })) : "—";
              const editable = match.status === "SCHEDULED";
              return (
                <tr key={match.id} className={changedIds.has(match.id) ? "changed" : undefined}>
                  <th scope="row">
                    {match.id}
                    {changedIds.has(match.id) && (
                      <span className="match-times-changed">changed</span>
                    )}
                  </th>
                  <td>
                    {STAGE_LABELS[match.stage]}
                    {match.groupId ? ` ${match.groupId}` : ""}
                  </td>
                  <td>
                    {teamName(match.homeTeamId)} vs {teamName(match.awayTeamId)}
                  </td>
                  <td>
                    {editable ? (
                      <select
                        aria-label={`Court for ${match.id}`}
                        value={court}
                        disabled={disabled || busy}
                        onChange={(event) => update(match, { court: Number(event.target.value) })}
                      >
                        {Array.from({ length: COURT_COUNT }, (_, index) => index + 1).map(
                          (value) => (
                            <option key={value} value={value}>
                              Court {value}
                            </option>
                          ),
                        )}
                      </select>
                    ) : (
                      `Court ${match.court}`
                    )}
                  </td>
                  <td>
                    {editable ? (
                      // 24時間の HH:MM（端末の言語で AM/PM にならないように、時刻の入力欄は使わない）。
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        placeholder="HH:MM"
                        className="match-times-clock"
                        aria-label={`Start time for ${match.id} (24-hour HH:MM)`}
                        value={clock}
                        disabled={disabled || busy}
                        onChange={(event) => update(match, { clock: event.target.value })}
                      />
                    ) : (
                      clock
                    )}
                  </td>
                  <td>{end}</td>
                  <td>{STATUS_LABELS[match.status]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {problem && (
        <p className="registration-error" role="alert">
          {problem}
        </p>
      )}
      {error && (
        <p className="registration-error" role="alert">
          {error}
        </p>
      )}
      {notice && <p className="match-times-notice">{notice}</p>}
      <div className="match-times-actions">
        <button
          type="button"
          className="primary-button"
          disabled={disabled || busy || changes.length === 0 || Boolean(problem)}
          onClick={() => void save()}
        >
          Save changes{changes.length > 0 ? ` (${changes.length})` : ""}
        </button>
        <button
          type="button"
          className="outline-button"
          disabled={busy || Object.keys(drafts).length === 0}
          onClick={() => {
            setDrafts({});
            setError("");
          }}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}

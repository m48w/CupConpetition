import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PageTitle } from "../components/ui/PageTitle";
import { BackNumber, TeamBadge, useTeams } from "../features/tournament";
import { FixtureCard } from "../features/tournament";
import { ClubLogo } from "../features/registration/ClubLogo";
import type { Match, SessionInfo } from "../types";
import { requestJson } from "../utils/http";
import { TeamContact, TeamEditor, type AdminTeam } from "../features/registration/TeamEditor";
import { useRegisteredTeams } from "../features/registration/useRegisteredTeams";
import { useI18n } from "../i18n/useI18n";
import { NotFound } from "./NotFound";

export function Teams({ session }: { session: SessionInfo | null }) {
  const { t } = useI18n();
  const { teams: loaded, failed, reload } = useRegisteredTeams();
  const registeredTeams = loaded ?? [];
  const registrationError = failed ? ("teams.loadError" as const) : "";
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedTeam = registeredTeams.find((team) => team.id === selectedId) ?? null;
  // Admin（Super Admin・SubAdmin）だけ: 連絡先と編集。
  const [adminTeams, setAdminTeams] = useState<AdminTeam[] | null>(null);
  const [editing, setEditing] = useState(false);
  const adminTeam = adminTeams?.find((team) => team.id === selectedId) ?? null;
  // Admin だけ: 選手が0人のチームに絞り込む（2026-12-16）。保存しない。
  const [onlyNoPlayers, setOnlyNoPlayers] = useState(false);
  const noPlayerTeams = registeredTeams.filter((team) => team.members.length === 0);
  const showNoPlayers = Boolean(session) && onlyNoPlayers;
  const visibleTeams = showNoPlayers ? noPlayerTeams : registeredTeams;

  const loadAdminTeams = useCallback(async () => {
    const result = await requestJson<{ teams: AdminTeam[] }>("/api/admin/teams");
    setAdminTeams(result.teams);
  }, []);

  useEffect(() => {
    if (!session || !selectedId) return;
    let alive = true;
    requestJson<{ teams: AdminTeam[] }>("/api/admin/teams")
      .then((result) => {
        if (alive) setAdminTeams(result.teams);
      })
      .catch(() => {
        if (alive) setAdminTeams([]);
      });
    return () => {
      alive = false;
    };
  }, [session, selectedId]);

  const close = useCallback(() => {
    setSelectedId(null);
    setEditing(false);
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedId, close]);

  return (
    <>
      <PageTitle eyebrow={t("teams.eyebrow")} title={t("teams.title")} />
      <section className="team-directory-section">
        <div className="section-heading">
          <h2>{t("teams.registered.title")}</h2>
          <div className="team-directory-tools">
            <span className="muted">{t("common.teams", { count: registeredTeams.length })}</span>
            {session && !registrationError && loaded && (
              <button
                type="button"
                className={`outline-button no-players-filter${showNoPlayers ? " active" : ""}`}
                aria-pressed={showNoPlayers}
                onClick={() => setOnlyNoPlayers((value) => !value)}
              >
                No players ({noPlayerTeams.length})
              </button>
            )}
          </div>
        </div>
        {registrationError ? (
          <p className="registration-error" role="alert">
            {t(registrationError)}
          </p>
        ) : showNoPlayers && visibleTeams.length === 0 ? (
          <p className="empty-state">All teams have players.</p>
        ) : visibleTeams.length ? (
          <div className="team-directory">
            {visibleTeams.map((team) => (
              <button
                className="team-directory-card registered-team-card"
                key={team.id}
                type="button"
                aria-label={t("teams.view", { team: team.teamName })}
                onClick={() => setSelectedId(team.id)}
              >
                <ClubLogo
                  className="registered-team-logo"
                  logoId={team.logoId}
                  alt={t("common.logoAlt", { name: team.clubName })}
                />
                <strong>{team.teamName}</strong>
              </button>
            ))}
          </div>
        ) : (
          <p className="empty-state">{t("teams.none")}</p>
        )}
      </section>
      {selectedTeam && (
        <div className="team-roster-overlay">
          <section
            className="team-roster-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-roster-title"
          >
            <header className="team-roster-header">
              <h2 id="team-roster-title">{selectedTeam.teamName}</h2>
              <div>
                {session && adminTeam && (
                  <label className="switch team-roster-edit">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={editing}
                      onChange={(event) => setEditing(event.target.checked)}
                    />
                    <span className="switch-track" aria-hidden="true" />
                    <span>Edit</span>
                  </label>
                )}
                <button
                  className="team-roster-close"
                  type="button"
                  aria-label={t("teams.closeDetails")}
                  onClick={close}
                >
                  ×
                </button>
              </div>
            </header>
            {session && adminTeam && editing ? (
              <TeamEditor
                key={adminTeam.id}
                team={adminTeam}
                session={session}
                onCancel={() => setEditing(false)}
                onSaved={async () => {
                  await Promise.all([reload(), loadAdminTeams()]);
                  setEditing(false);
                }}
                onDeleted={async () => {
                  close();
                  await Promise.all([reload(), loadAdminTeams()]);
                }}
              />
            ) : (
              <div className="team-roster-content">
                <div className="team-roster-side">
                  <ClubLogo
                    className="team-roster-logo"
                    logoId={selectedTeam.logoId}
                    alt={t("common.logoAlt", { name: selectedTeam.teamName })}
                  />
                  {session && adminTeam && <TeamContact team={adminTeam} />}
                </div>
                <section className="team-roster-list">
                  <h3>{t("teams.members.title")}</h3>
                  {selectedTeam.members.length ? (
                    <ol>
                      {selectedTeam.members.map((member) => (
                        <li key={`${member.backNumber}-${member.name}`}>
                          <BackNumber value={member.backNumber} />
                          <strong>{member.name}</strong>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="muted">{t("teams.members.none")}</p>
                  )}
                </section>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export function TeamDetail({ matches }: { matches: Match[] }) {
  const { t } = useI18n();
  const { teamId } = useParams();
  const team = useTeams().find((item) => item.id === teamId);
  if (!team) return <NotFound />;

  const teamMatches = matches.filter(
    (match) => match.homeTeamId === team.id || match.awayTeamId === team.id,
  );
  return (
    <>
      <PageTitle eyebrow={t("common.group", { id: team.groupId })} title={team.name}>
        <Link className="outline-button" to="/teams">
          {t("teams.all")}
        </Link>
      </PageTitle>
      <section className="team-profile">
        <TeamBadge id={team.id} showName={false} />
        <div>
          <h2>{team.name}</h2>
          <p>{t("common.group", { id: team.groupId })}</p>
        </div>
      </section>
      <section className="section-block">
        <div className="section-heading">
          <h2>{t("teams.matches")}</h2>
        </div>
        <div className="fixtures-list">
          {teamMatches.map((match) => (
            <FixtureCard match={match} key={match.id} />
          ))}
        </div>
      </section>
    </>
  );
}

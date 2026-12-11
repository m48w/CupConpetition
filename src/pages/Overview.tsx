import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FixtureCard, isOnPitch, useTeams } from "../features/tournament";
import { useI18n } from "../i18n/useI18n";
import { MyTeamCard } from "../features/tournament/components/MyTeamCard";
import { useMyTeam } from "../features/tournament/hooks/useMyTeam";
import { TournamentInfoSection } from "../features/info/TournamentInfoSection";
import type { HomeContent, HomeSection, Match, SessionInfo } from "../types";
import { DEFAULT_HOME_CONTENT, pickText } from "../features/home/content";
import { MatchRulesFields, RulesFields, SectionEditor } from "../features/home/HomeContentEditors";
import type { ReactNode } from "react";
import { ClubLogo } from "../features/registration/ClubLogo";
import { useRegisteredTeams } from "../features/registration/useRegisteredTeams";

/** Super Admin のときだけ Edit を付ける。 */
function Editable<S extends HomeSection>({
  enabled,
  section,
  value,
  fields,
  view,
}: {
  enabled: boolean;
  section: S;
  value: HomeContent[S];
  fields: (draft: HomeContent[S], setDraft: (next: HomeContent[S]) => void) => ReactNode;
  view: ReactNode;
}) {
  if (!enabled) return <>{view}</>;
  return (
    <SectionEditor section={section} value={value} view={view}>
      {fields}
    </SectionEditor>
  );
}

/** 最初の試合（2026-12-20 9:00 JST）。カウントダウンはここまで。 */
const EVENT_DATE = new Date("2026-12-20T00:00:00.000Z");

function getCountdown(now: number) {
  const remaining = Math.max(0, EVENT_DATE.getTime() - now);
  return {
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining % 86_400_000) / 3_600_000),
    minutes: Math.floor((remaining % 3_600_000) / 60_000),
    seconds: Math.floor((remaining % 60_000) / 1_000),
    started: remaining === 0,
  };
}

const UNITS = [
  ["days", "home.countdown.days"],
  ["hours", "home.countdown.hours"],
  ["minutes", "home.countdown.minutes"],
  ["seconds", "home.countdown.seconds"],
] as const;

export function Overview({
  matches,
  homeContent,
  session,
}: {
  matches: Match[];
  homeContent: HomeContent | null;
  session: SessionInfo | null;
}) {
  const { lang, t } = useI18n();
  const content = homeContent ?? DEFAULT_HOME_CONTENT;
  const superadmin = session?.role === "superadmin";
  const teams = useTeams();
  // Teams 欄は、グループ分けの前も後も登録チームを出す（2026-12-11）。Favorite Team は試合用の teams のまま。
  const { teams: registeredTeams, failed: registeredFailed } = useRegisteredTeams();
  const live = matches.filter(isOnPitch);
  const { myTeam, chooseMyTeam } = useMyTeam(teams);
  const [now, setNow] = useState(() => Date.now());
  const countdown = getCountdown(now);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <>
      {live.length > 0 && (
        <section className="overview-section live-now">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <i className="live-dot" /> {t("home.live.eyebrow")}
              </div>
              <h2>{t("home.live.title")}</h2>
            </div>
            <Link className="outline-button" to="/live">
              {t("home.live.all")}
            </Link>
          </div>
          <div className="fixtures-list">
            {live.map((match) => (
              <FixtureCard match={match} key={match.id} />
            ))}
          </div>
        </section>
      )}
      <MyTeamCard teams={teams} matches={matches} myTeam={myTeam} onChoose={chooseMyTeam} />
      {/* 大会が始まったら（2026-12-20 9:00 JST）カウントダウンは出さない。 */}
      {!countdown.started && (
        <section className="overview-countdown">
          <h1>{t("home.countdown.title")}</h1>
          <p className="countdown-date">{t("home.countdown.date")}</p>
          <div className="countdown-clock" aria-label={t("home.countdown.aria")}>
            {UNITS.map(([unit, label]) => (
              <div className="countdown-unit" key={unit}>
                <strong>{String(countdown[unit]).padStart(2, "0")}</strong>
                <span>{t(label)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="overview-section">
        <div className="section-heading">
          <div>
            <h2>{t("home.teams.title")}</h2>
          </div>
          <Link className="outline-button" to="/teams">
            {t("home.teams.viewAll")}
          </Link>
        </div>
        {registeredFailed ? (
          <p className="registration-error" role="alert">
            {t("teams.loadError")}
          </p>
        ) : registeredTeams?.length === 0 ? (
          <p className="muted">{t("teams.none")}</p>
        ) : (
          <div className="team-logo-strip" aria-label={t("home.teams.title")}>
            {(registeredTeams ?? []).map((team) => (
              <div className="team-logo-tile" key={team.id}>
                <ClubLogo
                  className="home-team-logo"
                  logoId={team.logoId}
                  alt={t("common.logoAlt", { name: team.clubName })}
                />
                <span>{team.teamName}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 試合時間と順位の決め方（2026-12-07）。表示だけ。日程・タイマーのデータは変えていない。
          中身は Super Admin が Edit で直せる（homeContent）。 */}
      <section className="overview-section match-rules-section">
        <div className="section-heading">
          <div>
            <h2>{t("home.matchRules.title")}</h2>
          </div>
        </div>
        <Editable
          enabled={superadmin}
          section="matchRules"
          value={content.matchRules}
          fields={(draft, setDraft) => <MatchRulesFields draft={draft} setDraft={setDraft} />}
          view={
            <div className="match-rules">
              <div>
                <h3>{t("home.matchRules.duration")}</h3>
                <dl className="match-rules-durations">
                  {content.matchRules.durations.map((row, index) => (
                    <div key={index} className="match-rules-duration">
                      <dt>{pickText(row.label, lang)}</dt>
                      <dd>{pickText(row.value, lang)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <h3>{t("home.matchRules.standings")}</h3>
                <p className="muted">{pickText(content.matchRules.standingsIntro, lang)}</p>
                <ol className="match-rules-order">
                  {content.matchRules.standings.map((row, index) => (
                    <li key={index}>{pickText(row, lang)}</li>
                  ))}
                </ol>
                <p className="muted">{pickText(content.matchRules.standingsNote, lang)}</p>
              </div>
            </div>
          }
        />
      </section>

      <section className="overview-section rules-section">
        <div className="section-heading">
          <div>
            <h2>{t("home.rules.title")}</h2>
          </div>
        </div>
        <Editable
          enabled={superadmin}
          section="rules"
          value={content.rules}
          fields={(draft, setDraft) => <RulesFields draft={draft} setDraft={setDraft} />}
          view={
            content.rules.length > 0 ? (
              <ol className="competition-rules">
                {content.rules.map((row, index) => (
                  <li key={index}>{pickText(row, lang)}</li>
                ))}
              </ol>
            ) : (
              <div className="rules-placeholder">
                <p>{t("home.rules.soon")}</p>
              </div>
            )
          }
        />
      </section>

      <TournamentInfoSection info={content.info} editable={superadmin} />
    </>
  );
}

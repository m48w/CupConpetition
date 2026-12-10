import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { EVENT_BASE_PATH, tournamentScopedUrl } from "../config";
import { shrinkLogo } from "../utils/image";
import { EVENT_LOGO_SRC } from "../components/ui/brand";
import { AnnouncementBar } from "../components/ui/AnnouncementBar";
import { LanguageSwitch } from "../components/ui/LanguageSwitch";
import { useAnnouncements } from "../components/ui/useAnnouncements";
import { errorKey } from "../i18n/errors";
import type { MessageKey } from "../i18n/messages";
import { useI18n } from "../i18n/useI18n";
import {
  isAcceptingTeams,
  useRegistrationStatus,
} from "../features/registration/useRegistrationStatus";
import { requestJson } from "../utils/http";

const SUMMARY_KEY = "velocity-registration-summary";
const CLUB_KEY = "velocity-registration-club";
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

interface TeamSummary {
  id: string;
  clubId: string;
  clubName: string;
  teamName: string;
  representativeName?: string;
  createdAt: string;
  memberCount: number;
  logoId: string | null;
}

/** 選んだロゴのファイルとプレビュー用の URL。 */
interface LogoChoice {
  file: File;
  preview: string;
}

interface TeamDraft {
  name: string;
  logo: LogoChoice | null;
}

/** ロゴのファイルが使えるか。使えなければ表示する文のキー。 */
function logoProblem(file: File | null | undefined): MessageKey | null {
  if (!file || file.size === 0) return "reg.err.noLogo";
  if (!LOGO_TYPES.includes(file.type)) return "reg.err.logoType";
  // 元のファイルは 5MB まで。送る前に 256px の WebP に縮める（サーバーの上限は 1MB のまま）。
  if (file.size > 5_000_000) return "reg.err.logoSize";
  return null;
}

/** オン・オフのスイッチ（Matches と同じ形）。 */
function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="switch">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="switch-track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}

function RegistrationLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const announcements = useAnnouncements();
  return (
    <main className="registration-shell">
      <header className="registration-header">
        <div className="registration-header-left">
          <img src={EVENT_LOGO_SRC} alt="Velocity FC" width="48" height="48" />
          <div>
            <strong>VELOCITY CUP 2026</strong>
            <span>{t("reg.header.sub")}</span>
          </div>
        </div>
        <div className="registration-header-actions">
          <LanguageSwitch />
          <a href={`${EVENT_BASE_PATH}/`} className="admin-toggle registration-back-btn">
            {t("reg.back")}
          </a>
        </div>
      </header>
      <AnnouncementBar announcements={announcements} />
      {children}
      <footer>Copyright © 2026 M48W</footer>
    </main>
  );
}

function RegistrationForm() {
  const { t } = useI18n();
  const registrationStatus = useRegistrationStatus();
  const accepting = isAcceptingTeams(registrationStatus);
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [multiTeam, setMultiTeam] = useState(false);
  const [multiLogo, setMultiLogo] = useState(false);
  const [teams, setTeams] = useState<TeamDraft[]>([{ name: "", logo: null }]);
  const [sharedLogo, setSharedLogo] = useState<LogoChoice | null>(null);
  const sharedLogoInput = useRef<HTMLInputElement>(null);
  const previews = useRef(new Set<string>());
  const perTeamLogo = multiTeam && multiLogo;

  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function choose(file: File | null): LogoChoice | null {
    if (!file) return null;
    const preview = URL.createObjectURL(file);
    previews.current.add(preview);
    return { file, preview };
  }

  function updateTeam(index: number, change: Partial<TeamDraft>) {
    setTeams((current) =>
      current.map((team, teamIndex) => (teamIndex === index ? { ...team, ...change } : team)),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const entered = (multiTeam ? teams : teams.slice(0, 1))
      .map((team) => ({ ...team, name: team.name.trim() }))
      .filter((team) => team.name);
    if (!entered.length) {
      setError(t("reg.err.noTeams"));
      return;
    }
    const problem = perTeamLogo
      ? entered
          .map((team) => logoProblem(team.logo?.file))
          .map((key) => (key === "reg.err.noLogo" ? "reg.err.noTeamLogo" : key))
          .find(Boolean)
      : logoProblem(sharedLogo?.file);
    if (problem) {
      setError(t(problem));
      return;
    }
    setBusy(true);
    const body: Record<string, unknown> = {
      representativeName: form.get("representativeName"),
      email: form.get("email"),
      phone: form.get("phone"),
    };
    try {
      if (multiTeam) body.clubName = form.get("clubName");
      if (perTeamLogo) {
        body.teams = await Promise.all(
          entered.map(async (team) => {
            const shrunk = await shrinkLogo(team.logo!.file);
            return {
              teamName: team.name,
              logoContentType: shrunk.contentType,
              logoDataBase64: shrunk.dataBase64,
            };
          }),
        );
      } else {
        body.teamNames = entered.map((team) => team.name);
        const shrunk = await shrinkLogo(sharedLogo!.file);
        body.logoContentType = shrunk.contentType;
        body.logoDataBase64 = shrunk.dataBase64;
      }
      const result = await requestJson<{
        registration?: TeamSummary;
        registrations?: TeamSummary[];
      }>("/api/registration/teams", { method: "POST", body: JSON.stringify(body) });
      const registrations =
        result.registrations ?? (result.registration ? [result.registration] : []);
      if (!registrations.length) {
        setError(t("reg.err.noTeams"));
        return;
      }
      sessionStorage.setItem(SUMMARY_KEY, JSON.stringify(registrations));
      navigate("/complete");
    } catch (reason) {
      setError(t(errorKey(reason, "reg.err.save")));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="registration-card">
      {/* 見出しの文字は画面に出さず、読み上げ用にだけ残す */}
      <div className="sr-only">
        <h1>{t("reg.form.title")}</h1>
      </div>
      {!accepting && registrationStatus && (
        <p className="registration-error" role="status">
          {t(registrationStatus.teamRegistrationClosed ? "status.closed" : "status.full")}
        </p>
      )}
      {accepting && (
        <form className="registration-form" onSubmit={(event) => void submit(event)}>
          <div className="registration-switches">
            <Switch
              checked={multiTeam}
              label={t("reg.multiTeam")}
              onChange={(checked) => {
                setMultiTeam(checked);
                if (!checked) {
                  setMultiLogo(false);
                  setTeams((current) => current.slice(0, 1));
                }
              }}
            />
            {multiTeam && (
              <Switch checked={multiLogo} label={t("reg.multiLogo")} onChange={setMultiLogo} />
            )}
          </div>
          {multiTeam && (
            <label>
              {t("reg.clubName")}
              <input
                name="clubName"
                autoComplete="organization"
                maxLength={120}
                defaultValue={sessionStorage.getItem(CLUB_KEY) ?? ""}
                required
              />
            </label>
          )}
          <div className="registration-team-names">
            {teams.map((team, index) => (
              <label className="registration-team-name" key={index}>
                <span>
                  {index === 0 ? t("reg.teamName") : t("reg.teamNameN", { n: index + 1 })}
                </span>
                <div className="registration-team-name-control">
                  <input
                    autoComplete="organization-title"
                    maxLength={120}
                    value={team.name}
                    onChange={(event) => updateTeam(index, { name: event.target.value })}
                    required
                  />
                  {perTeamLogo && (
                    <TeamLogoButton
                      logo={team.logo}
                      label={t("reg.teamLogo", { n: index + 1 })}
                      onChoose={(file) => updateTeam(index, { logo: choose(file) })}
                    />
                  )}
                  {multiTeam && index === teams.length - 1 && teams.length < 40 && (
                    <button
                      className="registration-add-team"
                      type="button"
                      aria-label={t("reg.addTeam")}
                      onClick={() => setTeams((current) => [...current, { name: "", logo: null }])}
                    >
                      +
                    </button>
                  )}
                  {multiTeam && teams.length > 1 && (
                    <button
                      className="registration-remove-team"
                      type="button"
                      aria-label={t("reg.removeTeam", { n: index + 1 })}
                      onClick={() =>
                        setTeams((current) => current.filter((_, teamIndex) => teamIndex !== index))
                      }
                    >
                      −
                    </button>
                  )}
                </div>
              </label>
            ))}
          </div>
          <label>
            {t("reg.repName")}
            <input name="representativeName" autoComplete="name" maxLength={120} />
          </label>
          <label>
            {t("reg.phone")}
            <input name="phone" type="tel" autoComplete="tel" />
          </label>
          <label>
            {t("reg.email")}
            <input name="email" type="email" autoComplete="email" maxLength={254} />
          </label>
          {!perTeamLogo && (
            <div className="registration-logo-field">
              <div className="registration-logo-heading">
                <span>{t("reg.logo")}</span>
                <small>{t("reg.required")}</small>
              </div>
              <input
                ref={sharedLogoInput}
                className="registration-logo-input"
                type="file"
                accept={LOGO_TYPES.join(",")}
                aria-required="true"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => setSharedLogo(choose(event.target.files?.[0] ?? null))}
              />
              <div className={`registration-logo-picker${sharedLogo ? " has-logo" : ""}`}>
                {sharedLogo ? (
                  <img src={sharedLogo.preview} alt={t("reg.logo.previewAlt")} />
                ) : (
                  <div className="registration-logo-placeholder" aria-hidden="true">
                    <span>＋</span>
                  </div>
                )}
                <div className="registration-logo-copy">
                  <strong>{sharedLogo?.file.name ?? t("reg.logo.add")}</strong>
                  <span>
                    {sharedLogo
                      ? t("reg.logo.size", { size: (sharedLogo.file.size / 1024).toFixed(0) })
                      : t("reg.logo.hint")}
                  </span>
                </div>
                <button
                  className="outline-button registration-logo-action"
                  type="button"
                  onClick={() => sharedLogoInput.current?.click()}
                >
                  {sharedLogo ? t("reg.logo.change") : t("reg.logo.choose")}
                </button>
                {sharedLogo && (
                  <button
                    className="registration-logo-clear"
                    type="button"
                    aria-label={t("reg.logo.remove")}
                    onClick={() => {
                      setSharedLogo(null);
                      if (sharedLogoInput.current) sharedLogoInput.current.value = "";
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          )}
          {error && (
            <p className="registration-error" role="alert">
              {error}
            </p>
          )}
          <button className="primary-button" disabled={busy}>
            {busy
              ? t("reg.submitting")
              : multiTeam && teams.length > 1
                ? t("reg.submitMany")
                : t("reg.submitOne")}
          </button>
        </form>
      )}
    </section>
  );
}

/** Multi logo のとき、チーム名の横に置くロゴのボタン（選ぶとプレビューになる）。 */
function TeamLogoButton({
  logo,
  label,
  onChoose,
}: {
  logo: LogoChoice | null;
  label: string;
  onChoose: (file: File | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        className="registration-logo-input"
        type="file"
        accept={LOGO_TYPES.join(",")}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => onChoose(event.target.files?.[0] ?? null)}
      />
      <button
        className={`registration-team-logo${logo ? " has-logo" : ""}`}
        type="button"
        aria-label={label}
        title={label}
        onClick={() => input.current?.click()}
      >
        {logo ? <img src={logo.preview} alt="" /> : <span aria-hidden="true">Logo</span>}
      </button>
    </>
  );
}

function RegistrationComplete() {
  const { t } = useI18n();
  const summary = (() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(SUMMARY_KEY) ?? "null") as
        TeamSummary[] | TeamSummary | null;
      return Array.isArray(stored) ? stored : stored ? [stored] : null;
    } catch {
      return null;
    }
  })();
  if (!summary?.length) return <Navigate to="/" replace />;
  const firstTeam = summary[0];
  return (
    <section className="registration-card registration-complete">
      <div className="complete-mark" aria-hidden="true">
        ✓
      </div>
      <div className="eyebrow">{t("reg.done.eyebrow")}</div>
      <h1>{t("reg.done.teamTitle")}</h1>
      <dl>
        <dt>{t("reg.done.club")}</dt>
        <dd>{firstTeam.clubName}</dd>
        <dt>{summary.length > 1 ? t("reg.done.teams") : t("reg.done.team")}</dt>
        <dd>{summary.map((team) => team.teamName).join(", ")}</dd>
        {firstTeam.representativeName && (
          <>
            <dt>{t("reg.done.rep")}</dt>
            <dd>{firstTeam.representativeName}</dd>
          </>
        )}
      </dl>
      <div className="registration-complete-logos">
        {summary
          .filter(
            (team, index) =>
              team.logoId && summary.findIndex((other) => other.logoId === team.logoId) === index,
          )
          .map((team) => (
            <img
              key={team.id}
              className="registration-club-logo"
              src={tournamentScopedUrl(`/api/logos/${encodeURIComponent(team.logoId!)}`)}
              alt={t("common.logoAlt", { name: team.teamName })}
            />
          ))}
      </div>
      <Link
        className="outline-button"
        to="/"
        onClick={() => sessionStorage.setItem(CLUB_KEY, firstTeam.clubName)}
      >
        {t("reg.done.another")}
      </Link>
    </section>
  );
}

export function RegistrationApp() {
  return (
    <RegistrationLayout>
      <Routes>
        <Route path="/" element={<RegistrationForm />} />
        <Route path="/complete" element={<RegistrationComplete />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </RegistrationLayout>
  );
}

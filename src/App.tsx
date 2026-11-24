import { useEffect, useRef } from "react";
import { NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useSession } from "./features/auth";
import {
  ConnectionBanner,
  seedKnockoutTeams,
  TeamsProvider,
  useTournamentState,
} from "./features/tournament";
import { Bracket } from "./pages/Bracket";
import { AdminDashboard, AdminEntry, ProtectedAdminNotFound } from "./pages/AdminRoutes";
import { AdminRegistrations } from "./pages/AdminRegistrations";
import { Groups, GroupDetail, TopScorersPage } from "./pages/Groups";
import { Live } from "./pages/Live";
import { MatchDetail } from "./pages/MatchDetail";
import { Matches } from "./pages/Matches";
import { NotFound } from "./pages/NotFound";
import { Overview } from "./pages/Overview";
import { SubAdmin } from "./pages/SubAdmin";
import { SuperAdmin } from "./pages/SuperAdmin";
import { TeamDetail, Teams } from "./pages/Teams";
import { getTournamentId, REGISTRATION_BASE_PATH } from "./config";
import { EVENT_LOGO_SRC } from "./components/ui/brand";
import { AnnouncementBar } from "./components/ui/AnnouncementBar";
import { HeaderMenu } from "./components/ui/HeaderMenu";
import { LanguageSwitch } from "./components/ui/LanguageSwitch";
import type { MessageKey } from "./i18n/messages";
import { useI18n } from "./i18n/useI18n";
import type { Match, SessionInfo } from "./types";

/** `mobile: true` の項目をスマホの下メニューに出す。PCの左メニューには全部出す。 */
const navItems: { to: string; label: MessageKey; icon: string; mobile: boolean }[] = [
  { to: "/", label: "nav.home", icon: "⌂", mobile: true },
  { to: "/matches", label: "nav.matches", icon: "▦", mobile: true },
  // Live は下メニューの真ん中に置く。
  { to: "/live", label: "nav.live", icon: "◉", mobile: true },
  { to: "/groups", label: "nav.groups", icon: "☷", mobile: true },
  { to: "/knockout", label: "nav.knockout", icon: "⌘", mobile: true },
  { to: "/teams", label: "nav.teams", icon: "♟", mobile: false },
];

function AdminConsole({
  session,
  consoleProps,
  setup,
}: {
  session: SessionInfo;
  consoleProps: {
    signIn: (username: string, password: string) => Promise<SessionInfo>;
    onSignOut: () => Promise<boolean>;
    matches: Match[];
    teams: ReturnType<typeof useTournamentState>["teams"];
    updateMatch: (id: string, patch: Partial<Match>) => void;
    connection: ReturnType<typeof useTournamentState>["connection"];
  };
  setup: {
    tournamentId: string;
    generateSchedule: () => void;
    resetTournament: () => void;
    initializeTournament: () => void;
    createSchedule: () => void;
  };
}) {
  return session.role === "superadmin" ? (
    <SuperAdmin {...consoleProps} session={session} setup={setup} />
  ) : (
    <SubAdmin {...consoleProps} session={session} />
  );
}

function App() {
  const { t } = useI18n();
  const { session, loading, refresh, signIn, signOut } = useSession();
  const {
    matches,
    teams,
    announcements,
    groupOrders,
    goals,
    cards,
    connection,
    error,
    patchMatch,
    replaceMatches,
    reset,
    clearError,
    initializeTournament,
    generateSchedule,
  } = useTournamentState({
    onUnauthorized: refresh,
  });
  const navigate = useNavigate();
  // 試合中（LIVE）の試合があれば、メニューの Live を緑にする。
  const hasLive = matches.some((match) => match.status === "LIVE");
  // PC の左メニューをヘッダーの下に固定するため、ヘッダーの高さを CSS に渡す。
  const header = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = header.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const update = () =>
      document.documentElement.style.setProperty("--header-h", `${element.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const consoleProps = {
    signIn: async (username: string, password: string) => {
      const next = await signIn(username, password);
      clearError();
      return next;
    },
    onSignOut: async () => {
      const succeeded = await signOut();
      if (succeeded) navigate("/admin", { replace: true });
      return succeeded;
    },
    matches,
    teams,
    updateMatch: (id: string, patch: Partial<Match>) => void patchMatch(id, patch),
    connection,
  };
  const setup = {
    tournamentId: getTournamentId(),
    // テスト用: 今の順位で Round of 16 を埋める（グループが終わっていなくても）。
    generateSchedule: () => void replaceMatches(seedKnockoutTeams(teams, matches, groupOrders)),
    resetTournament: () => void reset(),
    initializeTournament: () => void initializeTournament(),
    createSchedule: () => void generateSchedule(),
  };

  return (
    <div className="app-shell">
      <div className="app-header" ref={header}>
        <ConnectionBanner connection={connection} error={error} />
        <header className="topbar">
          <img
            className="header-logo"
            src={EVENT_LOGO_SRC}
            alt="Velocity FC logo"
            width="56"
            height="56"
          />
          <button className="brand" onClick={() => navigate("/")}>
            VELOCITY CUP 2026
          </button>
          {/* PC: ボタンを並べる。スマホ・タブレット: ☰ メニューにまとめる。 */}
          <div className="admin-links header-actions-desktop">
            <LanguageSwitch />
            <a href={`${REGISTRATION_BASE_PATH}/`} className="admin-toggle header-reg-btn">
              {t("app.register")}
            </a>
          </div>
          <HeaderMenu />
        </header>
      </div>
      <div className="layout">
        <aside className="sidebar">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                ["nav-item", isActive && "active", item.to === "/live" && hasLive && "has-live"]
                  .filter(Boolean)
                  .join(" ")
              }
            >
              <span>{item.icon}</span>
              {t(item.label)}
            </NavLink>
          ))}
          <div className="sidebar-bottom">
            {session && (
              <>
                <NavLink to="/admin/dashboard" className="nav-item admin-link">
                  ✎ Edit
                </NavLink>
                {session.role === "superadmin" && (
                  <NavLink to="/admin/registrations" className="nav-item admin-link">
                    Team registrations
                  </NavLink>
                )}
              </>
            )}
          </div>
        </aside>
        <TeamsProvider teams={teams} groupOrders={groupOrders} goals={goals} cards={cards}>
          <main className="main-content">
            <AnnouncementBar announcements={announcements} />
            <Routes>
              <Route path="/" element={<Overview matches={matches} />} />
              {/* Info ページは Home の下の「大会情報」にまとめた。古いリンクは Home へ。 */}
              <Route path="/info" element={<Navigate to="/" replace />} />
              <Route path="/teams" element={<Teams />} />
              <Route path="/teams/:teamId" element={<TeamDetail matches={matches} />} />
              <Route path="/matches" element={<Matches matches={matches} />} />
              <Route path="/matches/:matchId" element={<MatchDetail matches={matches} />} />
              <Route path="/groups" element={<Groups matches={matches} />} />
              <Route path="/groups/scorers" element={<TopScorersPage matches={matches} />} />
              <Route path="/groups/:groupId" element={<GroupDetail matches={matches} />} />
              <Route path="/live" element={<Live matches={matches} />} />
              <Route path="/standings" element={<Navigate to="/groups" replace />} />
              <Route path="/knockout" element={<Bracket matches={matches} />} />
              <Route path="/bracket" element={<Navigate to="/knockout" replace />} />
              <Route
                path="/admin"
                element={
                  <AdminEntry loading={loading} session={session} signIn={consoleProps.signIn} />
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminDashboard loading={loading} session={session}>
                    {(account) => (
                      <AdminConsole session={account} consoleProps={consoleProps} setup={setup} />
                    )}
                  </AdminDashboard>
                }
              />
              <Route
                path="/admin/matches"
                element={
                  <AdminDashboard loading={loading} session={session}>
                    {(account) => (
                      <AdminConsole session={account} consoleProps={consoleProps} setup={setup} />
                    )}
                  </AdminDashboard>
                }
              />
              <Route
                path="/admin/live"
                element={
                  <AdminDashboard loading={loading} session={session}>
                    {(account) => (
                      <AdminConsole session={account} consoleProps={consoleProps} setup={setup} />
                    )}
                  </AdminDashboard>
                }
              />
              <Route
                path="/admin/registrations"
                element={
                  <AdminDashboard loading={loading} session={session}>
                    {(account) => <AdminRegistrations session={account} />}
                  </AdminDashboard>
                }
              />
              <Route path="/admin/setup" element={<Navigate to="/admin/dashboard" replace />} />
              <Route
                path="/admin/*"
                element={<ProtectedAdminNotFound loading={loading} session={session} />}
              />
              <Route path="/superadmin" element={<Navigate to="/admin" replace />} />
              <Route path="/subadmin" element={<Navigate to="/admin" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </TeamsProvider>
      </div>
      <nav className="bottom-nav">
        {navItems
          .filter((item) => item.mobile)
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                [isActive && "active", item.to === "/live" && hasLive && "has-live"]
                  .filter(Boolean)
                  .join(" ")
              }
            >
              <span>{item.icon}</span>
              {t(item.label)}
            </NavLink>
          ))}
        {session && (
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => [isActive && "active"].filter(Boolean).join(" ")}
          >
            <span>✎</span>
            Edit
          </NavLink>
        )}
      </nav>
      <footer>Copyright © 2026 M48W</footer>
    </div>
  );
}

export default App;

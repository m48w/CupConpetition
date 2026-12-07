export type Stage = "GROUP" | "R16" | "QF" | "SF" | "FINAL";
export type MatchStatus = "SCHEDULED" | "LIVE" | "PAUSED" | "FINISHED";

export interface Team {
  id: string;
  name: string;
  groupId: string;
  color: string;
  logoId?: string | null;
  /** グループ分けで登録チームから作ったときの、元の登録チームの ID。 */
  registrationTeamId?: string | null;
}

export interface Match {
  id: string;
  stage: Stage;
  groupId?: string;
  court: number;
  scheduledStart: string;
  durationMinutes: number;
  status: MatchStatus;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  timerServerStartedAt?: string;
  timerElapsedSecondsAtPause?: number;
  isPenaltyShootout?: boolean;
  penaltyHomeScore?: number;
  penaltyAwayScore?: number;
  sourceMatchIds?: string[];
}

/** 準々決勝から記録するゴール1件。Unknown player のときは選手の項目が null。 */
export interface Goal {
  id: string;
  matchId: string;
  teamId: string;
  memberId: string | null;
  playerName: string | null;
  backNumber: number | null;
  /** タイマーの分（切り上げ。12分30秒なら 13）。 */
  minute: number;
  createdAt: string;
}

export type CardColor = "YELLOW" | "RED";

/** 試合中に記録したイエロー・レッドカード（全ステージ。登録選手だけ）。 */
export interface MatchCard {
  id: string;
  matchId: string;
  teamId: string;
  memberId: string | null;
  playerName: string | null;
  backNumber: number | null;
  color: CardColor;
  minute: number;
  createdAt: string;
  /** 2枚目のイエローで自動に入れたレッドのとき、元のイエローの ID。 */
  sourceCardId?: string | null;
}

/** 得点者を選ぶための登録選手。 */
export interface Player {
  id: string;
  name: string;
  backNumber: number;
}

export type AnnouncementLevel = "info" | "warning";

/** 管理者が出すお知らせ。英語は必須、ミャンマー語は無ければ英語を表示する。 */
export interface Announcement {
  id: string;
  bodyEn: string;
  bodyMy: string;
  level: AnnouncementLevel;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** 英語とミャンマー語の文（ミャンマー語が空なら英語を出す）。 */
export interface LocalText {
  en: string;
  my: string;
}

/** Home で Super Admin が編集する欄（2026-12-07）。 */
export interface HomeContent {
  matchRules: {
    durations: { label: LocalText; value: LocalText }[];
    standingsIntro: LocalText;
    standings: LocalText[];
    standingsNote: LocalText;
  };
  /** 大会ルールの行。空なら「coming soon」の文を出す。 */
  rules: LocalText[];
  info: {
    date: LocalText;
    time: LocalText;
    venueName: LocalText;
    address: LocalText;
    addressJa: string;
    mapUrl: string;
    facebookUrl: string;
  };
}

export type HomeSection = keyof HomeContent;

export interface TournamentState {
  version: number;
  updatedAt: string;
  teams: Team[];
  matches: Match[];
  /** 表示中のお知らせ（新しい順、最大3件）。古いサーバーからは来ないことがある。 */
  announcements?: Announcement[];
  /** 同点のとき Super Admin が手で決めた順番（今の結果に合うものだけ）。グループID → チームIDの並び。 */
  groupOrders?: Record<string, string[]>;
  /** 準々決勝から記録したゴール（記録した順）。 */
  goals?: Goal[];
  /** 試合で記録したカード（記録した順）。 */
  cards?: MatchCard[];
  /** Home の編集できる欄（保存されていない欄は最初の値）。 */
  homeContent?: HomeContent;
}

/** WebSocket でサーバーが送るメッセージ。 */
export interface ServerMessage {
  type: "state";
  state: TournamentState;
}

export type Role = "superadmin" | "subadmin";

/** ログイン中の利用者。`GET /api/session` と `POST /api/login` が返す。 */
export interface SessionInfo {
  username: string;
  role: Role;
  /** SubAdmin の担当コート。Super-admin は全コートなので null。 */
  court: number | null;
}

import type { Player } from "../src/types";

type SqlStorage = DurableObjectStorage["sql"];

export interface TeamRegistrationInput {
  clubName: string;
  teamName: string;
  representativeName: string;
  email: string;
  phone: string;
  logoContentType?: string;
  logoDataBase64?: string;
}

export interface RegistrationTeamSummary {
  id: string;
  clubId: string;
  clubName: string;
  teamName: string;
  representativeName?: string;
  email?: string;
  phone?: string;
  createdAt: string;
  memberCount: number;
  logoId: string | null;
}

/** Admin 用のチーム（連絡先と選手の ID を含む）。Teams のモーダルの編集・CSV で使う。 */
export interface AdminRegistrationTeam extends RegistrationTeamSummary {
  representativeName: string;
  email: string;
  phone: string;
  members: AdminRegisteredMember[];
}

/** `PUT /api/admin/teams/:id` で保存したあとの、大会のチームに反映する名前とロゴ。 */
export interface SavedAdminTeam {
  teamName: string;
  logoId: string | null;
}

/** グループ分けの候補になる登録チーム。 */
export interface GroupCandidate {
  id: string;
  teamName: string;
  clubName: string;
  logoId: string | null;
}

export interface PublicRegistrationTeam {
  id: string;
  clubId: string;
  clubName: string;
  teamName: string;
  logoId: string | null;
  members: { name: string; backNumber: number }[];
}

interface AdminRegisteredMember {
  id: string;
  name: string;
  backNumber: number;
  createdAt: string;
}

export class RegistrationError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "RegistrationError";
  }
}

const DEADLINE_MS = Date.parse("2026-12-12T15:00:00.000Z");
/** チーム登録の定員。 */
export const TEAM_CAPACITY = 40;
/** チーム登録の締め切り: 2026-12-06 23:59:59 JST まで受け付ける（この時刻から受け付けない）。 */
const TEAM_DEADLINE_MS = Date.parse("2026-12-06T15:00:00.000Z");
const TEAM_DEADLINE_LABEL = "2026-12-06T23:59:59+09:00";
const MEMBER_DEADLINE_LABEL = "2026-12-12T23:59:59+09:00";

export interface RegistrationStatus {
  registeredTeams: number;
  capacity: number;
  isFull: boolean;
  teamDeadline: string;
  teamRegistrationClosed: boolean;
  memberDeadline: string;
  memberRegistrationClosed: boolean;
}
/** 1チームの選手の上限。 */
const MAX_MEMBERS = 11;

const normalizeName = (value: string) => value.trim().normalize("NFKC");
const normalizeEmail = (value: string) => value.trim().normalize("NFKC").toLowerCase();
const normalizePhone = (value: string) => {
  const digits = value.replace(/[^\d]/g, "");
  return digits.startsWith("81") ? `0${digits.slice(2)}` : digits;
};
/** 空か、正しい形のメール。 */
const validOptionalEmail = (email: string) =>
  email === "" || (email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));

/** 空か、正しい形の電話番号（数字にして10〜15桁）。 */
const validOptionalPhone = (rawPhone: string, phone: string) =>
  rawPhone === "" ||
  (rawPhone.length <= 32 &&
    /^\+?[0-9\s().-]+$/.test(rawPhone) &&
    phone.length >= 10 &&
    phone.length <= 15);

function validateLogoData(contentType: string, dataBase64: string): void {
  if (!["image/png", "image/jpeg", "image/webp"].includes(contentType)) {
    throw new RegistrationError("Logo must be PNG, JPEG, or WebP.", "INVALID_LOGO_TYPE", 400);
  }
  if (dataBase64.length > 1_400_000 || !/^[A-Za-z0-9+/]*={0,2}$/.test(dataBase64)) {
    throw new RegistrationError("Logo file is invalid or exceeds 1 MB.", "INVALID_LOGO", 400);
  }
  let decoded: string;
  try {
    decoded = atob(dataBase64);
  } catch {
    throw new RegistrationError("Logo file is invalid.", "INVALID_LOGO", 400);
  }
  if (!decoded.length || decoded.length > 1_000_000) {
    throw new RegistrationError("Logo file must be 1 MB or smaller.", "INVALID_LOGO", 400);
  }
  const bytes = Uint8Array.from(decoded, (character) => character.charCodeAt(0));
  const validImage =
    (contentType === "image/png" &&
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
        (byte, index) => bytes[index] === byte,
      )) ||
    (contentType === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) ||
    (contentType === "image/webp" &&
      decoded.slice(0, 4) === "RIFF" &&
      decoded.slice(8, 12) === "WEBP");
  if (!validImage) {
    throw new RegistrationError("Logo content does not match its image type.", "INVALID_LOGO", 400);
  }
}

export function isRegistrationDeadlinePassed(now: number): boolean {
  return now >= DEADLINE_MS;
}

export function validateTeamRegistration(value: unknown): TeamRegistrationInput {
  if (!value || typeof value !== "object") {
    throw new RegistrationError("Invalid registration details.", "INVALID_INPUT", 400);
  }
  const input = value as Record<string, unknown>;
  const clubName = typeof input.clubName === "string" ? normalizeName(input.clubName) : "";
  const teamName = typeof input.teamName === "string" ? normalizeName(input.teamName) : "";
  const representativeName =
    typeof input.representativeName === "string" ? normalizeName(input.representativeName) : "";
  const rawEmail = typeof input.email === "string" ? input.email : "";
  const email = normalizeEmail(rawEmail);
  const rawPhone = typeof input.phone === "string" ? input.phone.trim() : "";
  const phone = normalizePhone(rawPhone);
  // Leader name・Email・Phone は任意（2026-12-10）。入れたときだけ形を確かめる。
  if (!clubName || !teamName) {
    throw new RegistrationError("Complete all required fields.", "REQUIRED_FIELD", 400);
  }
  if ([clubName, teamName, representativeName].some((text) => text.length > 120)) {
    throw new RegistrationError("Names must be 120 characters or fewer.", "INVALID_INPUT", 400);
  }
  if (!validOptionalEmail(email)) {
    throw new RegistrationError("Enter a valid email address.", "INVALID_EMAIL", 400);
  }
  if (!validOptionalPhone(rawPhone, phone)) {
    throw new RegistrationError("Enter a valid phone number.", "INVALID_PHONE", 400);
  }
  const logoContentType =
    typeof input.logoContentType === "string" ? input.logoContentType : undefined;
  const logoDataBase64 =
    typeof input.logoDataBase64 === "string" ? input.logoDataBase64 : undefined;
  if ((logoContentType === undefined) !== (logoDataBase64 === undefined)) {
    throw new RegistrationError(
      "Logo type and image data must be supplied together.",
      "INVALID_LOGO",
      400,
    );
  }
  if (!logoContentType || !logoDataBase64) {
    throw new RegistrationError("A club logo is required.", "REQUIRED_LOGO", 400);
  }
  if (logoContentType && logoDataBase64) validateLogoData(logoContentType, logoDataBase64);
  return {
    clubName,
    teamName,
    representativeName,
    email,
    phone,
    logoContentType,
    logoDataBase64,
  };
}

export interface RegistrationOptions {
  /** false にすると締め切りなどの制限をしない（テスト環境用）。 */
  limitsEnabled: boolean;
}

export class RegistrationStore {
  constructor(
    private readonly sql: SqlStorage,
    private readonly transactionSync: <T>(callback: () => T) => T,
    private readonly options: RegistrationOptions = { limitsEnabled: true },
  ) {
    sql.exec(`CREATE TABLE IF NOT EXISTS registration_clubs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      normalized_name TEXT NOT NULL UNIQUE,
      logo_id TEXT REFERENCES logos(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`);
    sql.exec(`CREATE TABLE IF NOT EXISTS registration_teams (
      id TEXT PRIMARY KEY,
      club_id TEXT NOT NULL REFERENCES registration_clubs(id),
      tournament_id TEXT NOT NULL,
      name TEXT NOT NULL,
      normalized_name TEXT NOT NULL UNIQUE,
      representative_name TEXT NOT NULL,
      email TEXT NOT NULL,
      normalized_email TEXT NOT NULL,
      phone TEXT NOT NULL,
      normalized_phone TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`);
    sql.exec(`CREATE TABLE IF NOT EXISTS registration_members (
      id TEXT PRIMARY KEY,
      team_id TEXT NOT NULL REFERENCES registration_teams(id),
      name TEXT NOT NULL,
      back_number INTEGER NOT NULL CHECK (back_number >= 0),
      created_at TEXT NOT NULL,
      UNIQUE(team_id, back_number)
    )`);
    sql.exec(`CREATE TABLE IF NOT EXISTS registration_access (
      token_hash TEXT PRIMARY KEY,
      team_ids_json TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    )`);
    sql.exec(`CREATE TABLE IF NOT EXISTS registration_verify_attempts (
      key_hash TEXT PRIMARY KEY,
      window_started_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL
    )`);
    // 2026-11-27: チームごとのロゴ（無ければクラブのロゴを使う）。本人確認の2つのテーブルは使わなくなった。
    const hasTeamLogo = sql
      .exec<{ name: string }>("PRAGMA table_info(registration_teams)")
      .toArray()
      .some((column) => column.name === "logo_id");
    if (!hasTeamLogo) sql.exec("ALTER TABLE registration_teams ADD COLUMN logo_id TEXT");
  }

  registerTeam(value: unknown, now: number): RegistrationTeamSummary {
    return this.registerTeams(value, now)[0];
  }

  private teamCount(): number {
    return (
      this.sql
        .exec<{ count: number }>("SELECT COUNT(*) AS count FROM registration_teams")
        .toArray()[0]?.count ?? 0
    );
  }

  private teamRegistrationClosed(now: number): boolean {
    return this.options.limitsEnabled && now >= TEAM_DEADLINE_MS;
  }

  /** `GET /api/registration/status`。登録数・定員・締め切り。 */
  status(now: number): RegistrationStatus {
    const registeredTeams = this.teamCount();
    return {
      registeredTeams,
      capacity: TEAM_CAPACITY,
      isFull: this.options.limitsEnabled && registeredTeams >= TEAM_CAPACITY,
      teamDeadline: TEAM_DEADLINE_LABEL,
      teamRegistrationClosed: this.teamRegistrationClosed(now),
      memberDeadline: MEMBER_DEADLINE_LABEL,
      memberRegistrationClosed: this.memberDeadlinePassed(now),
    };
  }

  registerTeams(value: unknown, now: number): RegistrationTeamSummary[] {
    if (this.teamRegistrationClosed(now)) {
      throw new RegistrationError(
        "Team registration closed on 6 December 2026 at 23:59 JST.",
        "REGISTRATION_CLOSED",
        409,
      );
    }
    if (!value || typeof value !== "object") {
      throw new RegistrationError("Invalid registration details.", "INVALID_INPUT", 400);
    }
    const source = value as Record<string, unknown>;
    // Multi logo: teams = [{ teamName, logoContentType, logoDataBase64 }]。チームごとにロゴを持つ。
    const perTeamLogo = Array.isArray(source.teams);
    const entries: Record<string, unknown>[] = perTeamLogo
      ? (source.teams as unknown[]).map((team) =>
          team && typeof team === "object" ? (team as Record<string, unknown>) : {},
        )
      : (Array.isArray(source.teamNames) ? source.teamNames : [source.teamName]).map(
          (teamName) => ({ teamName }),
        );
    if (entries.length < 1 || entries.length > 40) {
      throw new RegistrationError("Enter between 1 and 40 team names.", "INVALID_TEAM_COUNT", 400);
    }
    // 1チームだけの登録はクラブ名を入力しない。チーム名をクラブ名にする。
    const clubName =
      typeof source.clubName === "string" && source.clubName.trim()
        ? source.clubName
        : entries[0].teamName;
    const inputs = entries.map((entry) =>
      validateTeamRegistration({
        ...source,
        clubName,
        teamName: entry.teamName,
        ...(perTeamLogo
          ? { logoContentType: entry.logoContentType, logoDataBase64: entry.logoDataBase64 }
          : {}),
      }),
    );
    const normalizedTeamNames = inputs.map((input) => input.teamName.toLocaleLowerCase("en"));
    if (new Set(normalizedTeamNames).size !== normalizedTeamNames.length) {
      throw new RegistrationError(
        "Each team name must be unique in this application.",
        "DUPLICATE_TEAM",
        409,
      );
    }
    const input = inputs[0];
    const normalizedClub = input.clubName.toLocaleLowerCase("en");
    const createdAt = new Date(now).toISOString();
    const ids = inputs.map(() => crypto.randomUUID());
    try {
      this.transactionSync(() => {
        // 定員は書き込みと同じトランザクションで確かめる。申請の全チームが入らなければ全部断る。
        if (this.options.limitsEnabled && this.teamCount() + inputs.length > TEAM_CAPACITY) {
          throw new RegistrationError(
            `Registration is full (${TEAM_CAPACITY} teams).`,
            "REGISTRATION_FULL",
            409,
          );
        }
        let club = this.sql
          .exec<{ id: string; logo_id: string | null }>(
            "SELECT id, logo_id FROM registration_clubs WHERE normalized_name = ?",
            normalizedClub,
          )
          .toArray()[0];
        if (!club) {
          club = { id: crypto.randomUUID(), logo_id: null };
          this.sql.exec(
            `INSERT INTO registration_clubs (id, name, normalized_name, logo_id, created_at, updated_at)
             VALUES (?, ?, ?, NULL, ?, ?)`,
            club.id,
            input.clubName,
            normalizedClub,
            createdAt,
            createdAt,
          );
        }
        const teamLogoIds = perTeamLogo
          ? inputs.map((team) => this.insertLogo(team.logoContentType!, team.logoDataBase64!, now))
          : inputs.map(() => null);
        if (!club.logo_id) {
          // クラブのロゴ: 1つのロゴなら それ、チームごとなら最初のチームのロゴ。
          const clubLogoId =
            teamLogoIds[0] ??
            (input.logoContentType && input.logoDataBase64
              ? this.insertLogo(input.logoContentType, input.logoDataBase64, now)
              : null);
          if (clubLogoId) {
            this.sql.exec(
              "UPDATE registration_clubs SET logo_id = ?, updated_at = ? WHERE id = ?",
              clubLogoId,
              createdAt,
              club.id,
            );
          }
        }
        inputs.forEach((team, index) => {
          this.sql.exec(
            `INSERT INTO registration_teams
             (id, club_id, tournament_id, name, normalized_name, representative_name, email, normalized_email, phone, normalized_phone, created_at, updated_at, logo_id)
             VALUES (?, ?, '20261220', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            ids[index],
            club.id,
            team.teamName,
            normalizedTeamNames[index],
            team.representativeName,
            team.email,
            normalizeEmail(team.email),
            team.phone,
            normalizePhone(team.phone),
            createdAt,
            createdAt,
            teamLogoIds[index],
          );
        });
      });
    } catch (error) {
      if (error instanceof Error && error.message.toLowerCase().includes("unique")) {
        throw new RegistrationError(
          "A team with this name is already registered. Contact the organiser if this is a mistake.",
          "DUPLICATE_TEAM",
          409,
        );
      }
      throw error;
    }
    const clubId = this.sql
      .exec<{ id: string }>(
        "SELECT id FROM registration_clubs WHERE normalized_name = ?",
        normalizedClub,
      )
      .toArray()[0].id;
    const clubLogoId = this.getClubLogoId(normalizedClub);
    return inputs.map((team, index) => ({
      id: ids[index],
      clubId,
      clubName: team.clubName,
      teamName: team.teamName,
      representativeName: team.representativeName,
      createdAt,
      memberCount: 0,
      logoId: this.teamLogoId(ids[index]) ?? clubLogoId,
    }));
  }

  private teamLogoId(teamId: string): string | null {
    return (
      this.sql
        .exec<{ logo_id: string | null }>(
          "SELECT logo_id FROM registration_teams WHERE id = ?",
          teamId,
        )
        .toArray()[0]?.logo_id ?? null
    );
  }

  private getClubLogoId(normalizedName: string): string | null {
    return (
      this.sql
        .exec<{ logo_id: string | null }>(
          "SELECT logo_id FROM registration_clubs WHERE normalized_name = ?",
          normalizedName,
        )
        .toArray()[0]?.logo_id ?? null
    );
  }

  /** 選手登録の締め切りを過ぎたか（登録状況の表示用）。テスト環境（limitsEnabled: false）では常に false。 */
  private memberDeadlinePassed(now: number): boolean {
    return this.options.limitsEnabled && isRegistrationDeadlinePassed(now);
  }

  /** Admin 用の登録チーム一覧（連絡先と選手の ID 付き）。クラブ名・チーム名の順。 */
  listAdminTeams(): AdminRegistrationTeam[] {
    const teams = this.sql
      .exec<{
        id: string;
        club_id: string;
        club_name: string;
        name: string;
        representative_name: string;
        email: string;
        phone: string;
        created_at: string;
        logo_id: string | null;
      }>(
        `SELECT t.id, c.id AS club_id, c.name AS club_name, t.name, t.representative_name, t.email,
                t.phone, t.created_at, COALESCE(t.logo_id, c.logo_id) AS logo_id
         FROM registration_teams t JOIN registration_clubs c ON c.id = t.club_id
         ORDER BY c.name COLLATE NOCASE, t.name COLLATE NOCASE`,
      )
      .toArray();
    return teams.map((team) => {
      const members = this.readMembers(team.id);
      return {
        id: team.id,
        clubId: team.club_id,
        clubName: team.club_name,
        teamName: team.name,
        representativeName: team.representative_name,
        email: team.email,
        phone: team.phone,
        createdAt: team.created_at,
        memberCount: members.length,
        logoId: team.logo_id,
        members,
      };
    });
  }

  private readMembers(teamId: string): AdminRegisteredMember[] {
    return this.sql
      .exec<{ id: string; name: string; back_number: number; created_at: string }>(
        "SELECT id, name, back_number, created_at FROM registration_members WHERE team_id = ? ORDER BY back_number",
        teamId,
      )
      .toArray()
      .map((member) => ({
        id: member.id,
        name: member.name,
        backNumber: member.back_number,
        createdAt: member.created_at,
      }));
  }

  /** 登録チームの選手（得点者を選ぶため）。チームが無ければ空。 */
  listPlayers(teamId: string): Player[] {
    return this.sql
      .exec<{ id: string; name: string; back_number: number }>(
        "SELECT id, name, back_number FROM registration_members WHERE team_id = ? ORDER BY back_number",
        teamId,
      )
      .toArray()
      .map((row) => ({ id: row.id, name: row.name, backNumber: row.back_number }));
  }

  listPublicTeams(): PublicRegistrationTeam[] {
    const rows = this.sql
      .exec<{
        id: string;
        club_id: string;
        team_name: string;
        club_name: string;
        logo_id: string | null;
        member_name: string | null;
        back_number: number | null;
      }>(
        `SELECT t.id, c.id AS club_id, t.name AS team_name, c.name AS club_name,
                COALESCE(t.logo_id, c.logo_id) AS logo_id, m.name AS member_name, m.back_number
         FROM registration_teams t JOIN registration_clubs c ON c.id = t.club_id
         LEFT JOIN registration_members m ON m.team_id = t.id
         ORDER BY c.name COLLATE NOCASE, t.name COLLATE NOCASE, m.back_number`,
      )
      .toArray();
    const teams = new Map<string, PublicRegistrationTeam>();
    for (const row of rows) {
      let team = teams.get(row.id);
      if (!team) {
        team = {
          id: row.id,
          clubId: row.club_id,
          teamName: row.team_name,
          clubName: row.club_name,
          logoId: row.logo_id,
          members: [],
        };
        teams.set(row.id, team);
      }
      if (row.member_name !== null && row.back_number !== null) {
        team.members.push({
          name: row.member_name,
          backNumber: row.back_number,
        });
      }
    }
    return [...teams.values()];
  }

  /**
   * Teams のモーダル（Admin の Edit）でまとめて保存する。クラブ名・チーム名・連絡先・ロゴ・選手。
   * `members` に無い今の選手は削除する（Super Admin だけ。`canDelete` が false なら 403）。
   * 全部を1つのトランザクションで行い、1つでもエラーなら何も変えない。
   */
  saveAdminTeam(
    teamId: string,
    value: unknown,
    { canDelete }: { canDelete: boolean },
    now: number,
  ): SavedAdminTeam {
    if (!value || typeof value !== "object") {
      throw new RegistrationError("Invalid team details.", "INVALID_INPUT", 400);
    }
    const input = value as Record<string, unknown>;
    const text = (key: string) => (typeof input[key] === "string" ? (input[key] as string) : "");
    const clubName = normalizeName(text("clubName"));
    const teamName = normalizeName(text("teamName"));
    const representativeName = normalizeName(text("representativeName"));
    const email = normalizeEmail(text("email"));
    const rawPhone = text("phone").trim();
    const phone = normalizePhone(rawPhone);
    if (
      !clubName ||
      clubName.length > 120 ||
      !teamName ||
      teamName.length > 120 ||
      representativeName.length > 120 ||
      !validOptionalEmail(email) ||
      !validOptionalPhone(rawPhone, phone)
    ) {
      throw new RegistrationError("Enter valid team and contact details.", "INVALID_INPUT", 400);
    }
    let logo: { contentType: string; dataBase64: string } | null = null;
    if (input.logo !== undefined && input.logo !== null) {
      const raw = input.logo as Record<string, unknown>;
      if (typeof raw.contentType !== "string" || typeof raw.dataBase64 !== "string") {
        throw new RegistrationError("Logo type and image data are required.", "INVALID_LOGO", 400);
      }
      validateLogoData(raw.contentType, raw.dataBase64);
      logo = { contentType: raw.contentType, dataBase64: raw.dataBase64 };
    }
    if (!Array.isArray(input.members) || input.members.length > MAX_MEMBERS) {
      throw new RegistrationError(
        `A team can have no more than ${MAX_MEMBERS} registered members.`,
        "TEAM_FULL",
        409,
      );
    }
    const members = input.members.map((member) => {
      const row = member && typeof member === "object" ? (member as Record<string, unknown>) : {};
      const name = typeof row.name === "string" ? normalizeName(row.name) : "";
      const backNumber = row.backNumber;
      if (
        !name ||
        name.length > 120 ||
        !Number.isSafeInteger(backNumber) ||
        (backNumber as number) < 0
      ) {
        throw new RegistrationError(
          "Enter a valid name and non-negative shirt number.",
          "INVALID_INPUT",
          400,
        );
      }
      return {
        id: typeof row.id === "string" && row.id ? row.id : null,
        name,
        backNumber: backNumber as number,
      };
    });
    if (new Set(members.map((member) => member.backNumber)).size !== members.length) {
      throw new RegistrationError(
        "Shirt numbers must be unique within the team.",
        "DUPLICATE_BACK_NUMBER",
        409,
      );
    }
    const updatedAt = new Date(now).toISOString();
    try {
      return this.transactionSync(() => {
        const team = this.sql
          .exec<{ club_id: string }>("SELECT club_id FROM registration_teams WHERE id = ?", teamId)
          .toArray()[0];
        if (!team) throw new RegistrationError("Team not found.", "TEAM_NOT_FOUND", 404);
        const current = this.readMembers(teamId);
        const currentIds = new Set(current.map((member) => member.id));
        if (members.some((member) => member.id && !currentIds.has(member.id))) {
          throw new RegistrationError("Unknown player for this team.", "INVALID_INPUT", 400);
        }
        const keptIds = new Set(members.map((member) => member.id).filter(Boolean));
        const removed = current.filter((member) => !keptIds.has(member.id));
        if (removed.length > 0 && !canDelete) {
          throw new RegistrationError("Only the Super Admin can delete players.", "FORBIDDEN", 403);
        }
        const withRecords = removed.filter((member) => this.hasMatchRecords(member.id));
        if (withRecords.length > 0) {
          throw new RegistrationError(
            `${withRecords.map((member) => member.name).join(", ")} has goals or cards and cannot be deleted.`,
            "MEMBER_HAS_RECORDS",
            409,
          );
        }
        this.sql.exec(
          "UPDATE registration_clubs SET name = ?, normalized_name = ?, updated_at = ? WHERE id = ?",
          clubName,
          clubName.toLocaleLowerCase("en"),
          updatedAt,
          team.club_id,
        );
        this.sql.exec(
          `UPDATE registration_teams
           SET name = ?, normalized_name = ?, representative_name = ?, email = ?, normalized_email = ?,
               phone = ?, normalized_phone = ?, updated_at = ?
           WHERE id = ?`,
          teamName,
          teamName.toLocaleLowerCase("en"),
          representativeName,
          email,
          email,
          phone,
          phone,
          updatedAt,
          teamId,
        );
        if (logo) {
          this.sql.exec(
            "UPDATE registration_teams SET logo_id = ? WHERE id = ?",
            this.insertLogo(logo.contentType, logo.dataBase64, now),
            teamId,
          );
        }
        // 背番号の入れ替え（例: 7 と 10 を交換）でぶつからないよう、先に消してから入れ直す。
        for (const member of removed) {
          this.sql.exec("DELETE FROM registration_members WHERE id = ?", member.id);
        }
        const createdAt = new Map(current.map((member) => [member.id, member.createdAt]));
        for (const member of members) {
          if (member.id) this.sql.exec("DELETE FROM registration_members WHERE id = ?", member.id);
        }
        for (const member of members) {
          this.sql.exec(
            `INSERT INTO registration_members (id, team_id, name, back_number, created_at)
             VALUES (?, ?, ?, ?, ?)`,
            member.id ?? crypto.randomUUID(),
            teamId,
            member.name,
            member.backNumber,
            (member.id && createdAt.get(member.id)) || updatedAt,
          );
        }
        const logoId =
          this.sql
            .exec<{ logo_id: string | null }>(
              `SELECT COALESCE(t.logo_id, c.logo_id) AS logo_id
               FROM registration_teams t JOIN registration_clubs c ON c.id = t.club_id WHERE t.id = ?`,
              teamId,
            )
            .toArray()[0]?.logo_id ?? null;
        return { teamName, logoId };
      });
    } catch (error) {
      if (error instanceof RegistrationError) throw error;
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      if (message.includes("unique") && message.includes("registration_clubs")) {
        throw new RegistrationError(
          "A club with this name is already registered.",
          "DUPLICATE_CLUB",
          409,
        );
      }
      if (message.includes("unique") && message.includes("registration_members")) {
        throw new RegistrationError(
          "Shirt numbers must be unique within the team.",
          "DUPLICATE_BACK_NUMBER",
          409,
        );
      }
      if (message.includes("unique")) {
        throw new RegistrationError(
          "A team with this name is already registered.",
          "DUPLICATE_TEAM",
          409,
        );
      }
      throw error;
    }
  }

  /** 試合の得点・カードに記録がある選手か（その選手は削除できない）。 */
  private hasMatchRecords(memberId: string): boolean {
    for (const table of ["match_goals", "match_cards"]) {
      const exists = this.sql
        .exec<{ name: string }>(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
          table,
        )
        .toArray()[0];
      if (!exists) continue;
      const used = this.sql
        .exec<{ id: string }>(`SELECT id FROM ${table} WHERE member_id = ? LIMIT 1`, memberId)
        .toArray()[0];
      if (used) return true;
    }
    return false;
  }

  /** グループ分けの候補（登録チームとクラブのロゴ）。登録順。 */
  listGroupCandidates(): GroupCandidate[] {
    return this.sql
      .exec<{ id: string; team_name: string; club_name: string; logo_id: string | null }>(
        `SELECT t.id, t.name AS team_name, c.name AS club_name, COALESCE(t.logo_id, c.logo_id) AS logo_id
         FROM registration_teams t JOIN registration_clubs c ON c.id = t.club_id
         ORDER BY t.created_at, t.name COLLATE NOCASE`,
      )
      .toArray()
      .map((row) => ({
        id: row.id,
        teamName: row.team_name,
        clubName: row.club_name,
        logoId: row.logo_id,
      }));
  }

  /** グループに入っている（試合用チームになっている）登録チームか。 */
  private isInGroup(teamId: string): boolean {
    const hasTeamsTable = this.sql
      .exec<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'teams'",
      )
      .toArray()[0];
    if (!hasTeamsTable) return false;
    const hasColumn = this.sql
      .exec<{ name: string }>("PRAGMA table_info(teams)")
      .toArray()
      .some((column) => column.name === "registration_team_id");
    if (!hasColumn) return false;
    return (
      this.sql
        .exec<{ id: string }>("SELECT id FROM teams WHERE registration_team_id = ?", teamId)
        .toArray().length > 0
    );
  }

  deleteTeam(teamId: string): void {
    this.transactionSync(() => {
      const team = this.sql
        .exec<{ club_id: string }>("SELECT club_id FROM registration_teams WHERE id = ?", teamId)
        .toArray()[0];
      if (!team) throw new RegistrationError("Team not found.", "TEAM_NOT_FOUND", 404);
      if (this.isInGroup(teamId)) {
        throw new RegistrationError(
          "This team is in a group. Remove it from its group first.",
          "TEAM_IN_GROUP",
          409,
        );
      }
      this.sql.exec("DELETE FROM registration_members WHERE team_id = ?", teamId);
      this.sql.exec("DELETE FROM registration_teams WHERE id = ?", teamId);
      const remainingTeams = this.sql
        .exec<{ count: number }>(
          "SELECT COUNT(*) AS count FROM registration_teams WHERE club_id = ?",
          team.club_id,
        )
        .toArray()[0].count;
      if (remainingTeams === 0) {
        this.sql.exec("DELETE FROM registration_clubs WHERE id = ?", team.club_id);
      }
    });
  }

  /** ロゴを `logos` に入れて ID を返す。呼び出し側のトランザクションの中で使う。 */
  private insertLogo(contentType: string, dataBase64: string, now: number): string {
    const logoId = crypto.randomUUID();
    this.sql.exec(
      "INSERT INTO logos (id, content_type, data_base64, created_at) VALUES (?, ?, ?, ?)",
      logoId,
      contentType,
      dataBase64,
      new Date(now).toISOString(),
    );
    return logoId;
  }

  readClubLogo(clubId: string) {
    const logo = this.sql
      .exec<{ content_type: string; data_base64: string }>(
        `SELECT l.content_type, l.data_base64
         FROM registration_clubs c JOIN logos l ON l.id = c.logo_id WHERE c.id = ?`,
        clubId,
      )
      .toArray()[0];
    return logo ? { contentType: logo.content_type, dataBase64: logo.data_base64 } : undefined;
  }
}

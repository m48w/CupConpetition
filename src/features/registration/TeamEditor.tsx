import { useState, type FormEvent } from "react";
import type { SessionInfo } from "../../types";
import { ApiError, requestJson } from "../../utils/http";
import { shrinkLogo } from "../../utils/image";
import { ClubLogo } from "./ClubLogo";

/** Admin 用の登録チーム（`GET /api/admin/teams`）。連絡先と選手の ID を含む。 */
export interface AdminTeam {
  id: string;
  clubId: string;
  clubName: string;
  teamName: string;
  representativeName: string;
  email: string;
  phone: string;
  logoId: string | null;
  members: { id: string; name: string; backNumber: number }[];
}

interface MemberRow {
  id: string | null;
  name: string;
  backNumber: string;
}

const MAX_MEMBERS = 11;
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

const rowsOf = (team: AdminTeam): MemberRow[] => [
  ...team.members.map((member) => ({
    id: member.id,
    name: member.name,
    backNumber: String(member.backNumber),
  })),
  ...Array.from({ length: Math.max(0, MAX_MEMBERS - team.members.length) }, () => ({
    id: null,
    name: "",
    backNumber: "",
  })),
];

/** Admin だけに見せる連絡先（ロゴの下）。管理画面と同じく英語だけ。 */
export function TeamContact({ team }: { team: AdminTeam }) {
  return (
    <dl className="team-roster-contact">
      <dt>Leader</dt>
      <dd>{team.representativeName}</dd>
      <dt>Phone</dt>
      <dd>
        <a href={`tel:${team.phone}`}>{team.phone}</a>
      </dd>
      <dt>Email</dt>
      <dd>
        <a href={`mailto:${team.email}`}>{team.email}</a>
      </dd>
    </dl>
  );
}

/**
 * Teams のモーダルの Edit（Admin だけ）。クラブ名・チーム名・ロゴ・連絡先・選手（11行）をまとめて保存する。
 * 行を空にすると削除（Super Admin だけ）。チームの削除も Super Admin だけ。
 */
export function TeamEditor({
  team,
  session,
  onSaved,
  onDeleted,
  onCancel,
}: {
  team: AdminTeam;
  session: SessionInfo;
  onSaved: () => Promise<void>;
  onDeleted: () => Promise<void>;
  onCancel: () => void;
}) {
  const superadmin = session.role === "superadmin";
  const [rows, setRows] = useState(() => rowsOf(team));
  const [logo, setLogo] = useState<{ file: File; preview: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const setRow = (index: number, change: Partial<MemberRow>) =>
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...change } : row)));

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const members: { id?: string; name: string; backNumber: number }[] = [];
    for (const row of rows) {
      const name = row.name.trim();
      const backNumber = row.backNumber.trim();
      if (!name && !backNumber) {
        if (row.id && !superadmin) {
          setError("Only the Super Admin can delete players.");
          return;
        }
        continue;
      }
      const number = Number(backNumber);
      if (!name || backNumber === "" || !Number.isSafeInteger(number) || number < 0) {
        setError("Enter both a name and a shirt number (0 or more) for each player.");
        return;
      }
      members.push({ ...(row.id ? { id: row.id } : {}), name, backNumber: number });
    }
    if (logo && (!LOGO_TYPES.includes(logo.file.type) || logo.file.size > 1_000_000)) {
      setError("The logo must be PNG, JPEG or WebP and 1 MB or smaller.");
      return;
    }
    setBusy(true);
    try {
      const shrunk = logo ? await shrinkLogo(logo.file) : null;
      await requestJson(`/api/admin/teams/${encodeURIComponent(team.id)}`, {
        method: "PUT",
        body: JSON.stringify({
          clubName: form.get("clubName"),
          teamName: form.get("teamName"),
          representativeName: form.get("representativeName"),
          phone: form.get("phone"),
          email: form.get("email"),
          ...(shrunk
            ? { logo: { contentType: shrunk.contentType, dataBase64: shrunk.dataBase64 } }
            : {}),
          members,
        }),
      });
      await onSaved();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "The team could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setError("");
    setBusy(true);
    try {
      await requestJson(`/api/admin/teams/${encodeURIComponent(team.id)}`, {
        method: "DELETE",
        body: "{}",
      });
      await onDeleted();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "The team could not be deleted.");
      setBusy(false);
      setConfirmDelete(false);
    }
  }

  return (
    <form className="team-editor" onSubmit={(event) => void save(event)}>
      <div className="team-editor-side">
        {logo ? (
          <img className="team-roster-logo" src={logo.preview} alt="New logo" />
        ) : (
          <ClubLogo className="team-roster-logo" logoId={team.logoId} alt={team.teamName} />
        )}
        <label className="outline-button team-editor-logo">
          Change logo
          <input
            type="file"
            accept={LOGO_TYPES.join(",")}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setLogo({ file, preview: URL.createObjectURL(file) });
            }}
          />
        </label>
        <label>
          Club name
          <input name="clubName" defaultValue={team.clubName} maxLength={120} required />
        </label>
        <label>
          Team name
          <input name="teamName" defaultValue={team.teamName} maxLength={120} required />
        </label>
        <label>
          Leader name
          <input
            name="representativeName"
            defaultValue={team.representativeName}
            maxLength={120}
            required
          />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" defaultValue={team.phone} required />
        </label>
        <label>
          Email
          <input name="email" type="email" defaultValue={team.email} maxLength={254} required />
        </label>
      </div>
      <div className="team-editor-members">
        <h3>Players ({MAX_MEMBERS} max)</h3>
        <p className="muted">
          {superadmin
            ? "Clear a row to delete that player. Players with goals or cards cannot be deleted."
            : "Add or change players. Only the Super Admin can delete players."}
        </p>
        <ol>
          {rows.map((row, index) => (
            <li key={row.id ?? `new-${index}`}>
              <input
                aria-label={`Player ${index + 1} name`}
                placeholder="Player name"
                maxLength={120}
                value={row.name}
                onChange={(event) => setRow(index, { name: event.target.value })}
              />
              <input
                aria-label={`Player ${index + 1} shirt number`}
                placeholder="No."
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={row.backNumber}
                onChange={(event) => setRow(index, { backNumber: event.target.value })}
              />
            </li>
          ))}
        </ol>
        {error && (
          <p className="registration-error" role="alert">
            {error}
          </p>
        )}
        <div className="team-editor-actions">
          <button className="primary-button" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </button>
          <button type="button" className="outline-button" disabled={busy} onClick={onCancel}>
            Cancel
          </button>
          {superadmin &&
            (confirmDelete ? (
              <>
                <button
                  type="button"
                  className="danger-button"
                  disabled={busy}
                  onClick={() => void remove()}
                >
                  Yes, delete team
                </button>
                <button
                  type="button"
                  className="outline-button"
                  disabled={busy}
                  onClick={() => setConfirmDelete(false)}
                >
                  Keep team
                </button>
              </>
            ) : (
              <button
                type="button"
                className="outline-button team-editor-delete"
                disabled={busy}
                onClick={() => setConfirmDelete(true)}
              >
                Delete team
              </button>
            ))}
        </div>
      </div>
    </form>
  );
}

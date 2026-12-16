import { useState, type ReactNode } from "react";
import type { HomeContent, HomeSection, LocalText } from "../../types";
import { ApiError, requestJson } from "../../utils/http";
import { HOME_ROWS_MAX, HOME_TEXT_MAX, RULE_ROWS_MAX, RULE_TEXT_MAX } from "./content";

/** 欄の右上の「Edit」と、編集中のフォームの枠（Save・Cancel・エラー）。Super Admin だけ。英語だけ。 */
export function SectionEditor<S extends HomeSection>({
  section,
  value,
  children,
  view,
}: {
  section: S;
  value: HomeContent[S];
  /** 編集中の中身。`draft` と `setDraft` で値を変える。 */
  children: (draft: HomeContent[S], setDraft: (next: HomeContent[S]) => void) => ReactNode;
  /** 編集していないときの表示。 */
  view: ReactNode;
}) {
  const [draft, setDraft] = useState<HomeContent[S] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      await requestJson(`/api/admin/home-content/${section}`, {
        method: "PUT",
        body: JSON.stringify(section === "rules" ? { rules: draft } : draft),
      });
      setDraft(null);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!draft) {
    return (
      <>
        <div className="home-edit-bar">
          <button
            type="button"
            className="outline-button home-edit-button"
            onClick={() => setDraft(structuredClone(value))}
          >
            ✎ Edit
          </button>
        </div>
        {view}
      </>
    );
  }
  return (
    <div className="home-editor">
      {children(draft, setDraft)}
      {error && (
        <p className="registration-error" role="alert">
          {error}
        </p>
      )}
      <div className="home-editor-actions">
        <button
          type="button"
          className="primary-button"
          disabled={busy}
          onClick={() => void save()}
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          className="outline-button"
          disabled={busy}
          onClick={() => {
            setDraft(null);
            setError("");
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

/** 英語とミャンマー語の入力を並べる。 */
export function TextPairInput({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: LocalText;
  onChange: (next: LocalText) => void;
  /** 複数行の入力（改行あり・長い文。Competition rules の行）。 */
  multiline?: boolean;
}) {
  const max = multiline ? RULE_TEXT_MAX : HOME_TEXT_MAX;
  const field = (lang: "en" | "my") => {
    const props = {
      "aria-label": `${label} (${lang === "en" ? "English" : "Myanmar"})`,
      placeholder: lang === "en" ? "English" : "မြန်မာ (optional)",
      lang: lang === "my" ? "my" : undefined,
      maxLength: max,
      value: value[lang],
    };
    return multiline ? (
      <textarea
        {...props}
        rows={4}
        onChange={(event) => onChange({ ...value, [lang]: event.target.value })}
      />
    ) : (
      <input {...props} onChange={(event) => onChange({ ...value, [lang]: event.target.value })} />
    );
  };
  return (
    <div className={`home-text-pair${multiline ? " multiline" : ""}`}>
      <span className="home-field-label">
        {label}
        {multiline && <small> (up to {max} characters, line breaks OK)</small>}
      </span>
      {field("en")}
      {field("my")}
    </div>
  );
}

/** 1つの言葉だけの入力（日本語の住所・URL）。 */
export function PlainInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  type?: "text" | "url";
}) {
  return (
    <label className="home-plain-input">
      <span className="home-field-label">{label}</span>
      <input
        type={type}
        maxLength={HOME_TEXT_MAX}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

/** 行の一覧（追加・削除・↑↓）。`renderRow` で1行の入力を作る。 */
export function RowsEditor<T>({
  title,
  rows,
  onChange,
  emptyRow,
  renderRow,
  maxRows = HOME_ROWS_MAX,
}: {
  title: string;
  rows: T[];
  onChange: (next: T[]) => void;
  emptyRow: () => T;
  renderRow: (row: T, update: (next: T) => void, index: number) => ReactNode;
  /** 行の上限。Competition rules は40行、ほかは20行。 */
  maxRows?: number;
}) {
  const move = (index: number, to: number) => {
    const next = [...rows];
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
  };
  return (
    <fieldset className="home-rows">
      <legend>{title}</legend>
      {rows.map((row, index) => (
        <div className="home-row" key={index}>
          <span className="home-row-number">{index + 1}</span>
          <div className="home-row-fields">
            {renderRow(
              row,
              (next) => onChange(rows.map((item, i) => (i === index ? next : item))),
              index,
            )}
          </div>
          <div className="home-row-buttons">
            <button
              type="button"
              aria-label={`Move row ${index + 1} up`}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
            >
              ↑
            </button>
            <button
              type="button"
              aria-label={`Move row ${index + 1} down`}
              disabled={index === rows.length - 1}
              onClick={() => move(index, index + 1)}
            >
              ↓
            </button>
            <button
              type="button"
              aria-label={`Delete row ${index + 1}`}
              onClick={() => onChange(rows.filter((_, i) => i !== index))}
            >
              ×
            </button>
          </div>
        </div>
      ))}
      {rows.length < maxRows && (
        <button
          type="button"
          className="outline-button home-add-row"
          onClick={() => onChange([...rows, emptyRow()])}
        >
          + Add row
        </button>
      )}
    </fieldset>
  );
}

const emptyText = (): LocalText => ({ en: "", my: "" });

/** 「Match Duration and Group Standings Rules」の編集。 */
export function MatchRulesFields({
  draft,
  setDraft,
}: {
  draft: HomeContent["matchRules"];
  setDraft: (next: HomeContent["matchRules"]) => void;
}) {
  return (
    <>
      <RowsEditor
        title="Match duration"
        rows={draft.durations}
        emptyRow={() => ({ label: emptyText(), value: emptyText() })}
        onChange={(durations) => setDraft({ ...draft, durations })}
        renderRow={(row, update) => (
          <>
            <TextPairInput
              label="Stage"
              value={row.label}
              onChange={(label) => update({ ...row, label })}
            />
            <TextPairInput
              label="Time"
              value={row.value}
              onChange={(value) => update({ ...row, value })}
            />
          </>
        )}
      />
      <TextPairInput
        label="Standings intro"
        value={draft.standingsIntro}
        onChange={(standingsIntro) => setDraft({ ...draft, standingsIntro })}
      />
      <RowsEditor
        title="Group standings (in order)"
        rows={draft.standings}
        emptyRow={emptyText}
        onChange={(standings) => setDraft({ ...draft, standings })}
        renderRow={(row, update, index) => (
          <TextPairInput label={`Rule ${index + 1}`} value={row} onChange={update} />
        )}
      />
      <TextPairInput
        label="Note below"
        value={draft.standingsNote}
        onChange={(standingsNote) => setDraft({ ...draft, standingsNote })}
      />
    </>
  );
}

/** 「Competition rules」の編集。 */
export function RulesFields({
  draft,
  setDraft,
}: {
  draft: HomeContent["rules"];
  setDraft: (next: HomeContent["rules"]) => void;
}) {
  return (
    <RowsEditor
      title="Competition rules (empty = “announced soon”)"
      rows={draft}
      emptyRow={emptyText}
      onChange={setDraft}
      maxRows={RULE_ROWS_MAX}
      renderRow={(row, update, index) => (
        <TextPairInput label={`Rule ${index + 1}`} value={row} onChange={update} multiline />
      )}
    />
  );
}

/** 「Competition Information」の編集。 */
export function InfoFields({
  draft,
  setDraft,
}: {
  draft: HomeContent["info"];
  setDraft: (next: HomeContent["info"]) => void;
}) {
  const set =
    <K extends keyof HomeContent["info"]>(key: K) =>
    (value: HomeContent["info"][K]) =>
      setDraft({ ...draft, [key]: value });
  return (
    <>
      <TextPairInput label="Date" value={draft.date} onChange={set("date")} />
      <TextPairInput label="Time" value={draft.time} onChange={set("time")} />
      <TextPairInput label="Venue" value={draft.venueName} onChange={set("venueName")} />
      <TextPairInput label="Address" value={draft.address} onChange={set("address")} />
      <PlainInput label="Address in Japanese" value={draft.addressJa} onChange={set("addressJa")} />
      <PlainInput
        label="Google Maps URL"
        type="url"
        value={draft.mapUrl}
        onChange={set("mapUrl")}
      />
      <PlainInput
        label="Facebook URL"
        type="url"
        value={draft.facebookUrl}
        onChange={set("facebookUrl")}
      />
    </>
  );
}

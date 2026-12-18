# 仕様書・設計書: 試合とグループの CSV 出力

- **文書バージョン**: 1.0.0（実装済み 2026-12-19）
- **依頼**: ココさん（2026-12-19）
- **関連文書**: `docs/仕様書.md`（CSV出力、SUPERADMIN SETUP）

---

## 1. ココさんの確認済みのこと

- **Matches CSV**: 基本の列だけ（得点者・カードは入れない）。
- **Groups CSV**: **順位表**（グループのチーム一覧も兼ねる）。
- ダウンロードできるのは **Super Admin だけ**。場所は SUPERADMIN SETUP（今の「Download CSV」の下）。

## 2. 画面

- SUPERADMIN SETUP の「Registration data」の下に「**Matches and groups**」を足し、ボタン「**Matches CSV**」「**Groups CSV**」を置く。

## 3. Matches CSV

- ファイル名: `velocity-cup-matches-<大会ID>.csv`（例: `velocity-cup-matches-20261220.csv`）
- 1行 = 1試合。時刻の順（同じ時刻はコートの順）。全95試合。
- 列: `Match`・`Stage`・`Group`・`Court`・`Date`・`Start`・`End`・`Home`・`Away`・`Home score`・`Away score`・`PK home`・`PK away`・`Status`

| 列 | 中身 |
|---|---|
| `Match` | 試合ID（例: `G-A-1`、`R16-1`、`FINAL-1`） |
| `Stage` | `Group stage` / `Round of 16` / `Quarter-final` / `Semi-final` / `Final` |
| `Group` | グループ戦のときだけ（A〜H） |
| `Date`・`Start`・`End` | 日本時間（`2026-12-20`、`09:00`、`09:12`）。`End` は開始＋試合の長さ |
| `Home`・`Away` | チーム名。未定は `TBD` |
| `Home score`・`Away score` | 始まった試合だけ（始まる前は空） |
| `PK home`・`PK away` | PK 戦があった試合だけ |
| `Status` | `Not started` / `Live` / `Paused` / `Finished` |

## 4. Groups CSV

- ファイル名: `velocity-cup-groups-<大会ID>.csv`
- 1行 = 1チーム。Group A〜H の順、グループの中は順位の順（Groups ページと同じ。手で決めた順番も使う）。
- 列: `Group`・`Position`・`Team`・`Played`・`Won`・`Drawn`・`Lost`・`Goals for`・`Goals against`・`Goal difference`・`Points`
- 数えるのは終わった試合（Finished）だけ。グループ分けの前はヘッダーだけ。

## 5. 共通

- 登録データの CSV と同じ形: UTF-8・BOM付き（Excel で文字化けしない）、改行は CRLF、式になる文字で始まる文字は `'` を付ける。
- **数（得失点差の `-2` など）はそのまま数**で出す（`'` を付けない。2026-12-19 に直した）。
- API: `GET /api/admin/matches.csv`、`GET /api/admin/groups.csv`（Super Admin だけ。ログインなし 401、SubAdmin 403）。
- 設計: `worker/csv.ts` の `matchRows`・`groupRows`（順位は `rankGroup`、時刻は `jstClock`）、`worker/api.ts`、`src/pages/AdminSetup.tsx`。

## 6. テスト

- 単体テスト（`worker/csv.test.ts`）: 列、時刻の順、日本時間、始まる前は空、TBD、PK、順位、マイナスの得失点差。
- API（`worker/api.test.ts`）: 401・403・200、`text/csv`、ファイル名、BOM、行の数。
- 相互テスト書 G-03・G-04、エージェント用テスト書 API-65。

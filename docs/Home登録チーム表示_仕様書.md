# 仕様書・設計書: Home の Teams 欄に登録チームを出す

- **文書バージョン**: 1.0.0（実装済み 2026-12-11。0.1.0 の案をココさんが確認）
- **作成日**: 2026-12-11
- **依頼**: ココさん（2026-12-11）
- **関連文書**: `docs/仕様書.md`（3.3 Home、15章 チーム登録）

---

## 1. 今の問題

- Home の Teams 欄は、試合用の `teams` テーブル（グループ分けが終わったチーム）を出している。
- グループ分け（SUPERADMIN SETUP の「Save groups」）の前は 0チームなので、「Teams will appear here after the groups are decided.」と出て、チームが見えない。
- Teams ページ（View all teams）は登録チーム（`registration_teams`）を出しているので、40チーム見える。

## 2. 仕様

- Home の Teams 欄は、**いつも登録チーム**を出す（Teams ページと同じデータ）。グループ分けの前も後も同じ。
- 見た目は今と同じ: ロゴとチーム名を横に並べる。多いときは横にスクロールする。
  - ロゴはチームのロゴ、無ければクラブのロゴ、どちらも無い・読み込めないときは「FC」のバッジ（Teams ページと同じ）。
- 並び順は Teams ページと同じ。
- チームを押しても何も起きない（今と同じ）。全部見たいときは「View all teams」。
- チームの数（「40 teams」など）は出さない（2026-11-20 の決まりのまま）。
- 0チームのとき: 「No teams have registered yet.」（Teams ページと同じ文。ミャンマー語もある）。
- 読み込めないとき: 「Could not load the registered teams.」（Teams ページと同じ文）。
- 読み込み中は何も出さない。
- 一覧は Home を開いたときに読む。開いている間に登録・編集があっても、すぐには変わらない（開き直すと変わる）。登録は締め切っているので、変わるのは Admin の編集だけ。

## 3. 変えないこと

- Favorite Team の選択、試合、Groups、順位表、Knockout は今まで通り試合用の `teams`（グループ分けの後のチーム）を使う。
- Teams ページ、API、DB は変えない（`GET /api/registration/teams` をそのまま使う。連絡先は含まない）。

## 4. 設計

- `src/pages/Overview.tsx`: Teams 欄を `useTeams()` から `useRegisteredTeams()`（`src/features/registration/useRegisteredTeams.ts`）に変える。
  - タイルは `ClubLogo`（`team-logo-tile` の中）と `teamName`。
  - 空のときは `teams.none`、エラーのときは `teams.loadError`。
- `home.teams.empty`（「Teams will appear here after the groups are decided.」）は使わなくなるので消す。
- `MyTeamCard` には今まで通り `useTeams()` を渡す。
- CSS: `ClubLogo` の大きさを今の `TeamBadge` と同じにする（`team-logo-tile` の中のロゴ）。

## 5. テスト

- 相互テスト書 I-13: Home の Teams 欄に登録チームが出る（グループ分けの前・後）、押しても何も起きない、スマホで横スクロール。
- エージェント用テスト書 UI-02b。
- 画面の確認（PC・iPhone）: 登録チームあり／0チーム。画像は `docs/テスト書/images/2026-12-11/I-13_home_teams_*.png`。

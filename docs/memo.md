# 開発メモ

## 目的

Velocity Cup 2026 の大会運営画面を、ブラウザーから確認・操作できる形で構築した。

## 最新更新（2026-11-07）

- Super Admin のグループ分けをドラッグ＆ドロップにした（`docs/グループ分け_仕様書.md`・`_設計書.md`）。登録チームを Group A〜H へ、マウス・指のドラッグ、または「タップ → Move here」で分ける。1グループ2〜5チーム。
- 「Save groups」で試合用チームを登録チームの名前・ロゴで作り直す（`PUT /api/teams/groups`）。「Generate schedule」は 16〜40チームで作れる（グループ戦は総当たり、決勝トーナメントは15試合）。
- 試合用チームにロゴが付くようになり、Groups・Matches・Knockout・Home でクラブのロゴが出る。
- グループに入っている登録チームは削除できない（`409 TEAM_IN_GROUP`）。
- 手でチーム名を入力する画面（`TeamManager.tsx`）は削除。
- テスト環境の Admin ログインができなかった原因は、Secret の名前と値を逆に入れていたため（Cloudflare の画面から入れ直す）。
- 確認：`vitest run`（185件）、`tsc -b`、`eslint .`、`prettier --check .` 成功。ローカルで PC（マウスのドラッグ）と iPad（タップ）を確認。

## 最新更新（2026-11-06）

- スマホの下メニューで Live を真ん中にした（Home / Matches / Live / Groups / Knockout）。設計書に段階5を追加し、古い Info の章に「廃止」と書いた。
- テスト環境用のサンプルデータ投入スクリプト `scripts/seed-staging.mjs`（`npm run seed:staging`）を追加。`sample/` のロゴ40個で登録チーム40と、各11人の選手を入れる。本番では動かない。
- `sample/` は実在クラブのロゴなので `.gitignore` に入れた。
- ローカルの開発サーバーで、40チーム・各11人が登録され、もう一度実行しても重ならないことを確認。

## 最新更新（2026-11-05）

- 別のAIが作ったQA報告書を確認。チーム数・試合数・会場名・エラー文などが実際のサイトと合わず、内容の半分は信用できなかった。本当だった点（幅650px前後のヘッダーの重なり、カウントダウンの基準、TEST SITE の帯の翻訳、ロゴの説明文）を直した。
- スマホ・タブレット（幅900px以下）のヘッダーを ☰ メニューにまとめた（Register、言語切り替え、ホーム画面に追加）。
- ホーム画面に追加（PWA）: `public/manifest.webmanifest`、`public/icons/`、`public/sw.js`（キャッシュしない）。
- Info ページを廃止し、大会情報（日付・時間・会場・住所・地図）と Contact を Home の下に移した。`/20261220/info` は Home へ転送。
- スマホの下メニューを Home / Matches / Groups / Knockout / Live にした。
- カウントダウンを最初の試合（2026-12-20 9:00 JST）までにした。
- Home のカウントダウン上の小さな見出しを削除（11/4 に文言を空にしてテストが失敗していたため、キーごと削除）。
- 確認：`vitest run`（176件）、`tsc -b`、`eslint .`、`prettier --check .` 成功。ローカルでスマホ（375px）・650px の表示を英語・ミャンマー語で確認。

## 最新更新（2026-11-04）

- ミャンマー語・英語の文言を手で修正（`1519303`、`src/i18n/messages.ts`）。Knockout のミャンマー語を「ရှုံးထွက်」に、Home の見出しなどを調整。
- 開発メモ・日報を更新。

## 最新更新（2026-11-03）

- 本番と別のテスト環境（Worker `velocity-cup-staging`、別のデータ・別のパスワード）を追加。`npm run deploy:staging` でデプロイ。画面上に「TEST SITE」の帯を表示し、登録の締め切り・定員はチェックしない（`REGISTRATION_LIMITS=off`）。
- 本番では `/test/` を404、大会ID `test` を400にした。`GET /api/env` で本番かテスト環境かを返す。
- サイト改善の仕様書・設計書（`docs/サイト改善_仕様書.md`、`docs/サイト改善_設計書.md`）を作成し、段階1〜4を実装。
  - 段階1: URL暗号化を廃止（2026-10-27の内容を置き換え）。以前の `/u/<token>` は元のURLへ301。下メニューを5つに整理、Standings を Groups に統合、ヘッダーは「Register」ボタンのみ（Admin ボタンは外した）、空ページの案内、ロゴの軽量化、セキュリティ用ヘッダー。
  - 段階2: 英語・ミャンマー語の切り替え（`src/i18n/`）。最初は英語、選んだ言語はブラウザに保存。
  - 段階3: Info ページ（`src/content/info.ts`）、チーム登録の定員40・締め切り 2026-12-06 23:59:59 JST、`GET /api/registration/status`。
  - 段階4: マイチーム、お知らせバナー（Super Admin が管理画面から出す）、登録データの CSV ダウンロード。
- 決定事項: 得点ランキングと得点（誰がゴールしたか）の記録は作らない。登録メンバーの名前・背番号は公開を続ける。
- テスト環境にデプロイして確認し、問題なし。本番は未デプロイ（この時点では前のコード）。
- 確認：`vitest run`（176件）、`tsc -b`、`eslint .`、`prettier --check .`、`npm run build` 全て成功。

## 最新更新（2026-10-30）

- サイトとソースコードをレビューし、`docs/レビュー書_2026-10-30.md` にまとめた。
- 大会IDが「u」になる不具合を修正。URL暗号化後に `/u/<token>` の先頭を大会IDとして読んでいたため、データが `u` の Durable Object に保存されていた。大会IDは起動時に一度だけ決める（`setTournamentId`）。
- ログイン回数制限のすり抜けを修正。大会IDを `20261220` と `test` だけに制限し、ログイン失敗回数は固定の Durable Object（`auth`）で数える。
- `u` の Durable Object にあったデータはテスト用のため移行しない。
- 確認：`vitest run`（146件）成功。

## 最新更新（2026-10-27）

※ URL暗号化は 2026-11-03 に廃止した。以下は当時の記録。

- URL暗号化（Web Crypto API AES-GCM 256bit による `/u/<token>` 形式）を実装。ブラウザのアドレスバーに直接の内部パスを表示させず、暗号化トークンとして表示・保持。
- 公開ルートアクセス時はWorkerが暗号化URLへ302転送し、暗号化URL直接アクセスや再読み込み時はWorkerが復号して初期ルートを注入（`window.__APP_ROUTE__`）。
- クライアント側は `MemoryRouter` と `EncryptedAddressBar` を採用し、画面遷移・ブラウザ履歴（戻る・進む）と暗号化URLを完全同期。
- デスクトップ表示のヘッダー右側に「チーム登録」「メンバー登録」「Admin ↗」ボタンを配置。開発環境限定フラグを解除し本番でも利用可能に。
- チーム登録・メンバー登録画面のヘッダーに「← 大会アプリに戻る」ボタンを追加。
- 設計書 `docs/URL暗号化・ヘッダーナビゲーション設計書.md` を作成・保存。
- 確認：`npm test`（140件）、`npm run typecheck`、`npm run lint`、`npm run format:check`、`npm run build` 全て成功。

## 最新更新（2026-10-11）

- 同じクラブから複数チームを参加させる場合、登録フォームのチェックボックスと「＋」ボタンでチーム名を追加し、一度に申請できるようにした。複数チーム申請は全件をまとめて登録する。
- チーム申請時のクラブロゴを必須に変更。PNG・JPEG・WebP、最大1 MBで、画像プレビューを表示する。クラブ内のチームで共有し、既存ロゴの変更はSuper Adminに限定。
- 登録フォームをスマートフォン画面に対応。
- 分割されていた登録仕様とURL仕様を `docs/仕様書.md` に統合。
- 確認：`npm test`（136件）、`npm run typecheck`、`npm run lint`、`npm run format:check`、`npm run build` 成功。

## 最新更新（2026-10-10）

- チーム登録仕様に基づき、クラブ・大会参加チームとメンバーをSQLiteへ保存する独立した登録機能を実装。
- `/registration/20261220/` にチーム登録、連絡先照合、対象チーム選択、最大11名のメンバー追加、完了画面を追加。
- 本人確認はメールアドレスと電話番号の両方をサーバー照合し、IP単位15分5回制限・HttpOnly Cookie・1時間セッションを適用。JSTの2026-12-12 23:59:59までの登録期限もサーバー側で判定。
- 同じクラブの複数チームと連絡先共有、チーム間の背番号再利用、同一チーム内の背番号重複防止に対応。
- Super Admin専用登録管理画面でクラブ・代表者・メンバーを閲覧し、PNG/JPEG/WebP（最大1 MB）のクラブ共通ロゴを管理可能にした。
- 初回チーム登録フォームにクラブロゴの任意アップロードを追加。後続チームで同じクラブ名を使えばロゴが共有され、既存ロゴは置き換えず、変更はSuper Adminに限定。
- 同じクラブの複数チーム登録方法を画面内に案内し、登録完了画面からクラブ名を引き継いで別チームを追加登録できるようにした。
- 登録フォームの直接アクセス、初回ロゴ付き登録、同クラブ名を引き継いだ2チーム目の登録をブラウザーで確認。
- 確認: `npm test`（136件）、`npm run typecheck`、`npm run lint`、`npm run format:check`、`npm run build` 成功。
- WranglerのローカルWorkerを `http://127.0.0.1:5173/` で起動。大会ページ、登録ページ、Worker APIの疎通を確認。
- 受付データは固定の40チーム・試合表から分離し、登録直後に試合枠へ反映しない。仕様書、README、日報を更新。

## 最新更新（2026-10-08）

- 大会アプリの公開URLを `/20261220/` 配下に統一。サイトルート `/` は404とし、`/20261220` は末尾スラッシュ付きURLへ転送。
- Worker が `/20261220/` 配下の画面・静的アセットを配信できるようにし、アセット要求から大会URLのprefixを除去。
- Teams、Groups、試合詳細などの公開ルートと、管理ログイン・ダッシュボード・互換URLを追加。未実装の管理URLは認証後に大会用404を表示。
- `README.md` と `docs/仕様書.md` を現行URL・画面構成に合わせて更新。

## 最新更新（2026-10-04）

- ヘッダー左に添付されたVelocity FCロゴ、中央に「VELOCITY CUP 2026」を表示。「LIVE EVENT」と旧開催日表示は削除。
- Overviewの旧紹介・ライブ試合・直近スケジュールを削除し、2026-12-20（日）のカウントダウン、参加チームの横並びロゴ一覧、大会ルール欄に置き換え。
- チームロゴ素材が未登録の場合はチーム色と頭文字のバッジで代替。大会ルール本文は主催者から後日受領予定。
- 全試合の開始日時を2026-12-20に変更。既存のSQLiteに保存済みの2026-09-26の試合データも一度だけ日付を移すマイグレーションを追加し、試合時刻・状態・スコアは維持する。

## 最新更新（2026-09-29）

- `TempServerData/matches.json` を削除。試合データの正本は引き続き Durable Object の SQLite。
- SQLite に `teams` と `logos` テーブルを追加。初回作成時に既存の40チームを登録し、チーム行からロゴIDを参照できるようにした。
- `/api/state` と WebSocket の state にチーム情報を含め、各画面で共通のチームデータを使用する。
- チーム表示は、ロゴIDがある場合に `/api/logos/:id` から取得した画像をチーム名の左側に表示する。画像がない、または取得できない場合はチーム色と頭文字のバッジにフォールバックする。
- Matches、Live、Standings、Bracket、管理画面のチーム表示にロゴ表示を適用。
- ロゴ画像の取得 API は実装済み。チーム登録・ロゴのアップロード・更新を行う管理画面/APIは未実装。
- 確認: `npm test`（122件）、`npm run build`、`npm run lint`、`npm run format:check` 成功。SQLite ストア/API の対象テスト34件も成功。
- 開発サーバーの起動確認では、Vite 起動後に外付けボリューム `/Volumes/External-SS` への書き込みが `EACCES` となり、ローカル Workers runtime が停止する事象を確認。起動時の作業ディレクトリ消失（`uv_cwd`）とは別問題で、外付けボリューム上での解決策は未確認。

## ここまでに実装した内容

- React + TypeScript + Vite による大会運営Webアプリを構築。
- ブランド名を `CUPFLOW` から `VELOCITY CUP 2026` に変更。
- Overview、Matches、Live、Standings、Bracket の各画面を実装。
- グループステージの全80試合を一覧表示。
- 試合一覧を以下の条件で絞り込み可能にした。
  - Round
  - Team
  - Group A〜H
  - Court 1〜3
- Live画面のNext MatchesをCourtごとに1試合表示。
- Round of 16、Quarter-finals、Semi-finals、Final のトーナメントブラケットを表示。
- ブラケットをワールドカップ風の青系・ゴールド基調のデザインに変更。
- 管理者ログイン画面を追加。
  - デモ用アクセスキー: `VELOCITY-DEMO-ONLY`（→ `/superadmin`・`/subadmin` でのサーバー側ログインに置き換え済み。現在は非該当）
  - `/admin/setup` への直接アクセスも認証対象。（→ `/superadmin` へのリダイレクトに置き換え済み。現在は非該当）
- 管理画面から試合を操作可能にした。
  - Start / resume
  - Pause
  - Finish
  - ホーム・アウェイのスコア増減
- 試合データをlocalStorageへ保存。（後にサーバー保存へ移行。現在は Durable Object の SQLite を使用）
- 別タブ・別画面でlocalStorageの更新を検知し、試合状態を同期。（後にサーバー配信へ移行。現在は WebSocket で同期）
- グループ試合をCourt 1〜3へ分散。
- React RouterのFuture Flag warningを抑制。
- 試合データの保存先をlocalStorageから `TempServerData/matches.json` へ移行。（後に Cloudflare Durable Object の SQLite へ再移行。2026-09-29 に旧 JSON ファイルを削除）
- Vite開発サーバーにAPIミドルウェアを追加し、SSE（1行JSON）で複数端末へ即時配信。（後に Cloudflare Worker と WebSocket へ移行）
- 全95試合を未開始状態で初期生成するように変更。
- スケジュールを再設計し、コート二重予約15件を解消。09:00〜19:03に短縮（従来は翌日00:15終了）。
- PATCHのエラー応答に `code`（`UNKNOWN_MATCH` / `FIELD_NOT_PATCHABLE`）を追加し、クライアント側で種別判定できるようにした。
- 管理画面に「↺ Reset all matches」ボタンを追加し、確認操作を挟んで全試合をリセットできるようにした。
- 管理画面のSchedule checkを実際のコート重複判定・終了時刻計算に置き換え（従来は固定文言の `0 conflicts detected` 表示だった）。
- vitestを導入し、スケジュール制約とファイルストア・APIをテストで担保（導入当時4ファイル・計35件。現在は Durable Object の SQLite・Worker API を含む）。

- 試合の進行（2026-11-07）: 管理画面で全試合を選べる（コート・ステージ・状態で絞り込み）。グループの全試合が終わると1位・2位が Round of 16 へ自動で進み、決勝トーナメントの勝者も次へ自動で進む。PK戦の入力、同点の順番を Super Admin が決める「Tie decisions」、次の試合が始まった後の結果変更の禁止。「Seed knockout teams (for testing)」はテスト用に残した。詳細は `docs/試合進行_仕様書.md`・`docs/試合進行_設計書.md`。

- 得点者（2026-11-07）: 準々決勝から「+」で得点者を選ぶ（Unknown player 可、「Change」で直せる）。試合の詳細・Live・Knockout の「Top scorers」に表示。テーブル `match_goals`。QF 以降の点数はゴールの API でだけ変わる。詳細は `docs/得点者_仕様書.md`・`docs/得点者_設計書.md`。
- Teams 画面は Registered teams だけにした（Competition teams は削除）。
- テスト用のランダム結果ボタン（2026-11-07）: 管理画面の「TEST TOOLS」。ステージごと（Group / R16 / QF / SF / Final）。テスト環境・ローカルだけ。

- UI改善（2026-11-16）: 全画面を白黒に（Matchday XI 風）。Matches を作り直し（［Group］［Time］・チーム選択・Details で選手）。Live アイコンは LIVE のとき緑。Groups はスマホでも全項目。Knockout の R16 の間隔。Teams の Back 削除。管理画面は Not finished が初期。PC の左メニュー固定。フッターは `Copyright © 2026 M48W`。詳細は `docs/UI改善_仕様書.md`・`docs/UI改善_設計書.md`。

- カードUI改善（2026-11-18、Wiki「20261118」）: 全画面の試合カードを Matches と同じ `FixtureCard` に統一（`MatchCard` は削除）。Matches に Upcoming/All matches。Groups の色（8色・薄い色）・1位2位の緑の線・ページ全体の横スクロールを修正。管理画面は Finish 後に同じコートの次の試合を自動で選ぶ。詳細は `docs/カードUI改善_仕様書.md`。 追加の修正（同日）: カードの「Details」の文字とグループ名を消し（カードを押すと開く）、Matches の上はスイッチ「Groups」「All matches」にした。 各ページの見出しの文字（eyebrow と h1）は画面に出さない（読み上げ用に `.sr-only` で残す）。

- カードの記録（2026-11-19）: 全試合でイエロー・レッドカードを記録（管理画面で選手か Unknown player、Remove で削除）。開いた試合カードに表示（英語・ミャンマー語）。テーブル `match_cards`。スマホのページ左右の余白は 16px。詳細は `docs/カード記録_仕様書.md`・`docs/カード記録_設計書.md`。 変更（同日、v1.1.0）: Unknown player にはカードを出さない。カードは文字なしの形だけ（`CardMark`）。同じ選手の2枚目のイエローで同じ分にレッドも自動記録（`source_card_id`、2枚目を消すとレッドも消える）。退場した選手にもカードは出せる。背番号は全画面で丸数字（`BackNumber`、CSS の丸）。
- 表示の整理（2026-11-20）: Home・Groups・Knockout の要らない文字を削除、Favorite Team、Contact に Facebook ボタン、Matches の上を1行に、2枚目のイエローは黄＋赤を重ねて1行（`cardRows`）。詳細は `docs/表示整理_仕様書.md`・`docs/表示整理_設計書.md`。
- Top Scorers の移動（2026-11-20）: Knockout の下から Groups ページのタブ「Top Scorers」（`/groups/scorers`）へ。詳細は `docs/得点ランキング移動_仕様書.md`。
- Wiki の移動（2026-11-27）: GitHub の Wiki のページを全部 `docs/wiki/` に移した（Repo を Private にするため。無料プランの Private では Wiki が使えない）。一覧は `docs/wiki/Home.md`。
- チーム登録・選手登録の変更（2026-11-27）: 登録画面はスイッチ（More than one team・A logo for each team）、チームごとのロゴ（`registration_teams.logo_id`）。本人確認と選手登録画面を廃止し、選手は Admin が公開の Teams のモーダル（Edit）で登録（削除は Super Admin だけ）。管理画面の Team registrations を廃止、CSV は SUPERADMIN SETUP。`npm run seed:staging` は `SUPERADMIN_PASSWORD` が必要。詳細は `docs/チーム登録変更_仕様書.md`・`docs/チーム登録変更_設計書.md`。
- 試合時間と順位の決め方（2026-12-07）: Home の Competition rules の上に表示（表示だけ。日程・タイマーは変えていない）。同点の5番目は PK。`docs/wiki/20261207.md`。
- Home の情報の編集（2026-12-07）: Super Admin が Home の3つの欄（試合時間・順位、Competition rules、Competition Information）を「✎ Edit」で直せる。`home_content` テーブル、`PUT /api/admin/home-content/:section`、state の `homeContent`。`src/content/info.ts` は削除。詳細は `docs/ホーム情報編集_仕様書.md`。
- 連絡先任意・ロゴ5MB（2026-12-10）: 登録フォームと Admin の編集で Leader・Phone・Email は任意（入れたときだけ形を確認）。ロゴは元のファイル 5MB まで（サーバーは縮めた後 1MB まで）。日程の15分枠の不具合も修正。`docs/連絡先任意・ロゴ5MB_仕様書.md`。
- エージェント用テスト書（2026-11-19）: `docs/テスト書/エージェント用テスト書_AgentTestPlan.md`。ローカルでのレビュー・テスト手順（AT・CR・SP・API・UI・RS）。結果は `docs/テスト書/エージェントテスト結果_<日付>.md`。

## 主な確認内容

- `npm run build` 成功。
- ブラウザーで試合一覧を確認。
- 全95試合の表示を確認。
- Group / Courtフィルターの表示を確認。
- Live画面でCourtごとのNext Matchesを確認。
- ブラウザーで管理者ログインと管理画面を確認。

## 開発サーバー

プロジェクトディレクトリで以下を実行する。

```bash
export PATH="$HOME/.nvm/versions/node/v24.21.0/bin:$PATH"
npm run dev -- --host 0.0.0.0 --port 4173
```

ローカル開発はテスト環境として動かす。`.dev.vars` に `APP_ENV=staging` と `REGISTRATION_LIMITS=on` を書いておく（無いと `/test/` が404になる）。

ブラウザー確認URL（大会ルート）:

- `http://localhost:4173/20261220/`
- `http://localhost:4173/20261220/matches`
- `http://localhost:4173/test/`（サンプルの40チーム・95試合）
- `http://localhost:4173/20261220/knockout`
- `http://localhost:4173/20261220/admin`

## 注意事項

- 認証はサーバー側で行う。パスワードは Cloudflare の Secrets（`SUPERADMIN_PASSWORD`・`SUBADMIN_PASSWORD`・`SESSION_SECRET`）で管理し、ログインに成功すると署名付きの `session` Cookie を発行する。
- 試合・チーム・ロゴのデータは Durable Object の SQLite に保存する。ローカルでは `.wrangler/state/` 以下に置かれる。旧 `TempServerData/matches.json` は削除済み。
- 複数端末間の同期は Durable Object からの WebSocket 配信で実現済み。認証もサーバー側に実装済みである。
- データを初期状態に戻すには、管理ダッシュボード（`/20261220/admin/dashboard`）の「↺ Reset all matches」ボタンを使うのが通常の方法である。プログラムから行う場合は Super-admin として `POST /api/reset` を呼ぶ。

- 公開ページのヘッダーに Admin ボタンは無い。管理者は `/20261220/admin` を直接開く。
- 本番（`velocity-cup`）とテスト環境（`velocity-cup-staging`）はデータとパスワードが別。テスト環境の Secret は `--env staging` を付けて登録する。
- テストの画像（スクリーンショット）は `docs/テスト書/images/<日付>/` に入れる。
- 翻訳は `src/i18n/messages.ts`、Home の下の大会情報・問い合わせ先は `src/content/info.ts` を直す。
- Home の Competition rules は1行2000文字まで・改行あり（上限は `src/features/home/content.ts` の `RULE_TEXT_MAX`）。ほかの欄は `HOME_TEXT_MAX`（300）。
- チームのテーブルは2つ: `registration_teams`（登録フォーム。Teams ページと Home の Teams 欄が読む）と `teams`（試合用。SUPERADMIN SETUP の Save groups で入る。Favorite Team・試合・順位表が読む）。
- 大会ルール（Competition rules の最初の中身）は `src/features/home/defaultRules.ts`。本番で Rules を保存済みならそちらが優先（Data Studio の `home_content` で確認）。
- 試合の開始時刻・コートの変更は SUPERADMIN SETUP の「Match times」（`applyMatchTimes`）。「Generate schedule」をやり直すと消えるので、日程を作り直したあとに直す。
- 最初の言語は `src/i18n/translate.ts` の `DEFAULT_LANG`（今はミャンマー語）。ヘッダーの Register は `src/config.ts` の `SHOW_REGISTER_BUTTON`（今は false）。
- CSV は `worker/csv.ts`（登録データ `registrationRows`、試合 `matchRows`、グループの順位表 `groupRows`）。API は `/api/admin/{registrations|matches|groups}.csv`（Super Admin だけ）。
- gitで改行コードの差分が出る場合は `core.autocrlf` の設定を確認する（Windows で作業しているため）。

## 次の候補

- 本番へのデプロイ（テスト環境で皆の確認が終わってから）。
- 問い合わせ先を `src/content/info.ts` に、ルールを Home のルール欄に記入。

- 操作履歴・監査ログ。
- オンライン受付チームを既存の40試合枠へ割り当てる管理機能（運用方法の確定後）。
- 試合時間、コート数を管理画面から編集可能にする。

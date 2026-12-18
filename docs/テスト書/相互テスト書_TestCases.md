# Velocity Cup 2026 — Cross Test Cases / 相互テスト書

- **Version / 版**: 1.16.0 (2026-12-19: Matches CSV and Groups CSV (G-03, G-04); 2026-12-17: Myanmar first, no "Add to home screen", no Register button (A-05, A-12, A-14, B-01); 2026-12-16: Super Admin changes match start times and courts (I-16); 2026-12-16: tournament rules on Home, Final 10-minute halves (I-14), "No players" filter on Teams (I-15); 2026-12-11: Home Teams strip shows registered teams (I-13); 2026-12-10: long Competition rules with line breaks (I-12); 2026-12-10: contacts optional, logo up to 5 MB (C-05, C-17); 2026-12-07: Super Admin edits Home content (I-10, I-11); 2026-12-07: match duration and standings rules on Home (I-09); 2026-11-27: team registration switches and per-team logos (C), players registered by Admin in the Teams dialog (D), Team registrations page removed, CSV in SUPERADMIN SETUP (G); 2026-11-20: Top Scorers moved to a tab on Groups (O-11, O-19); 2026-11-20: less text on Home / Groups / Knockout, Favorite Team, Facebook in Contact, Matches toolbar in one line, 2nd yellow shown as yellow+red in one row; 2026-11-19: cards only for registered players, card shape without text, 2nd yellow → red, back numbers in a circle O-13〜O-18; 2026-11-19: yellow/red cards O-13〜O-15; 2026-11-18: same card everywhere, switches for Groups / All matches, no Details text, no page heading text, group colours, next match in admin / カードUI改善に合わせて更新)
- **Date / 作成日**: 2026-11-07
- **Target / 対象**: Velocity Cup 2026 web app (public pages, team & player registration, admin console) / 大会Webアプリ（公開ページ・チーム登録・選手登録・管理画面）
- **Related / 関連文書**: `docs/仕様書.md`, `docs/試合進行_仕様書.md`, `docs/得点者_仕様書.md`, `docs/グループ分け_仕様書.md`

---

## 0. Before you start / はじめに

| No. | EN | JA |
|---|---|---|
| 0-1 | Test only on the **test site**. Never use the production site. | **テスト環境だけ**で行う。本番のサイトは使わない。 |
| 0-2 | The yellow bar "TEST SITE — for testing only. Data will be deleted." must be at the top. If it is not there, stop and contact the organiser. | 画面の一番上に黄色い帯「TEST SITE — for testing only. Data will be deleted.」が出ていること。出ていなければ止めて、担当者に連絡する。 |
| 0-3 | **Do not enter real personal data.** Use made-up names, `@example.com` e-mails and numbers like `09000000001`. | **本物の個人情報は入れない。** 名前は架空、メールは `@example.com`、電話番号は `09000000001` のような番号を使う。 |
| 0-4 | Admin passwords are **not** written in this document. The organiser gives them to you separately. Do not share them in chat, e-mail or screenshots. | Admin のパスワードは本書に書かない。担当者から別に受け取る。チャット・メール・スクリーンショットで共有しない。 |
| 0-5 | Everyone shares one test site. **Initialize**, **Save groups**, **Generate schedule**, **Reset all matches** and the **🎲 test buttons** change data for everyone. Run them only in the phase where this document says so, and tell the other testers first. | テスト環境は全員で共有している。**Initialize**・**Save groups**・**Generate schedule**・**Reset all matches**・**🎲 のテストボタン**は全員のデータを変える。本書で指定したフェーズでだけ行い、先にほかのテスターに知らせる。 |
| 0-6 | Write the result in the **Result / 結果** column: `OK`, `NG` (failed), or `Skip` (could not test, write why in the note). | **Result / 結果** 欄に `OK`・`NG`（失敗）・`Skip`（できなかった。理由をメモに書く）を書く。 |
| 0-7 | For every `NG`, fill in a bug report (section 6) with a screenshot or a screen recording. | `NG` のときは、スクリーンショットか画面録画を付けて、不具合報告（6章）を書く。 |

## 1. Test environment / テスト環境

| Item / 項目 | Value / 値 |
|---|---|
| Tournament site / 大会サイト | `https://velocity-cup-staging.komyat-8mk.workers.dev/20261220/` |
| Team registration / チーム登録 | `https://velocity-cup-staging.komyat-8mk.workers.dev/registration/20261220/` |
| Admin sign-in / 管理者ログイン | `https://velocity-cup-staging.komyat-8mk.workers.dev/20261220/admin` |
| Registration limits / 登録の制限 | **Off on the test site.** The 40-team limit and the deadlines are not checked here (production only). / **テスト環境では無効。** 40チームの定員と締め切りは確認しない（本番だけ）。 |

### 1.1 Devices and browsers / 端末とブラウザー

Test each section on at least one device in the table. Write the device in the note. / 各章を、下の表の端末のどれか1つ以上で行う。メモ欄に端末を書く。

| Code | Device / 端末 | Browser / ブラウザー |
|---|---|---|
| PC | Windows or Mac (width 1280px or more) / Windows か Mac（幅1280px以上） | Chrome, Edge, Safari |
| iPad | iPad (portrait and landscape) / iPad（縦・横） | Safari |
| iPhone | iPhone | Safari |
| Android | Android phone / Android スマホ | Chrome |

### 1.2 Accounts / アカウント

| Username / ユーザー名 | Role / 役割 | Court / 担当コート |
|---|---|---|
| `superadmin` | Super Admin | All / 全コート |
| `subadmin1`, `subadmin2` | Sub Admin | Court 1 |
| `subadmin3`, `subadmin4` | Sub Admin | Court 2 |
| `subadmin5`, `subadmin6` | Sub Admin | Court 3 |

## 2. Test phases / テストの順番

Run the phases in this order. Phases 3–5 depend on the data made in earlier phases. / この順番で行う。フェーズ3〜5は、前のフェーズで作ったデータを使う。

| Phase / フェーズ | Sections / 章 | Who / だれが | Data changes / データの変更 |
|---|---|---|---|
| 1 | A, B, C, D, E | All testers / 全員 | Each tester registers their own test team. / 各自テストチームを登録する |
| 2 | F, G | Super Admin tester + Sub Admin testers / Super Admin 担当と Sub Admin 担当 | Signs in, downloads CSV / ログイン・CSV |
| 3 | H | **Super Admin tester only** / **Super Admin 担当だけ** | Makes groups and the schedule / グループと試合を作る |
| 4 | I, J, K, L, M, N, O | All testers (admin cases: assigned testers) / 全員（管理画面のケースは担当者） | Plays matches / 試合を進める |
| 5 | P, Q, R, S, T, U | Assigned testers / 担当者 | Random results, reset / ランダム結果・リセット |

---

## 3. Public site / 公開ページ

### A. Common layout and navigation / 共通の画面とメニュー

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| A-01 | Open the tournament site URL.<br>大会サイトの URL を開く。 | Home opens. The yellow TEST SITE bar, the Velocity FC logo and "VELOCITY CUP 2026" are shown.<br>Home が開く。黄色の TEST SITE の帯、Velocity FC のロゴ、「VELOCITY CUP 2026」が出る。 | All | | |
| A-02 | Open the site root `https://velocity-cup-staging.komyat-8mk.workers.dev/`.<br>サイトのルート（`/`）を開く。 | You are moved to `/20261220/`.<br>`/20261220/` に移動する。 | PC | | |
| A-03 | (PC) Click each item in the left menu: Home, Matches, Live, Groups, Knockout, Teams.<br>（PC）左のメニューを順に押す。 | Each page opens. The pressed item is highlighted. The address bar shows a normal URL such as `/20261220/matches`.<br>各ページが開く。押した項目が強調される。アドレスバーは `/20261220/matches` のような普通の URL。 | PC | | |
| A-04 | (Phone/iPad) Check the bottom menu.<br>（スマホ・iPad）下のメニューを見る。 | 5 items in this order: Home, Matches, **Live (centre)**, Groups, Knockout. Each opens its page.<br>Home・Matches・**Live（真ん中）**・Groups・Knockout の5つ。押すとそのページが開く。 | iPhone, Android, iPad | | |
| A-05 | (Phone/iPad) Tap ☰ at the top right.<br>（スマホ・iPad）右上の ☰ を押す。 | A menu opens with the language switch (EN / မြန်မာ) only. (No "Register" and no "Add to home screen" since 2026-12-17.)<br>メニューが開き、言語切り替えだけがある（2026-12-17 から「Register」と「Add to home screen」は無い）。 | iPhone, Android, iPad | | |
| A-06 | Open ☰, then close it by: tapping outside, moving to another page, and (PC keyboard) pressing Esc.<br>☰ を開き、外をタップ・別ページへ移動・（キーボード）Esc で閉じる。 | The menu closes each time.<br>どの方法でもメニューが閉じる。 | iPhone, iPad | | |
| A-07 | Rotate the iPad / make the PC window narrow (about 400px).<br>iPad を回す／PC のウィンドウを狭く（約400px）する。 | The title and the buttons never overlap. No sideways scrolling of the whole page.<br>タイトルとボタンが重ならない。ページ全体が横にスクロールしない。 | iPad, PC | | |
| A-08 | Open `/20261220/this-page-does-not-exist`.<br>存在しない URL を開く。 | The tournament 404 page is shown (not a blank page).<br>大会の 404 ページが出る（真っ白にならない）。 | PC | | |
| A-09 | Open `/20261220/info` and `/20261220/standings`.<br>`/20261220/info` と `/20261220/standings` を開く。 | `/info` moves to Home. `/standings` moves to Groups.<br>`/info` は Home、`/standings` は Groups に移動する。 | PC | | |
| A-10 | Open any page and press the browser's reload button.<br>どのページでもブラウザーの再読み込みを押す。 | The same page opens again (no 404).<br>同じページがもう一度開く（404 にならない）。 | All | | |
| A-11 | (Android Chrome) ☰ → "Add to home screen".<br>（Android Chrome）☰ →「Add to home screen」。 | The install dialog opens. After installing, the app icon opens `/20261220/`.<br>インストール画面が出る。インストール後、アイコンから `/20261220/` が開く。 | Android | | |
| A-12 | (iPhone/iPad Safari) Open ☰ and look for "Add to home screen".<br>（iPhone・iPad Safari）☰ を開いて「Add to home screen」を探す。 | It is not there (removed 2026-12-17).<br>無い（2026-12-17 に削除）。 | iPhone, iPad | | |
| A-13 | Open the site from the installed home-screen icon, then open ☰.<br>ホーム画面のアイコンから開き、☰ を開く。 | It shows that the app is already added.<br>「追加済み」と出る。 | Android, iPhone | | |
| A-14 | (PC) Look at the top right of the header. Then open `/registration/20261220/` directly.<br>（PC）ヘッダーの右上を見る。次に `/registration/20261220/` を直接開く。 | There is no "Register" button (only the language switch). The registration page still opens from its URL.<br>「Register」ボタンは無い（言語切り替えだけ）。登録画面は URL から開ける。 | PC | | |
| A-15 | (PC) Scroll a long page (Matches).<br>（PC）長いページ（Matches）をスクロールする。 | The left menu stays in place under the header.<br>左メニューはヘッダーの下で動かない。 | PC | | |
| A-16 | Look at the colours of every page, admin and registration.<br>全ページ・管理画面・登録画面の色を見る。 | White background and black text. Colour only for meaning: green (LIVE), red (errors), yellow (warnings, PK, test-site bar).<br>白い背景と黒い文字。色は意味のあるところだけ。 | All | | |
| A-17 | Look at the bottom of the page and the bottom of the PC left menu.<br>ページの一番下と、PC の左メニューの下を見る。 | Footer is only "Copyright © 2026 M48W" (also on the registration page). No "Velocity Cup 2026 / 40 teams · 95 matches" in the left menu.<br>フッターは「Copyright © 2026 M48W」だけ（登録画面も）。左メニューの下に大会名・チーム数・試合数は無い。 | All | | |
| A-18 | Start a match (LIVE), then pause it, then finish it.<br>試合を開始（LIVE）→一時停止→終了する。 | The Live icon in the menu is green only while a match is LIVE.<br>LIVE の試合があるときだけ、メニューの Live アイコンが緑。 | All | | |
| A-19 | Open every page (public, admin, registration).<br>全部のページ（公開・管理・登録）を開く。 | No page heading text at the top (e.g. no "FULL TOURNAMENT SCHEDULE / All matches"). Buttons and short notes beside it stay: Sign out, "All matches"/"All groups"/"All teams", "Updates in real time".<br>ページの上に見出しの文字が無い。横のボタン・説明（Sign out、戻るボタン、Updates in real time など）は残っている。 | All | | |

### B. Language / 言語

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| B-01 | Open the site for the first time (or in a private window). Then choose EN and reopen.<br>初めて（またはプライベートウィンドウで）開く。次に EN を選んで開き直す。 | The site is in Myanmar first (since 2026-12-17). After choosing EN it stays in English.<br>最初はミャンマー語で出る（2026-12-17 から）。EN を選ぶと、開き直しても英語のまま。 | All | | |
| B-02 | Switch to မြန်မာ.<br>မြန်မာ に切り替える。 | The text changes to Myanmar at once. The page does not move. Myanmar letters are not broken (no boxes □).<br>すぐにミャンマー語になる。ページは移動しない。文字化け（□）がない。 | All | | |
| B-03 | In Myanmar, open every public page: Home, Matches, Live, Groups, Knockout, Teams, a match detail.<br>ミャンマー語のまま全ページを開く。 | All labels are in Myanmar. Numbers are 0–9. Team, club and player names are not translated. No English sentence is left (write any you find in the note).<br>ラベルがミャンマー語。数字は 0〜9。チーム名・クラブ名・選手名は翻訳されない。英語の文が残っていない（見つけたらメモに書く）。 | All | | |
| B-04 | Reload the page / close and open the browser again.<br>再読み込み／ブラウザーを開き直す。 | The chosen language is kept.<br>選んだ言語のまま。 | All | | |
| B-05 | In Myanmar, open the team registration and player registration pages.<br>ミャンマー語で登録画面・選手登録画面を開く。 | These pages are also in Myanmar, including error messages (try sending an empty form).<br>この画面もミャンマー語。エラーの文もミャンマー語（空のまま送って確認）。 | All | | |
| B-06 | Switch back to EN.<br>EN に戻す。 | Everything is English again.<br>全部英語に戻る。 | All | | |
| B-07 | Open the admin console in Myanmar mode.<br>ミャンマー語のまま管理画面を開く。 | The admin console stays in English (by design).<br>管理画面は英語のまま（仕様）。 | PC | | |

### C. Team registration / チーム登録

Preconditions: use made-up data only. Prepare 2 small logo images (PNG/JPEG/WebP, under 1 MB) and one file over 1 MB. / 前提: 架空のデータだけ使う。小さいロゴ画像（PNG・JPEG・WebP、1 MB 未満）を2つと、1 MB を超える画像を用意する。

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| C-01 | Open the team registration page.<br>チーム登録画面を開く。 | Only the form (and the event logo in the header). **No** text above the form (no explanation, no "12 / 40 teams registered", no deadline). Switch "More than one team" is off. Fields: Team name, Leader name, Phone number, Email address, logo.<br>フォームだけ（ヘッダーに大会ロゴ）。フォームの上に**文字が無い**（説明・登録数・締め切り無し）。スイッチ「More than one team」はオフ。欄は Team name・Leader name・Phone number・Email address・ロゴ。 | All | | |
| C-02 | Press the submit button with all fields empty.<br>全部空のまま送信する。 | It is not sent. Required fields are shown as errors.<br>送信されない。必須の項目がエラーになる。 | All | | |
| C-03 | Enter an e-mail without "@" (for example `test.example.com`).<br>「@」の無いメールを入れる。 | An error is shown. It is not sent.<br>エラーが出る。送信されない。 | PC | | |
| C-04 | Enter letters in the phone field (for example `abc`).<br>電話番号に文字を入れる。 | An error is shown. It is not sent.<br>エラーが出る。送信されない。 | PC | | |
| C-05 | Choose a logo file over 5 MB, or a PDF/GIF file. Then choose a 2–5 MB photo.<br>5 MB を超える画像、または PDF・GIF を選ぶ。そのあと 2〜5 MB の写真を選ぶ。 | It is refused with a message (format or size). The 2–5 MB photo is accepted (it is made small before sending).<br>メッセージが出て受け付けない（形式・サイズ）。2〜5 MB の写真は受け付ける（送る前に小さくする）。 | PC | | |
| C-06 | Choose a valid logo.<br>正しいロゴを選ぶ。 | A preview of the logo is shown.<br>ロゴのプレビューが出る。 | All | | |
| C-07 | Switch off: Team name `QA Solo <your initials>`, leader name, phone `0900000xxxx`, `<you>@example.com`, logo. Submit.<br>スイッチはオフのまま、チーム名 `QA Solo <イニシャル>`、Leader 名、電話、メール、ロゴを入れて送信する。 | The complete page shows Club = the team name, Team, Leader and the logo. There is **no** "Register players" button.<br>完了画面に Club（＝チーム名）・Team・Leader・ロゴが出る。「Register players」ボタンは**無い**。 | All | | |
| C-08 | Register again with the **same team name**.<br>**同じチーム名**でもう一度登録する。 | It is refused: the team name is already registered. Nothing is registered.<br>「登録済み」で断られる。何も登録されない。 | PC | | |
| C-09 | Turn on "More than one team". Check the fields. Press "＋" to add 2 more team names (3 in total). Enter Club name `QA Club <initials>`, one logo, and submit.<br>「More than one team」をオン。欄を見る。「＋」でチーム名を2つ足して（計3つ）、Club name `QA Club <イニシャル>`、ロゴ1つで送信する。 | Club name appears; a second switch "A logo for each team" appears (off). All 3 teams are on the complete page with one shared logo.<br>Club name の欄と2つ目のスイッチ「A logo for each team」（オフ）が出る。完了画面に3チーム、ロゴは共通の1つ。 | All | | |
| C-10 | More than one team: make two of the names the same and submit.<br>複数チームで、チーム名を2つ同じにして送信する。 | It is refused and **none** of the teams is registered.<br>断られて、**どのチームも**登録されない。 | PC | | |
| C-11 | Turn on both switches. Check that a "Logo" button is next to each team name and the shared logo field is gone. Submit with a logo for only 1 of 2 teams.<br>両方オン。各チーム名の横に「Logo」ボタンがあり、共通のロゴ欄が消えることを見る。2チームのうち1つだけロゴを選んで送信する。 | "Please choose a logo for every team." Nothing is registered.<br>「Please choose a logo for every team.」。何も登録されない。 | All | | |
| C-12 | Choose a **different** logo for each of the 2 teams and submit.<br>2チームそれぞれに**違う**ロゴを選んで送信する。 | Both teams are registered. On the Teams page each team shows its own logo.<br>2チームとも登録。Teams で各チームが自分のロゴで出る。 | All | | |
| C-13 | Turn "More than one team" off again after adding names.<br>名前を足したあと「More than one team」をオフに戻す。 | Only the first team name stays; Club name and the second switch disappear.<br>最初のチーム名だけ残り、Club name と2つ目のスイッチが消える。 | PC | | |
| C-14 | Enter a 121-character team name.<br>121文字のチーム名を入れる。 | It is refused (max 120 characters).<br>断られる（120文字まで）。 | PC | | |
| C-15 | Enter `<script>alert(1)</script>` as a team name and register it. Open the Teams page.<br>チーム名に `<script>alert(1)</script>` を入れて登録し、Teams を開く。 | The text is shown as plain text. No pop-up appears.<br>文字としてそのまま出る。ポップアップは出ない。 | PC | | |
| C-16 | (Production only — Skip on test site) 41st team / after 2026-12-06 23:59:59 JST. Also open `/registration/20261220/verify` and `/members`.<br>（本番だけ。テスト環境では Skip）41チーム目・締め切り後。`/verify`・`/members` も開く。 | "Registration is full" / "Registration is closed" and no form. `/verify` and `/members` go to the form page.<br>「満員」「締め切り」と出てフォームが出ない。`/verify`・`/members` はフォームの画面へ移動する。 | — | Skip | Test site has limits off. / テスト環境は制限なし |
| C-17 | Register a team with **empty** Leader name, Phone and Email. Then try a wrong e-mail (`abc`) or a short phone (`123`).<br>Leader name・電話・メールを**空**にして登録する。次に、違う形のメール（`abc`）や短い電話（`123`）で試す。 | Empty contacts: registered; the complete page shows no Leader row. Wrong format: refused with a message. In the Teams dialog (Admin) the contact shows "—" and can be saved empty.<br>空なら登録できる（完了画面に Leader の行は出ない）。違う形は断られる。Teams のダイアログ（Admin）では連絡先が「—」で、空のまま保存できる。 | PC, iPhone | | |

### D. Player registration by Admin (Teams dialog) / Admin による選手登録（Teams のダイアログ）

Precondition: your team from C-07. Sign in as `subadmin1` or `superadmin` in the same browser, then open the public Teams page. / 前提: C-07 のチーム。同じブラウザーで `subadmin1` か `superadmin` でログインしてから、公開の Teams ページを開く。

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| D-01 | Signed **out**: open Teams and your team.<br>ログア**ウト**中に Teams で自分のチームを開く。 | Logo, name and players only. **No** Edit switch, **no** leader / phone / e-mail.<br>ロゴ・名前・選手だけ。Edit スイッチも Leader・電話・メールも**出ない**。 | All | | |
| D-02 | Signed in as `subadmin1`: open the same team.<br>`subadmin1` でログインして同じチームを開く。 | Under the logo: Leader, Phone, Email. An "Edit" switch (off) is next to "×".<br>ロゴの下に Leader・Phone・Email。「×」の横に「Edit」スイッチ（オフ）。 | All | | |
| D-03 | Turn on Edit.<br>Edit をオンにする。 | Left: logo with "Change logo", Club name, Team name, Leader name, Phone, Email. Right: 11 player rows (name + number), Save, Cancel. SubAdmin: **no** "Delete team".<br>左: ロゴと「Change logo」、Club name・Team name・Leader name・Phone・Email。右: 選手11行（名前・番号）、Save・Cancel。SubAdmin には「Delete team」が**無い**。 | All | | |
| D-04 | Enter 3 players (numbers 1, 2, 3) and Save.<br>3人（背番号1・2・3）入れて Save。 | Saved. Edit turns off. The 3 players appear in the list and on the public Teams page (after reload, signed out too).<br>保存され、Edit がオフに戻る。一覧と公開の Teams（ログアウトして再読み込みしても）に3人出る。 | All | | |
| D-05 | Edit again: change a player's name and swap numbers 1 and 2. Save.<br>もう一度 Edit: 選手名を変え、背番号1と2を入れ替えて Save。 | Saved without errors.<br>エラーなく保存される。 | PC | | |
| D-06 | Two players with the same number in one save.<br>1回の保存で、同じ背番号の2人。 | Refused (duplicate). Nothing is changed.<br>断られる（重複）。何も変わらない。 | PC | | |
| D-07 | Negative (-1) or decimal (1.5) number, or a name without a number.<br>マイナス・小数の背番号、番号の無い名前。 | Refused with a message.<br>メッセージが出て断られる。 | PC | | |
| D-08 | As `subadmin1`, clear a row of an existing player and Save.<br>`subadmin1` で今いる選手の行を空にして Save。 | "Only the Super Admin can delete players." Nothing is changed.<br>「Only the Super Admin can delete players.」。何も変わらない。 | PC | | |
| D-09 | As `superadmin`, clear that row and Save.<br>`superadmin` でその行を空にして Save。 | The player is deleted.<br>その選手が消える。 | PC | | |
| D-10 | (After phase 4) As `superadmin`, try to delete a player who scored a goal or got a card.<br>（フェーズ4の後）`superadmin` で、得点・カードの記録がある選手を消す。 | Refused: the player has goals or cards. Nothing is changed.<br>断られる（得点・カードの記録がある）。何も変わらない。 | PC | | |
| D-11 | Change the club name, team name, leader / phone / e-mail and logo. Save.<br>クラブ名・チーム名・連絡先・ロゴを変えて Save。 | Saved. New name and logo appear on Teams. The club name changes for all teams of the club; the logo only for this team. (After phase 3, the new name and logo also appear on Matches/Groups.)<br>保存。Teams に新しい名前とロゴ。クラブ名は同じクラブの全チームで変わり、ロゴはこのチームだけ。（フェーズ3の後は Matches・Groups にも反映） | PC | | |
| D-12 | As `superadmin`, "Delete team" → "Yes, delete team" on a test team (not in a group). Then try on a team in a group (after phase 3).<br>`superadmin` でテストチーム（グループに入っていない）を「Delete team」→「Yes, delete team」。フェーズ3の後、グループのチームでも試す。 | The test team disappears from Teams. The team in a group is refused (in a group).<br>テストチームは Teams から消える。グループのチームは断られる。 | PC | | |

### E. Teams page / Teams 画面

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| E-01 | Open Teams.<br>Teams を開く。 | Only the "Registered teams" list is shown, with logo and team name cards. (There is no "Competition teams" list.)<br>「Registered teams」の一覧だけが出る。ロゴとチーム名のカード（「Competition teams」は無い）。 | All | | |
| E-02 | Select a team card.<br>チームのカードを押す。 | A dialog opens with the logo, name and registered players (or "no players" text).<br>ダイアログにロゴ・名前・登録選手（いなければその旨）が出る。 | All | | |
| E-03 | Close the dialog with "×" and (PC) Esc.<br>「×」・（PC）Esc で閉じる。 | The dialog closes each time. There is no "Back" button.<br>どちらでも閉じる。「Back」ボタンは無い。 | All | | |
| E-04 | A team without a logo, or a broken logo.<br>ロゴの無い・壊れたロゴのチーム。 | A badge ("FC" or the initial) is shown instead.<br>代わりにバッジ（「FC」や頭文字）が出る。 | PC | | |

---

## 4. Admin console / 管理画面

### F. Sign-in and permissions / ログインと権限

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| F-01 | Open the admin sign-in URL.<br>管理者ログインの URL を開く。 | Username and Password fields. No admin button on public pages.<br>ユーザー名とパスワードの欄。公開ページには Admin ボタンが無い。 | PC | | |
| F-02 | Sign in with a wrong password.<br>違うパスワードでログインする。 | "Invalid" message. Not signed in.<br>エラーが出る。ログインできない。 | PC | | |
| F-03 | Same username: wrong password 5 times in a row, then the correct one.<br>同じユーザー名で5回続けて間違え、そのあと正しく入れる。 | Sign-in is blocked for 60 seconds, then works again.<br>60秒間ログインできない。そのあとはできる。 | PC | | |
| F-04 | Sign in as `superadmin`. Try `  SuperAdmin ` (spaces and capitals).<br>`superadmin` でログイン。`  SuperAdmin `（空白・大文字）でも試す。 | Both work. The console shows "ALL COURTS · superadmin".<br>どちらもログインできる。「ALL COURTS · superadmin」と出る。 | PC | | |
| F-05 | Sign in as `subadmin1`.<br>`subadmin1` でログイン。 | "COURT 1 · subadmin1". Only Court 1 matches can be chosen. No group, announcement, reset, test-tool or CSV sections.<br>「COURT 1 · subadmin1」。Court 1 の試合だけ選べる。グループ・お知らせ・リセット・テストツール・CSV は出ない。 | PC, iPad | | |
| F-06 | Open `/20261220/admin/registrations` (signed in).<br>ログイン中に `/20261220/admin/registrations` を開く。 | 404 page (the page was removed). There is no "Team registrations" in the side menu.<br>404（画面は廃止）。サイドメニューに「Team registrations」は無い。 | PC | | |
| F-07 | Press "Sign out".<br>「Sign out」を押す。 | Back to the sign-in page. Opening `/20261220/admin/dashboard` again asks you to sign in.<br>ログイン画面に戻る。`/20261220/admin/dashboard` を開くとログインを求められる。 | PC | | |
| F-08 | Open `/20261220/admin/unknown` while signed in, and while signed out.<br>ログイン中・ログアウト中に `/20261220/admin/unknown` を開く。 | Signed in: 404 page. Signed out: sign-in page.<br>ログイン中は 404、ログアウト中はログイン画面。 | PC | | |
| F-09 | Open `/superadmin` and `/subadmin`.<br>`/superadmin` と `/subadmin` を開く。 | Both move to `/20261220/admin`.<br>どちらも `/20261220/admin` に移動する。 | PC | | |

### G. Registration data (Super Admin) / 登録データ（Super Admin）

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| G-01 | In SUPERADMIN SETUP, press "Download CSV". Open it in Excel.<br>SUPERADMIN SETUP の「Download CSV」で落とし、Excel で開く。 | Columns: Club, Team, Leader, Email, Phone, Player, Back number, Registered at. 1 row per player. Myanmar/Japanese letters are not broken. A value starting with `=` starts with `'`.<br>列が正しい。1行=1選手。文字化けしない。`=` で始まる値は先頭に `'` が付く。 | PC | | |
| G-02 | As `subadmin1`, look for "Download CSV".<br>`subadmin1` で「Download CSV」を探す。 | Not shown.<br>出ない。 | PC | | |
| G-03 | As `superadmin`, in SUPERADMIN SETUP press "Matches CSV". Open it in Excel.<br>`superadmin` で SUPERADMIN SETUP の「Matches CSV」を押し、Excel で開く。 | One row per match in time order: Match, Stage, Group, Court, Date, Start, End (Japan time), Home, Away, scores (empty before the match starts), PK, Status. No broken letters. Undecided teams are "TBD".<br>1行 = 1試合、時刻の順。Match・Stage・Group・Court・Date・Start・End（日本時間）・Home・Away・スコア（始まる前は空）・PK・Status。文字化けなし。未定のチームは「TBD」。 | PC | | |
| G-04 | Press "Groups CSV". Compare with the Groups page. As `subadmin1`, look for the two buttons.<br>「Groups CSV」を押し、Groups ページと比べる。`subadmin1` で2つのボタンを探す。 | Standings of groups A–H, same order and numbers as the Groups page (negative goal difference is a number). `subadmin1` does not see the buttons.<br>Group A〜H の順位表。Groups ページと同じ順番・数（マイナスの得失点差も数）。`subadmin1` にはボタンが無い。 | PC | | |

### H. Groups and schedule (Super Admin only) / グループ分けと試合作成（Super Admin 担当だけ）

Tell the other testers before starting. / 始める前にほかのテスターに知らせる。

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| H-01 | Open the console. Find the group board.<br>管理画面のグループ分けを見る。 | "Registered teams · not in a group" and groups A–H are shown.<br>「Registered teams · not in a group」と A〜H が出る。 | PC | | |
| H-02 | (PC) Drag a team with the mouse into Group A.<br>（PC）マウスでチームを A へドラッグ。 | The team moves into A. "Unsaved" is shown.<br>A に入る。「未保存」と出る。 | PC | | |
| H-03 | (iPad) Drag a team with your finger into Group B.<br>（iPad）指でドラッグして B へ。 | The team moves. The page does not scroll by mistake.<br>チームが動く。ページが勝手にスクロールしない。 | iPad | | |
| H-04 | Tap a team, then "Move here" on Group C.<br>チームをタップ →「Move here」（C）。 | The team moves into C.<br>C に入る。 | iPad, PC | | |
| H-05 | Put 5 teams into one group, then try a 6th.<br>1グループに5チーム入れて、6チーム目を入れる。 | The 6th is not accepted ("Move here" is disabled).<br>6チーム目は入らない（「Move here」が押せない）。 | PC | | |
| H-06 | "Remove from group" on a team.<br>チームの「Remove from group」。 | It goes back to "not in a group".<br>「not in a group」に戻る。 | PC | | |
| H-07 | Make changes, then "Reset to saved".<br>動かしてから「Reset to saved」。 | The board returns to the last saved state.<br>最後に保存した状態に戻る。 | PC | | |
| H-08 | Move a team without saving and try to leave the page.<br>保存せずにページを離れる。 | A confirmation asks before leaving.<br>離れる前に確認が出る。 | PC | | |
| H-09 | Put 5 teams in each of A–H (40 teams). "Save groups".<br>A〜H に5チームずつ（40チーム）入れて「Save groups」。 | Saved. The Groups page shows the teams with logos.<br>保存される。Groups にロゴ付きで出る。 | PC | | |
| H-10 | Leave one group with only 1 team, save, then "Generate schedule".<br>1チームだけのグループを作って保存し、「Generate schedule」。 | Refused: "Group X needs at least 2 teams".<br>断られる（2チーム以上必要）。 | PC | | |
| H-11 | With 8 groups of 5 teams, "Generate schedule".<br>5チーム×8グループで「Generate schedule」。 | 95 matches are made (80 group + 15 knockout). Schedule check: no court clashes, finishing 19:03.<br>95試合（グループ80＋決勝トーナメント15）。Schedule check で重複なし、19:03 終了。 | PC | | |
| H-12 | Start one match (K-03), then try to change the groups.<br>1試合開始（K-03）してから、グループを変える。 | Groups can no longer be changed.<br>グループはもう変えられない。 | PC | | |

### I. Home, My team, countdown / Home・マイチーム・カウントダウン

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| I-01 | Open Home.<br>Home を開く。 | Countdown to 2026-12-20 09:00 (JST) "first match at 9:00" counts down every second.<br>2026-12-20 9:00（JST）までのカウントダウンが1秒ごとに減る。 | All | | |
| I-02 | Check the participating teams list.<br>参加チームの一覧を見る。 | Logos are shown. The list scrolls sideways. "View all teams" opens Teams.<br>ロゴが出る。横にスクロールできる。「View all teams」で Teams が開く。 | All | | |
| I-03 | Check the bottom of Home.<br>Home の一番下を見る。 | Date, time, venue, address (EN/JA), Google Maps button and Contact with a "Facebook" button (opens the Facebook page in a new tab). No "THE CLUBS", "PLAY FAIR" or "40 / 40 teams registered" text on Home. The my-team box is titled "Favorite Team".<br>日付・時間・会場・住所（英語・日本語）・Google マップのボタン・Contact の「Facebook」ボタン（新しいタブで Facebook ページ）。Home に「THE CLUBS」「PLAY FAIR」「40 / 40 teams registered」は出ない。マイチームの見出しは「Favorite Team」。 | All | | |
| I-04 | Choose a team in "My team".<br>「My team」でチームを選ぶ。 | Its next match (time, court, opponent) and its group position are shown.<br>次の試合（時間・コート・相手）とグループの順位が出る。 | All | | |
| I-05 | Reload / reopen the browser.<br>再読み込み／開き直す。 | The chosen team is kept on this device.<br>この端末では選んだチームのまま。 | All | | |
| I-06 | With "My team" chosen on Home, open Matches.<br>Home でマイチームを選んでから Matches を開く。 | The team selector already shows that team, and only its matches are shown.<br>チーム選択にそのチームが入っていて、その試合だけ出る。 | All | | |
| I-07 | While the chosen team is playing (LIVE).<br>選んだチームが試合中のとき。 | The live score is shown in "My team".<br>「My team」に試合中のスコアが出る。 | PC | | |
| I-08 | (Organiser) Set the device clock to 2026-12-20 09:00 JST or later and open Home.<br>（担当者）端末の時計を 2026-12-20 9:00 JST 以降にして Home を開く。 | The countdown is not shown.<br>カウントダウンが出ない。 | PC | | |
| I-09 | Check the section above "Competition rules" (EN and Myanmar).<br>「Competition rules」の上の欄を見る（英語・ミャンマー語）。 | "Match Duration and Group Standings Rules": Group stage 12 minutes; Round of 16 and Quarter-finals 7-minute halves; Semi-finals 10-minute halves; Final 15-minute halves; 3-minute break between matches. Standings: points → goal difference → goals scored → head-to-head → penalty shoot-out; top 2 go to the Round of 16. No sideways scroll on phones.<br>試合時間（グループ12分、R16・準々決勝7分ハーフ、準決勝10分ハーフ、決勝15分ハーフ、各試合間3分）と順位の決め方（勝ち点→得失点差→総得点→直接対決→PK、上位2チーム進出）が出る。スマホで横スクロールしない。 | All | | |
| I-10 | Sign in as `superadmin`, open Home. Press "✎ Edit" on "Competition rules", add 2 rules (English + Myanmar), Save. Keep another browser (signed out) on Home.<br>`superadmin` でログインして Home を開く。「Competition rules」の「✎ Edit」で2行（英語・ミャンマー語）を足して Save。別のブラウザー（ログアウト中）で Home を開いておく。 | The rules appear as a numbered list in both browsers without reload; Myanmar shows the Myanmar text (English if empty). Signed out / `subadmin1`: no Edit buttons.<br>両方のブラウザーで再読み込みなしに番号付きで出る。ミャンマー語の画面はミャンマー語（空なら英語）。ログアウト中・`subadmin1` には Edit ボタンが無い。 | PC | | |
| I-11 | Edit "Match Duration and Group Standings Rules" (change a time, move a row with ↑↓, delete a row) and "Competition Information" (venue, Google Maps URL `http://…`, then `https://…`). Try Cancel once.<br>試合時間・順位の欄（時間を変える、↑↓で動かす、行を消す）と「Competition Information」（会場、地図 URL を `http://…`、次に `https://…`）を直す。Cancel も1回試す。 | Saved changes show at once. `http://` URL is refused with a message. Cancel keeps the old content. The heading says "Competition Information".<br>保存した内容がすぐ出る。`http://` はメッセージで断られる。Cancel で元のまま。見出しは「Competition Information」。 | PC, iPhone | | |
| I-12 | As `superadmin`, Edit "Competition rules". In Rule 1 write a long text (about 1,500 characters) with 2–3 line breaks, Save. Then try to type more than 2,000 characters.<br>`superadmin` で「Competition rules」の Edit。Rule 1 に改行を2〜3回入れた長い文（1,500文字くらい）を書いて Save。そのあと2,000文字より多く入れてみる。 | Each rule is a multi-line box with "(up to 2000 characters, line breaks OK)". The saved rule keeps the line breaks and stays a numbered item; on a phone it wraps with no sideways scroll. Typing stops at 2,000 characters. Other Home fields still allow 300.<br>各行は複数行のボックスで「(up to 2000 characters, line breaks OK)」と出る。保存した文は改行どおりに出て、番号付きのまま。スマホでも折り返して横にはみ出さない。2,000文字で止まる。ほかの欄は300文字のまま。 | PC, iPhone | | |
| I-13 | Open Home and look at "Teams". Compare with "View all teams". (Organiser) after "Save groups" in SUPERADMIN SETUP, look again.<br>Home の「Teams」を見る。「View all teams」と比べる。（担当者）SUPERADMIN SETUP で「Save groups」をしたあと、もう一度見る。 | The same registered teams as the Teams page (logo and team name) are shown in a row, before and after the groups are saved. Tapping a team does nothing. On a phone the row scrolls sideways inside the box only. With no registered teams: "No teams have registered yet."<br>グループ分けの前も後も、Teams ページと同じ登録チーム（ロゴとチーム名）が横に並ぶ。押しても何も起きない。スマホでは欄の中だけ横にスクロールする。登録が0なら「No teams have registered yet.」。 | PC, iPhone | | |
| I-14 | Open Home in English, then in Myanmar. Look at "Competition rules" and "Match Duration". Also on a phone.<br>Home を英語、次にミャンマー語で開く。「Competition rules」と「Match Duration」を見る。スマホでも見る。 | 33 numbered rules in the chosen language (Myanmar shows Myanmar). Rule 1 says "eleven (11) players". Final is "10-minute halves". No sideways scroll on the phone. (If the rules were saved before on this site, the saved rules show instead.)<br>選んだ言語で番号付きのルールが33個出る。ルール1は「eleven (11) players」。Final は「10-minute halves」。スマホで横にはみ出さない。（このサイトで前に Rules を保存していれば、保存した方が出る。） | PC, iPhone | | |
| I-15 | Open Teams signed out, then as `subadmin1` (and `superadmin`). Press "No players (N)", then press it again.<br>ログアウトで Teams を開く。次に `subadmin1`（と `superadmin`）で開く。「No players (N)」を押し、もう一度押す。 | Signed out: no button. Admin: the button shows the number of teams with 0 players; pressing it shows only those teams, pressing again shows all. After adding a player in the dialog, N goes down.<br>ログアウト: ボタンなし。Admin: ボタンに選手0人のチームの数が出る。押すとそのチームだけ、もう一度押すと全部。モーダルで選手を足すと N が減る。 | PC, iPhone | | |
| I-16 | (Organiser) As `superadmin`, open SUPERADMIN SETUP → "Match times". Change one match that has not started to a free time (24-hour HH:MM) and another court, "Save changes". Then try to put a match on the same court and time as another match. Also as `subadmin1`.<br>（担当者）`superadmin` で SUPERADMIN SETUP の「Match times」を開く。始まっていない試合を、空いている時刻（24時間の HH:MM）と別のコートにして「Save changes」。次に、ほかの試合と同じコート・同じ時刻にしてみる。`subadmin1` でも開く。 | The saved time and court show at once on Matches, the match page and the admin match list; other matches do not move. The overlap shows "Court N: … overlaps …" and cannot be saved. Started matches have no inputs. `subadmin1` does not see "Match times".<br>保存した時刻とコートが、Matches・試合のページ・管理の試合一覧にすぐ出る。ほかの試合は動かない。重なりは「Court N: … overlaps …」と出て保存できない。始まった試合には入力欄がない。`subadmin1` には「Match times」が出ない。 | PC, iPad | | |

### J. Matches page / Matches 画面

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| J-01 | Open Matches.<br>Matches を開く。 | Two small switches "Groups" and "All matches" (both off) and the team selector in one row (also on iPhone; no "Team" label). Only matches that are not finished, in time order. Card: [logo][home] ｜ time / court (before kick-off), score / LIVE + timer (playing), score / Finished (finished) ｜ [away][logo]. No "Details" text and no group name in the card. "All matches" on shows all 95.<br>小さいスイッチ「Groups」「All matches」（どちらもオフ）とチーム選択が1行（iPhone でも。「Team」の文字は無し）。終わっていない試合だけが時間の順。カードの真ん中は、始まる前は時間・コート、試合中は点数・LIVE、終了後は点数・Finished。カードに「Details」とグループ名は無い。All matches をオンで95試合。 | All | | |
| J-02 | Turn "Groups" on. Press a group heading, then press it again. Reload the page.<br>「Groups」をオンにする。グループの見出しを押し、もう一度押す。再読み込みする。 | Matches are grouped A–H (each in time order) and "Knockout" is last, with match counts and a light colour per group (Knockout black). The heading folds and opens the group. After reload "Groups" is still on and "All matches" is off again.<br>A〜H ごとにまとまり、最後に Knockout。見出しはグループごとの薄い色。見出しで折りたたみ・開く。再読み込み後も Groups はオン、All matches はオフに戻る。 | All | | |
| J-03 | Choose a team in the team selector. Reload the page.<br>チーム選択でチームを選び、再読み込みする。 | Only that team's matches are shown (in [Group]: only its group and knockout). The sort and the team are kept after reload.<br>そのチームの試合だけ出る。再読み込みしても並び替えとチームはそのまま。 | All | | |
| J-04 | Press a card (and a quarter-final after goals were recorded). With a keyboard, move to a card and press Enter. Press "Match details".<br>カードを押す（得点を記録した準々決勝でも）。キーボードでカードに移動して Enter。「Match details」を押す。 | Both teams' registered players (⑩ name) open side by side; scorers have ⚽ from the quarter-finals. Teams without players show "No players registered." Enter also opens/closes. "Match details" opens `/20261220/matches/<ID>`.<br>両チームの登録選手が左右に開く。準々決勝からは得点者に ⚽。Enter でも開閉できる。「Match details」で詳細ページが開く。 | All | | |
| J-05 | Open Home (live / my team), Live, a match page, a team page and a group page.<br>Home（試合中・マイチーム）・Live・試合の詳細・チームの詳細・グループの詳細を開く。 | Every match card looks the same as on Matches and opens the players when pressed (closed at first, also on the match page).<br>どの画面も Matches と同じカードで、押すと選手が開く（試合の詳細ページでも最初は閉じている）。 | All | | |

### K. Match control / 試合操作

Assign one tester per court as Sub Admin, and one as Super Admin. / コートごとに Sub Admin 担当を1人、Super Admin 担当を1人決める。

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| K-01 | Super Admin: open the match list in "SELECT MATCH". Finish a match.<br>Super Admin:「SELECT MATCH」の一覧を開く。試合を終わらせる。 | Status is "Not finished" at first. After "■ Finish match", the next unfinished match on the same court (later time) is selected automatically.<br>最初は「Not finished」。「■ Finish match」を押すと、同じコートの次の終わっていない試合が自動で選ばれる。 | PC, iPad | | |
| K-02 | Use the Court, Stage and Status filters.<br>Court・Stage・Status で絞り込む。 | The list and the count change. The selected match stays selectable even if it does not match the filter.<br>一覧と数が変わる。選んでいる試合は、条件に合わなくても選べるまま。 | PC | | |
| K-03 | Choose a group match and press "▶ Start match".<br>グループの試合を選び「▶ Start match」。 | State becomes ● LIVE, the timer starts from 00:00. Score +/− become usable.<br>● LIVE になり、タイマーが 00:00 から進む。点数の ＋／− が使える。 | PC, iPad | | |
| K-04 | Before starting, try +/−.<br>開始前に ＋／− を押す。 | Disabled. "Start the match to record goals." is shown.<br>押せない。「Start the match to record goals.」と出る。 | PC | | |
| K-05 | Press + for home twice and − once.<br>ホームの ＋ を2回、− を1回。 | Score 1. The score never goes below 0.<br>1点になる。0より下にならない。 | PC, iPad | | |
| K-06 | "Ⅱ Pause", wait 10 s, "▶ Resume".<br>「Ⅱ Pause」→10秒待つ→「▶ Resume」。 | Paused: timer stops, PAUSED shown. Resume continues from where it stopped.<br>止まっている間はタイマーが止まり PAUSED。再開は止めた所から。 | PC | | |
| K-07 | "■ Finish match".<br>「■ Finish match」。 | ■ Finished. No more control buttons. The match leaves Live.<br>■ Finished。操作ボタンが消える。Live から消える。 | PC | | |
| K-08 | Sub Admin (Court 1): check the court filter.<br>Sub Admin（Court 1）でコートの絞り込みを見る。 | Fixed to Court 1. Only Court 1 matches.<br>Court 1 で固定。Court 1 の試合だけ。 | PC, iPad | | |
| K-09 | Sub Admin (Court 1) operates a Court 1 match.<br>Sub Admin（Court 1）が Court 1 の試合を操作する。 | Works the same as Super Admin.<br>Super Admin と同じように操作できる。 | iPad | | |
| K-10 | Super Admin corrects the score of a finished group match (the next match not started yet).<br>Super Admin が、終わったグループの試合の点数を直す（次の試合はまだ）。 | It can be changed. The standings update.<br>直せる。順位表も変わる。 | PC | | |
| K-11 | Reload the admin page during a LIVE match.<br>試合中に管理画面を再読み込みする。 | The same match, state and timer (not reset to 00:00).<br>同じ試合・状態・タイマー（00:00 に戻らない）。 | iPad | | |

### L. Real-time updates / リアルタイム反映

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| L-01 | Open Live on a phone. On the admin iPad, add a goal.<br>スマホで Live を開き、管理の iPad で得点を入れる。 | The phone shows the new score within about 1–2 seconds without reloading.<br>再読み込みなしで1〜2秒以内に点数が変わる。 | iPhone, Android | | |
| L-02 | Start/Pause/Finish a match while Live, Matches, Groups and Home are open on other devices.<br>ほかの端末で Live・Matches・Groups・Home を開いたまま、開始・停止・終了する。 | All pages update by themselves.<br>どのページも自動で変わる。 | All | | |
| L-03 | Two admins (Super Admin and Sub Admin of the same court) operate the same match.<br>同じ試合を2人（Super Admin と同じコートの Sub Admin）で操作する。 | Both screens show the same score and state.<br>どちらの画面も同じ点数・状態。 | PC, iPad | | |
| L-04 | Check Live page: "On the pitch" and "Coming up".<br>Live の「On the pitch」と「Coming up」を見る。 | LIVE and PAUSED matches are on the pitch with timers. "Coming up" shows the next match for each court.<br>LIVE・PAUSED の試合がタイマー付きで出る。「Coming up」はコートごとに次の1試合。 | All | | |

### M. Group standings and tie decisions / 順位表と同点の順番決め

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| M-01 | Open Groups and one group (also on a phone, 320–430px).<br>Groups とグループ1つを開く（スマホ 320〜430px でも）。 | All columns on every device. On a phone only the table scrolls sideways (the page does not), and the # and Team columns stay on the left. Rows 1 and 2 have a green line on the left. Each group heading has its own light colour.<br>全部の列。スマホは表の中だけ横にスクロール（ページ全体は動かない）、# とチーム名は左に残る。1位・2位の左に緑の線。見出しはグループごとの薄い色。 | All | | |
| M-02 | Finish matches with win / draw / loss.<br>勝ち・引き分け・負けで試合を終える。 | Win 3, draw 1, loss 0 points. Only finished matches count.<br>勝ち3・引き分け1・負け0。終わった試合だけ数える。 | PC | | |
| M-03 | Make two teams equal on points but different goal difference.<br>勝ち点は同じで得失点差が違う2チームを作る。 | Better goal difference ranks higher. Then goals scored, then head-to-head.<br>得失点差 → 総得点 → 直接対決の順で上になる。 | PC | | |
| M-04 | Finish a whole group so that teams are still level after head-to-head on 1st/2nd or 2nd/3rd place (for example a 3-team cycle of 1–0 wins).<br>直接対決でも1・2位、2・3位で同じになるようにグループを終える（例: 3チームが1-0 で順番に勝つ）。 | "TIE DECISIONS" appears in the console for that group. The R16 places for that group stay empty (TBD).<br>管理画面にそのグループの「TIE DECISIONS」が出る。その R16 の枠は TBD のまま。 | PC | | |
| M-05 | In Tie decisions, use ↑/↓ and "Save order".<br>↑／↓ で並べ替えて「Save order」。 | Only tied teams can move. After saving, the panel disappears and the top 2 go into R16. The public Groups table shows the same order.<br>同点のチームだけ動かせる。保存すると欄が消え、1・2位が R16 に入る。公開の Groups も同じ順。 | PC | | |
| M-06 | A tie only between 4th and 5th place.<br>4位と5位だけが同点。 | No tie decision is required.<br>順番決めは出ない。 | PC | | |
| M-07 | After saving an order, change a result in that group (R16 not started).<br>順番を保存したあと、そのグループの結果を直す（R16 未開始）。 | The saved order is no longer used. Decide again if still tied.<br>保存した順番は使われない。まだ同点なら決め直す。 | PC | | |
| M-08 | Sub Admin: check the console.<br>Sub Admin で管理画面を見る。 | No tie decision panel (Super Admin only).<br>順番決めは出ない（Super Admin だけ）。 | PC | | |

### N. Knockout, auto-advance and PK / 決勝トーナメント・自動進出・PK

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| N-01 | Finish all matches of one group (others not finished).<br>1グループだけ全試合を終える。 | Its 1st and 2nd go into their R16 places at once (for example A1 vs H2: A1 filled, H2 still TBD).<br>その1・2位がすぐ R16 の枠に入る（例: A1 vs H2 の A1 だけ入る）。 | PC | | |
| N-02 | Open Knockout.<br>Knockout を開く。 | Round of 16 → Quarter-finals → Semi-finals → Final with times, courts and scores. The final is gold.<br>R16 → QF → SF → Final が時間・コート・点数付きで出る。決勝は金色。 | All | | |
| N-03 | Finish an R16 match with a winner.<br>R16 を勝敗ありで終える。 | The winner appears in the QF match.<br>勝者が QF に入る。 | PC | | |
| N-04 | R16 match tied: check the console.<br>R16 で同点にする。 | "Penalty shoot-out" panel appears. "■ Finish match" is disabled until there is a PK winner.<br>「Penalty shoot-out」欄が出る。PK の勝者が決まるまで「■ Finish match」が押せない。 | PC, iPad | | |
| N-05 | Enter PK 4–3 with +/−, then Finish.<br>PK 4–3 を入れて Finish。 | Finished. The PK winner advances. "PK 4–3" appears on Matches, Live, Knockout and Home (My team).<br>終わる。PK の勝者が進む。Matches・Live・Knockout・Home（マイチーム）に「PK 4–3」が出る。 | All | | |
| N-06 | Group matches: check for a PK panel.<br>グループの試合で PK 欄を探す。 | No PK panel in group matches.<br>グループの試合には PK 欄が無い。 | PC | | |
| N-07 | After the next match has started, change the result of the previous match (for example a group match after its R16 started).<br>次の試合が始まったあとで、前の試合の結果を直す（例: R16 開始後のグループの試合）。 | Refused: "The next match has already started. This result can no longer be changed."<br>断られる（次の試合が始まったので直せない）。 | PC | | |
| N-08 | Change an R16 result before its QF starts.<br>QF が始まる前に R16 の結果を直す。 | The QF team changes to the new winner.<br>QF のチームが新しい勝者に変わる。 | PC | | |
| N-09 | Knockout page before the group stage finishes.<br>グループ戦が終わる前の Knockout。 | A note that the knockout is not decided yet.<br>まだ決まっていない旨が出る。 | PC | | |
| N-10 | Open Knockout after R16 matches with a PK finished.<br>PK のある R16 が終わってから Knockout を開く。 | Every R16 card has space above and below; cards with a PK line do not touch the next card.<br>R16 のカードの上下に間がある。PK の行があっても隣とくっつかない。 | PC, iPhone | | |

### O. Goal scorers (from the quarter-finals) / 得点者（準々決勝から）

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| O-01 | Start a QF match. Press + for a team.<br>QF を開始し、チームの ＋ を押す。 | "Who scored?" opens with that team's players (circled number + name, e.g. ⑩ name), "Unknown player" and "Cancel".<br>「Who scored?」にそのチームの選手（⑩ 名前）・「Unknown player」・「Cancel」が出る。 | PC, iPad | | |
| O-02 | Choose a player.<br>選手を選ぶ。 | +1 goal. The goal list shows "minute' ⑩ name".<br>1点増える。ゴール一覧に「分' ⑩ 名前」が出る。 | PC, iPad | | |
| O-03 | Press +, then "Unknown player".<br>＋ →「Unknown player」。 | +1 goal without a scorer.<br>得点者なしで1点増える。 | PC | | |
| O-04 | Press +, then "Cancel" (and Esc on PC).<br>＋ →「Cancel」（PC は Esc も）。 | Nothing changes.<br>何も変わらない。 | PC | | |
| O-05 | "Change" on a goal in the list and choose another player.<br>ゴール一覧の「Change」で別の選手を選ぶ。 | The scorer changes. The score does not change.<br>得点者だけ変わる。点数は変わらない。 | PC | | |
| O-06 | Press −.<br>− を押す。 | That team's **last** goal is removed and the score goes down by 1.<br>そのチームの**最後の**ゴールが消え、1点減る。 | PC | | |
| O-07 | Double-tap a player quickly.<br>選手を素早く2回押す。 | Only one goal is added.<br>1点だけ増える。 | iPad | | |
| O-08 | A team with no registered players.<br>選手が登録されていないチーム。 | Only "Unknown player" is offered.<br>「Unknown player」だけ出る。 | PC | | |
| O-09 | R16 / group match: press +.<br>R16・グループの試合で ＋。 | No dialog; the score just increases (scorers are from QF only).<br>ダイアログは出ず、点数だけ増える（得点者は QF から）。 | PC | | |
| O-10 | Open the match detail and Live for that QF.<br>その QF の試合の詳細と Live を開く。 | Scorers with minutes are shown under each team (⚽ 13' ⑩ name).<br>各チームの下に得点者と時間が出る。 | All | | |
| O-11 | Open Groups → tab "Top Scorers" (`/20261220/groups/scorers`). Also check that Knockout has no Top scorers.<br>Groups のタブ「Top Scorers」を開く。Knockout に Top scorers が無いことも見る。 | Ranking of QF/SF/Final goals. Same number of goals = same rank. Unknown player and PK goals are not counted.<br>QF・SF・決勝のゴールのランキング。同じ数は同じ順位。Unknown と PK は数えない。 | All | | |
| O-12 | Sub Admin of another court tries to record a goal in this match.<br>別のコートの Sub Admin がこの試合で得点を入れる。 | Not possible (the match is not in their list).<br>できない（一覧に出ない）。 | PC | | |
| O-13 | Start any match (group or knockout). Press "Yellow card" for a team and choose a player; press "Red card" for the other team and choose a player.<br>どの試合でも開始し、チームの「Yellow card」で選手を選ぶ。もう一方の「Red card」でも選手を選ぶ。 | "Unknown player" is NOT in the list. Both cards appear in "CARDS" as a small coloured card shape (no text), minute and ⑩ name. Before kick-off the card buttons are disabled.<br>「Unknown player」は出ない。「CARDS」に小さなカードの形（文字なし）・分・⑩ 名前で2件出る。開始前はカードのボタンが押せない。 | PC, iPad | | |
| O-14 | Open that match card on a public page (EN and Myanmar). Then press "Remove" for one card in admin.<br>公開ページでその試合カードを開く（英語・ミャンマー語）。管理画面で1件「Remove」。 A yellow / red card shape (no text) with team, minute and ⑩ player. Hovering the shape shows "Yellow card" / "Red card" (Myanmar: အဝါကတ် / အနီကတ်). After Remove it disappears everywhere without reload.<br>黄色・赤のカードの形（文字なし）・チーム・分・⑩ 選手が出る。形にマウスを乗せると名前が出る（ミャンマー語も翻訳）。Remove すると再読み込みなしで消える。 | All | | |
| O-15 | Sub Admin of another court tries to record a card in this match.<br>別のコートの Sub Admin がこの試合にカードを入れる。 | Not possible (403).<br>できない（403）。 | PC | | |
| O-16 | Give the same player a 2nd yellow card in the same match.<br>同じ試合で同じ選手に2枚目のイエローを出す。 | The 2nd yellow AND a red card (same minute) are recorded. Admin and public show them in ONE row as a yellow card with a red card on top. A 3rd yellow does not add another red. A player who was sent off can still get cards.<br>2枚目のイエローと同じ分のレッドが記録される。管理画面・公開ページとも、黄の上に赤を重ねた形で1行に出る。3枚目のイエローではレッドは増えない。退場した選手にもカードを出せる。 | PC, iPad | | |
| O-17 | Press "Remove" on that 2nd yellow.<br>その2枚目のイエローを「Remove」。 | That row (2nd yellow and its red) disappears (admin and public). The 1st yellow stays.<br>2枚目のイエローとそのレッドが両方消える（管理画面・公開ページ）。1枚目のイエローは残る。 | PC | | |
| O-18 | Look at back numbers: match card players, Teams roster, Top scorers, admin pickers (scorer / card).<br>背番号を見る: 試合カードの選手、Teams の選手一覧、Top scorers、管理画面の得点者・カードの選択。 | Every back number is a number in a circle (e.g. ⑩). 1-digit and 2-digit numbers have the same circle size. No "#".<br>背番号はすべて丸の中の数字（例: ⑩）。1桁も2桁も同じ大きさの丸。「#」は出ない。 | PC, iPhone | | |
| O-19 | Groups: press the tabs "Groups" / "Top Scorers"; open `/20261220/groups/scorers` directly and reload; open Group A.<br>Groups のタブ「Groups」「Top Scorers」を押す。`/20261220/groups/scorers` を直接開いて再読み込み。Group A を開く。 | The selected tab is underlined; the URL changes; reload keeps the tab; Group A shows the tabs with "Groups" selected and the "All groups" button.<br>選んだタブに下線。URL が変わる。再読み込みしても同じタブ。Group A にもタブが出て「Groups」が選ばれ、「All groups」ボタンもある。 | All | | |

---

## 5. Other functions / その他の機能

### P. Test tools (test site only) / テストツール（テスト環境だけ）

**Super Admin tester only. Tell everyone first.** / **Super Admin 担当だけ。先に全員に知らせる。**

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| P-01 | Check the console.<br>管理画面を見る。 | "TEST TOOLS · TEST SITE ONLY" with 🎲 Group stage / Round of 16 / Quarter-finals / Semi-finals / Final.<br>「TEST TOOLS」に5つの 🎲 ボタンがある。 | PC | | |
| P-02 | Press "🎲 Round of 16" before the groups are finished.<br>グループが終わる前に「🎲 Round of 16」。 | "nothing to fill" (teams not decided).<br>「nothing to fill」（チームが決まっていない）。 | PC | | |
| P-03 | Press "🎲 Group stage".<br>「🎲 Group stage」。 | All unfinished group matches finish with random scores. Message shows the number of matches. If Tie decisions appears, save the order.<br>終わっていないグループの試合が全部ランダムの点数で終わる。試合数が出る。Tie decisions が出たら順番を保存する。 | PC | | |
| P-04 | Press R16, QF, SF, Final in order.<br>R16・QF・SF・Final を順に押す。 | Each stage finishes. Draws get a PK result. From QF, scorers are random. The champion appears in the final.<br>各ステージが終わる。同点は PK あり。QF から得点者もランダム。決勝が終わる。 | PC | | |
| P-05 | Press the same button again.<br>同じボタンをもう一度押す。 | "nothing to fill". Finished matches are not changed.<br>「nothing to fill」。終わった試合は変わらない。 | PC | | |
| P-06 | (Production only — organiser checks) The panel is not shown on production.<br>（本番。担当者が確認）本番では出ない。 | Not shown.<br>出ない。 | — | | |

### Q. Announcements / お知らせ

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| Q-01 | Super Admin: ANNOUNCEMENTS → English text, Type Info → "Publish announcement".<br>英語の本文、Info で公開する。 | It appears at once as a banner on public pages and the registration page (other devices without reload).<br>公開ページと登録ページの上にすぐ出る（ほかの端末も再読み込みなし）。 | All | | |
| Q-02 | Publish with Myanmar text too. Switch language.<br>ミャンマー語も入れて公開し、言語を切り替える。 | Myanmar mode shows the Myanmar text. Without Myanmar text, English is shown.<br>ミャンマー語のときはミャンマー語の本文。無ければ英語。 | All | | |
| Q-03 | Type "Warning".<br>種類を Warning にする。 | The banner looks like a warning (different colour).<br>警告の見た目（色が違う）。 | All | | |
| Q-04 | Publish 4 announcements.<br>4件公開する。 | Only the newest 3 are shown.<br>新しい3件だけ出る。 | PC | | |
| Q-05 | Close a banner with × on one device.<br>ある端末で × で閉じる。 | It stays closed on that device only. Other devices still show it.<br>その端末だけ閉じたまま。ほかの端末には出る。 | All | | |
| Q-06 | Hide / show / delete in the console.<br>管理画面で非表示・表示・削除。 | Public pages follow at once.<br>公開ページもすぐ変わる。 | PC | | |
| Q-07 | Empty English text, or 301 characters.<br>英語が空、または301文字。 | Refused.<br>断られる。 | PC | | |
| Q-08 | Text `<b>bold</b><script>alert(1)</script>`.<br>本文に HTML を入れる。 | Shown as plain text. No pop-up.<br>文字のまま出る。ポップアップは出ない。 | PC | | |

### R. Reset / リセット

**Super Admin tester only, at the end. Tell everyone first.** / **最後に Super Admin 担当だけ。先に全員に知らせる。**

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| R-01 | "↺ Reset all matches" → "Cancel".<br>「↺ Reset all matches」→「Cancel」。 | Nothing changes.<br>何も変わらない。 | PC | | |
| R-02 | "↺ Reset all matches" → "Yes, reset".<br>→「Yes, reset」。 | All matches are back to not started, knockout teams are TBD, goals and Top scorers are cleared. Groups and registrations stay.<br>全試合が未開始、決勝トーナメントは TBD、ゴールと Top scorers も消える。グループと登録はそのまま。 | PC | | |
| R-03 | "Seed knockout teams (for testing)" while groups are not finished.<br>グループが終わっていないときに「Seed knockout teams (for testing)」。 | R16 is filled from the current standings.<br>今の順位で R16 が埋まる。 | PC | | |
| R-04 | "Initialize" (confirm).<br>「Initialize」（確認あり）。 | Groups and matches are cleared. Registered teams are kept.<br>グループと試合が消える。登録チームは残る。 | PC | | |

### S. Connection loss / 通信が切れたとき

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| S-01 | Turn on airplane mode / turn off Wi-Fi on the admin iPad.<br>管理の iPad で機内モード／Wi-Fi を切る。 | A "disconnected" banner appears. Admin buttons are disabled. The last data stays on screen.<br>切断の帯が出る。管理のボタンが押せない。最後のデータは表示されたまま。 | iPad | | |
| S-02 | Turn the network on again.<br>通信を戻す。 | It reconnects by itself within about 10 s and shows the latest data.<br>10秒ほどで自動で再接続し、最新のデータになる。 | iPad, iPhone | | |
| S-03 | Lock the phone screen for 2 minutes, then open it.<br>スマホの画面を2分ロックして開く。 | The page shows the latest data (reconnects).<br>最新のデータになる（再接続）。 | iPhone, Android | | |

### T. Display on each device / 端末ごとの表示

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| T-01 | Open every public page on each device.<br>各端末で全公開ページを開く。 | No overlapping text, no cut-off buttons, no sideways page scroll (Knockout bracket may scroll inside its box).<br>文字の重なり・切れたボタン・ページの横スクロールが無い（Knockout の表は枠の中でスクロール可）。 | All | | |
| T-02 | Long team names (30+ characters).<br>長いチーム名（30文字以上）。 | Names wrap and do not cover scores or numbers.<br>折り返して、点数や数字に重ならない。 | iPhone, PC | | |
| T-03 | Buttons on phone and iPad.<br>スマホ・iPad のボタン。 | Easy to tap (about 44px or more). Admin + / − / player buttons are easy to press.<br>押しやすい（約44px以上）。管理の ＋／−・選手ボタンも押しやすい。 | iPhone, iPad | | |
| T-04 | Admin console on iPad (portrait and landscape).<br>iPad（縦・横）で管理画面。 | All controls are usable without zooming.<br>拡大しなくても全部操作できる。 | iPad | | |
| T-05 | Admin console on PC Chrome, Edge and Safari.<br>PC の Chrome・Edge・Safari で管理画面。 | Same behaviour in all browsers.<br>どのブラウザーでも同じ動き。 | PC | | |

### U. Security quick checks / セキュリティの簡単な確認

| ID | Steps / 手順 | Expected / 期待結果 | Device | Result / 結果 | Note / メモ |
|---|---|---|---|---|---|
| U-01 | Signed out, open `/20261220/admin/dashboard`.<br>ログアウト中に開く。 | Sign-in page. No admin data is shown.<br>ログイン画面。管理のデータは出ない。 | PC | | |
| U-02 | Look through all public pages for e-mails and phone numbers.<br>公開ページにメール・電話番号が無いか見る。 | No leader contact is shown anywhere public (only to signed-in Admins in the Teams dialog).<br>Leader の連絡先は公開ページに出ない（Teams のダイアログで、ログイン中の Admin にだけ出る）。 | PC | | |
| U-03 | Signed out, call `GET /api/admin/teams` in the browser address bar.<br>ログアウト中にブラウザーで `/api/admin/teams` を開く。 | 401 (no data).<br>401（データは出ない）。 | PC | | |
| U-04 | Session: sign in as admin, wait more than 12 hours (or next day).<br>管理者ログインから12時間以上たつ（翌日など）。 | You must sign in again.<br>もう一度ログインが必要。 | PC | | |

---

## 6. Bug report / 不具合報告

Copy this table for each `NG`. / `NG` ごとにこの表をコピーして書く。

| Item / 項目 | Write here / 記入 |
|---|---|
| Test ID / テストID | (e.g. K-06) |
| Tester / テスター | |
| Date and time (JST) / 日時（JST） | |
| Device, OS, browser / 端末・OS・ブラウザー | (e.g. iPad 10th gen, iPadOS 18, Safari) |
| Language / 言語 | EN / မြန်မာ |
| Account / アカウント | (e.g. subadmin3 — never write the password / パスワードは書かない) |
| Steps to reproduce / 再現手順 | 1. …<br>2. …<br>3. … |
| Expected / 期待結果 | |
| Actual / 実際の結果 | |
| How often / 頻度 | Always / Sometimes / Once — 毎回／ときどき／1回 |
| Screenshot or video / 画像・動画 | (attach / 添付) |
| Severity / 重要度 | High: blocks the tournament / Medium: wrong but has a workaround / Low: display only — 高: 大会が止まる／中: 回避できる／低: 見た目だけ |

## 7. Result summary / 結果のまとめ

| Section / 章 | Cases / 件数 | OK | NG | Skip | Tester / テスター |
|---|---|---|---|---|---|
| A. Common layout | 19 | | | | |
| B. Language | 7 | | | | |
| C. Team registration | 17 | | | | |
| D. Player registration (Admin) | 12 | | | | |
| E. Teams page | 4 | | | | |
| F. Sign-in and permissions | 9 | | | | |
| G. Registration data (CSV) | 4 | | | | |
| H. Groups and schedule | 12 | | | | |
| I. Home / My team | 16 | | | | |
| J. Matches | 5 | | | | |
| K. Match control | 11 | | | | |
| L. Real-time | 4 | | | | |
| M. Standings / ties | 8 | | | | |
| N. Knockout / PK | 10 | | | | |
| O. Goal scorers / cards | 19 | | | | |
| P. Test tools | 6 | | | | |
| Q. Announcements | 8 | | | | |
| R. Reset | 4 | | | | |
| S. Connection loss | 3 | | | | |
| T. Devices | 5 | | | | |
| U. Security | 4 | | | | |
| **Total / 合計** | **175** | | | | |

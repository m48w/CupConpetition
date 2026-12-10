# 仕様書・設計書: 連絡先を任意に、ロゴを 5MB までに

- **文書バージョン**: 1.0.0（実装済み 2026-12-10）
- **依頼**: ココさん（2026-12-10）
- **関連文書**: `docs/仕様書.md`（15章）、`docs/チーム登録変更_仕様書.md`

---

## 1. 仕様

### 1.1 Leader name・Phone・Email を任意にする

- チーム登録フォームの Leader name・Phone number・Email address は**任意**（空で送れる）。
- **入れたときだけ**形を確かめる（今と同じ）:
  - Email: `@` と `.` がある形、254文字まで。
  - Phone: 数字・空白・`+` `-` `( )` だけ、数字にして10〜15桁。
  - Leader name: 120文字まで。
- Teams のモーダル（Admin の Edit）でも同じく、空で保存できる。
- 表示: モーダルの連絡先で空の項目は「—」。登録完了画面の Leader は空なら出さない。CSV は空の欄。
- チーム名（とクラブ名）とロゴは今まで通り必須。

### 1.2 ロゴを 5MB までにする

- 画面で確かめる上限（選んだ**元のファイル**）を 1MB → **5MB** にする。チーム登録フォームと Teams のモーダルの「Change logo」の両方。
- 送る前にブラウザーで最大256px の WebP に縮める（今まで通り）。サーバーに届くのは小さい画像。
- **サーバーの上限（届いた画像 1MB まで）は変えない。** 保存先（Durable Object の SQLite）は1つの値が2MBまでのため、元の大きな画像は保存できない。縮められない古いブラウザーで1MBを超える画像を送ったときだけ、サーバーで断る（`INVALID_LOGO`）。
- 案内の文: 「up to 1 MB」→「up to 5 MB」（英語・ミャンマー語）。

## 2. 設計

| ファイル | 変更 |
|---|---|
| `worker/registration.ts` | `validateTeamRegistration`・`saveAdminTeam`: 連絡先が空なら確かめない（空の文字で保存）。必須はチーム名・クラブ名だけ |
| `src/pages/Registration.tsx` | 3つの欄の `required` を外す。ロゴの上限 `5_000_000`。完了画面の Leader は空なら出さない |
| `src/features/registration/TeamEditor.tsx` | 3つの欄の `required` を外す。ロゴの上限 5MB。連絡先の表示で空は「—」 |
| `src/i18n/messages.ts` | `reg.logo.hint`・`reg.err.logoSize` を 5MB に |
| `worker/api.test.ts` | 連絡先なしで登録・Admin 保存できる、入れたときは形を確かめるテスト |

# サブスク管理 (Subscription Manager)

登録しているサブスクリプションの支出を可視化し、AIに低コストな代替サービスを調査させ、重複や無駄を自動診断するセルフホスト型のWebアプリです。個人の財務データを外部のクラウドサービスに預けず、自分のマシン上で完結させることを目的に作りました。

## 主な機能

- **ダッシュボード**: 通貨別の月額/年額合計、カテゴリ別・サービス別の支出グラフ
- **見直し診断**: カテゴリ重複(例: クラウドストレージを2つ契約している等)を自動検出し、統合した場合の節約額を試算
- **AI代替案調査**: Claude(Haiku 4.5 + Web検索)が各サブスクについて低コストな代替サービスを調査。結果は出典付きでキャッシュ
- **支出履歴**: 今月/先月比較、月別の支出推移(サブスク/単発購入の積み上げグラフ)、年間支出予測
- **CSVインポート**: サブスク一覧CSVの一括登録、またはカード明細CSVから定期支払いを自動検出(重複料金・周期からヒューリスティックに判定)
- **多言語対応**: 日本語・英語・ドイツ語(Cookie保存、サーバー/クライアント両対応の自前i18n実装)
- **認証**: HMAC署名付きセッションCookieによるパスワード認証(全ページ・全APIをNext.js Proxyで保護)
- **通知/自動化**: `launchd`で毎晩支払日前日にmacOS通知を送信し、支払日を過ぎたサブスクを自動的に支出履歴へ記録

## 技術スタック

- **Next.js 16** (App Router, Proxy) / React 19 / TypeScript
- **better-sqlite3**: ローカルSQLiteでのデータ永続化
- **Recharts**: ダッシュボードのグラフ描画
- **@anthropic-ai/sdk**: Claude APIによるWeb検索連携型の代替案調査
- **Tailwind CSS v4**: デザインシステム(ライト/ダークテーマ対応)
- **launchd** (macOS): 常駐サーバー化・定期リマインダー実行

## セットアップ

```bash
npm install
```

`.env.local` を作成し、以下を設定してください。

```bash
cp .env.local.example .env.local
```

| 変数 | 必須 | 説明 |
|---|---|---|
| `APP_PASSWORD` | ✅ | ログインパスワード |
| `SESSION_SECRET` | ✅ | セッションCookie署名用のランダム文字列(`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`で生成) |
| `ANTHROPIC_API_KEY` | 任意 | AI代替案調査機能を使う場合のみ。https://console.anthropic.com/ で取得 |

## 起動

```bash
npm run dev
```

http://localhost:3000 をブラウザで開いてください。

## データの保存先

`data/app.db`(SQLite)にローカル保存されます。`.env*` と `data/*.db` はgitignore対象で、リポジトリには含まれません。

## ライセンス

個人利用目的のプロジェクトです。

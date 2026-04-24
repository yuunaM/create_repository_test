---
name: check-security
description: サーバーサイド・フロントエンド・キャッシュのセキュリティチェックを実行し、レポートを生成します。「セキュリティチェックをしたい」「脆弱性を確認したい」「キャッシュのセキュリティをチェックしたい」といったセキュリティ検証に最適です。
---

# セキュリティチェックスキル

このスキルは、サーバーサイド、フロントエンド、Next.jsキャッシュの実装コードに対してセキュリティチェックを実行し、docs/review/security.mdにレポートを作成します。

## いつ使用するか

- 「セキュリティチェックをしたい」
- 「セキュリティレビューをしたい」
- 「脆弱性を確認したい」
- 「セキュリティレポートを作成して」
- 「キャッシュのセキュリティをチェックしたい」
- 「ISRページで認証データが漏洩していないか確認したい」

## 事前読み込みファイル

実行前に以下のディレクトリ・ファイルを確認してください：
- `server/` 配下のサーバーサイド実装
- `src/` 配下のフロントエンド実装

## 実行ステップ

### 1. 実装コードを読み込む
サーバーサイド `server/` やフロントエンド `src/` などの実装コードを読み込みます。

### 2. セキュリティレポートを作成する
`docs/review/security.md` にセキュリティレポートを作成・更新します。

内容：
- セキュリティ項目のチェック
- セキュリティ項目以外のその他の項目もチェック
- セキュリティ問題を対応優先度順（極大、大、中、小、極小）に列挙

## セキュリティチェック項目

### 認証
- トークン管理: JWTやセッションは`httpOnly`かつ`Secure`なCookieを使用

### 認可
- Prismaでの認可: `where`句でデータアクセスを制限
- エンドポイント保護: tRPCミドルウェアで認証・権限を確認
- 適切なprocedureを使用しているか

### データベース
- データフィルタリング: Prismaの`select`や`where`を活用
- SQLインジェクション対策: PrismaのORMで自動防御
- Prisma Schemaでのバリデーション

### API
- 入力バリデーション: tRPCで`zod`を使用
- 入力の影響スコープ: ユーザーが悪意ある値を入れても被害が限定される設計

### XSS対策
- エスケープ: `dangerouslySetInnerHTML`は原則禁止
- CSP: `next.config.js`でCSPを設定

### CSRF
- CORS設定
- Cookie設定: `SameSite`属性を`Strict`または`Lax`に設定

### キャッシュセキュリティ（Next.js App Router）

Next.js App RouterのISR/SSGと認証の組み合わせによるデータ漏洩リスクを検出します。

| ルールID | リスクレベル | パターン | 影響 |
|----------|-------------|---------|------|
| CACHE-001 | 極大 | `revalidate` + `checkAuth()` | 認証状態のレスポンスが全ユーザーに配信 |
| CACHE-002 | 極大 | `generateStaticParams` + 認証 | ビルド時の認証状態が永続化 |
| CACHE-003 | 大 | `(user)/admin` + `force-dynamic`なし | ユーザー固有データの漏洩 |
| CACHE-004 | 大 | `userProcedure` + キャッシュ設定なし | 認証必須APIデータの漏洩 |
| CACHE-005 | 中 | `fetch` + 認証 + `cache`設定なし | 認証データのキャッシュ |

#### チェック手順
```bash
# revalidate 設定があるファイルを検索
grep -r "export const revalidate" src/app --include="*.tsx"
# generateStaticParams があるファイルを検索
grep -r "generateStaticParams" src/app --include="*.tsx"
# checkAuth を使用しているファイルを検索
grep -r "checkAuth" src/app --include="*.tsx"
# force-dynamic 設定を確認
grep -r "export const dynamic" src/app --include="*.tsx"
```

#### 修正方法
- 認証依存ページ: `export const dynamic = 'force-dynamic'`
- ISR + 認証分岐: 公開データのみキャッシュ、認証依存部分はクライアントコンポーネントで取得
- fetch + 認証: `cache: 'no-store'` を指定

### アプリケーション構成
- 環境変数の管理: `.env`ファイルをGitにコミットしない
- 依存パッケージの管理: 脆弱性を定期的に確認

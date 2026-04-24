# Next.js + Native テンプレート

## 🌐 テンプレ環境

- Production: https://template-nextjs-swart.vercel.app/
- Development: https://template-nextjs-git-main-if-app.vercel.app/
- Local: http://localhost:3000

## 🚀 クイックスタート
[セットアップガイド](./docs/getting-started.md)
```bash
bun run setup  # データベース含む完全セットアップ
bun dev        # 開発サーバー起動 → http://localhost:3000
```
--------------**フォークしたら上記を消して、以下を記載してください。**------------------

# {プロジェクト名}
## Production:  https://{未定ドメイン}→  https://{プロジェクト名}.vercel.app
- Supabase：https://supabase.com/dashboard/project/{プロジェクトID}
- Resend:
- Ably: 
- LINEログイン：

## Development: https://dev-{プロジェクト名}.if-tech-system.app
- Supabase：https://supabase.com/dashboard/project/{プロジェクトID}
- Resend:
- Ably: 
- LINEログイン：

## Local: http://localhost:3000

## 共通
- Vercel：https://vercel.com/if-tech-customer/{プロジェクト名}
- スクレイピングサブシステム：https://{プロジェクト名}-production.up.railway.app/


## 📚 ドキュメント

### 要件・仕様

- [プロジェクト概要](./docs/requirement/overview.md) - プロジェクトの目的、スコープ、KPI
- [機能一覧](./docs/requirement/features.md) - 全機能の詳細仕様と優先度
- [画面一覧](./docs/requirement/screens.md) - 全画面の詳細仕様と URL 設計

### 開発ガイド

- [アーキテクチャ](./docs/development/architecture.md) - フォルダ構成と設計思想
- [技術スタック](./docs/development/tech-stack.md) - 使用技術と選定理由
- [tRPC ガイド](./docs/development/trpc-guide.md) - API 実装パターン
- [開発ルール](./docs/development/rules.md) - ブランチ・コミット・コミュニケーション
- [日時処理とレスポンシブ](./docs/development/datetime-responsive.md) - 日時処理とレスポンシブデザイン
- [エラーハンドリング](./docs/development/error-handling.md) - エラーハンドリングのガイドライン

### デプロイ・インフラ

- [インフラ構成](./docs/deployment/infrastructure.md) - 環境情報と各種設定
- [Vercel セットアップ](./docs/deployment/vercel-setup.md) - デプロイ手順
- [URL 設定](./docs/deployment/url-config.md) - ログインチェック URL 設定

## 🛠 技術スタック概要

- **Frontend**: Next.js 15 + React + Mantine UI
- **Backend**: tRPC v11 + Prisma ORM
- **Database**: PostgreSQL (Supabase)
- **Auth**: Supabase Auth
- **Hosting**: Vercel
- **CI/CD**: GitHub Actions
- **Native**: React Native + Expo + Tamagui

詳細は [技術スタックドキュメント](./docs/development/tech-stack.md) を参照。

## 📝 主要コマンド

### 開発

```bash
bun dev              # 開発サーバー起動
bun run typecheck    # 型チェック
bun run lint:check   # Lint & Format チェック
bun run test:unit    # 単体テスト実行
```

### データベース

```bash
bun run db:up        # PostgreSQL 起動（Docker）
bun run db:migrate   # マイグレーション実行
bun run db:seed      # シードデータ投入
bun run db:studio    # Prisma Studio 起動
```

### デプロイ

```bash
bun run build        # ビルド
bun run dev-deploy   # 開発環境へデプロイ
bun run prod-deploy  # 本番環境へデプロイ
```
全コマンドは `package.json` の `scripts` セクションを参照。

## コンソールURL

### Supabase (本番)
- Dashboard: https://supabase.com/dashboard/project/pcsnuvmnhjypayyggolb
- API Settings: https://supabase.com/dashboard/project/pcsnuvmnhjypayyggolb/settings/api
- Database: https://supabase.com/dashboard/project/pcsnuvmnhjypayyggolb/settings/database
- Auth: https://supabase.com/dashboard/project/pcsnuvmnhjypayyggolb/auth/users

### Supabase (開発)
- Dashboard: https://supabase.com/dashboard/project/mbpxwrnkihfgnodryzjk
- API Settings: https://supabase.com/dashboard/project/mbpxwrnkihfgnodryzjk/settings/api
- Database: https://supabase.com/dashboard/project/mbpxwrnkihfgnodryzjk/settings/database
- Auth: https://supabase.com/dashboard/project/mbpxwrnkihfgnodryzjk/auth/users

### Vercel
- Dashboard: https://vercel.com/if-tech-customer/template-nextjs-reactnative
- Deployments: https://vercel.com/if-tech-customer/template-nextjs-reactnative/deployments
- Settings: https://vercel.com/if-tech-customer/template-nextjs-reactnative/settings
- Environment: https://vercel.com/if-tech-customer/template-nextjs-reactnative/settings/environment-variables










## AWS Terraform デプロイ情報（開発環境）

**最終デプロイ日時:** 2026-02-17 13:00:46

**デプロイURL:**
- CloudFront (HTTPS): https://d5ofay056buxz.cloudfront.net
- ALB (HTTP): http://myapp-dev-alb-45224420.ap-northeast-1.elb.amazonaws.com

**Cognito:**
- User Pool ID: ap-northeast-1_GI6x5zj8L
- Client ID: 1sa3br9sac4br4cebmalmmiol
- Region: ap-northeast-1
- Domain: myapp-dev-02eb244f.auth.ap-northeast-1.amazoncognito.com

**Database:**
- Endpoint: myapp-dev-db.cpuwssea8yrv.ap-northeast-1.rds.amazonaws.com:5432



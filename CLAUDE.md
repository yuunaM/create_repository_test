# CLAUDE.md

## Language Settings
Claude Codeは日本語で説明や回答を行ってください。ただし、以下は英語のままとします：
- コード内のコメント（既存コードのスタイルに合わせる）
- コミットメッセージ（プロジェクトのルールに従う）
- 技術用語やコマンド名

## 要件定義書
- @docs/requirement/overview.md: プロジェクト概要
- @docs/requirement/features.md: 機能仕様
- @docs/requirement/screens.md: 画面仕様

## 実装方法
- @.claude/rules/frontend-implementation.md: フロントエンドの実装ルール
- @.claude/rules/backend-implementation.md: バックエンドの実装ルール

## コーディングルール
- @.claude/rules/2-typescript.md: TypeScript のルール
- @.claude/rules/3-react.md: React のルール
- @.claude/rules/4-nextjs.md: Next.js のルール
- @.claude/rules/6-prisma.md: Prisma のルール

## Essential Commands

```bash
# Setup & Dev
bun run setup          # Complete setup (DB, migrations, seeding)
bun dev                # Development server with HTTPS
bun dev:turbo          # Development with Turbopack

# Database
bun run db:up          # Start PostgreSQL container
bun run db:migrate     # Run migrations
bun run db:generate    # Generate Prisma client
bun run db:seed        # Seed with test data
bun run db:studio      # Database studio

# Code Quality
bun run typecheck      # Type checking
bun run lint:check     # Lint and format check (Biome)
bun run lint:fix       # Auto-fix lint issues
bun run test:unit      # Unit tests

# Build & Deploy
bun run build          # Production build
bun run dev-deploy     # Development deployment
bun run prod-deploy    # Production deployment
```

## Architecture Overview

### Monorepo Structure
- **Web App**: `/src` - Next.js 16 with App Router, Mantine UI
- **Native App**: `/native` - Expo 52 with React Native, Tamagui UI
- **API**: `/server` - tRPC v11 with type-safe procedures
- **Database**: `/prisma` - PostgreSQL with Prisma ORM

### Authentication System
Supabase Auth with server-side session cookies. tRPC authorization levels:
- `publicProcedure` - No auth required
- `userProcedure` - Authenticated users
- `adminProcedure` - Admin users only

### tRPC API Design
- **Domain-based routing**: `/server/router/[domain].ts`
- **Repository pattern**: `/server/repository/[table].ts`
- **Schema validation**: `/schema/[table].ts`
- **Development panel**: http://localhost:3000/api/trpc/panel

### Key Conventions
- **UTC timestamps**: Converted to local time in frontend using dayjs
- **Test accounts**: admin (`admin@if-tech.co.jp`), user (`user@if-tech.co.jp`)
- **Git branch**: `<NotionTaskID>-<description>`
- **Git commit**: `<type>: <description> (#<TaskID>)`
- **Biome**: 2-space indent, single quotes, no semicolons, 80 char width
- **Deployment**: Vercel auto-deploy from `main` (dev) and `release` (prod)

## Optional Features


## ブラウザ操作・E2Eテスト
playwright-cli スキルを使用。Chrome DevTools MCPはパフォーマンス分析等の補助用途のみ。

## 特記事項
- any/interface/enum禁止。型エラーは無視せずに解消。
- asもできるだけなくしてください。

---
name: database
description: Prismaスキーマ設計・マイグレーション・シードデータ作成・zodバリデーションスキーマを包括的に支援します。「DBスキーマを設計したい」「テーブル設計をしたい」「シードデータを作りたい」「zodスキーマを実装したい」「Prismaの書き方は？」といったデータベース関連タスクに最適です。
---

# データベース設計・実装スキル

このスキルは、Prismaスキーマ設計、マイグレーション、シードデータ作成、zodバリデーションスキーマを包括的に支援します。

## いつ使用するか

- 「DBスキーマを設計したい」「テーブル設計をしたい」
- 「schema.prismaを生成・更新したい」「要件からデータベースを設計して」
- 「Prismaスキーマを設計したい」「新しいテーブルを追加したい」
- 「マイグレーションの実行方法は？」「リレーションの定義方法は？」
- 「シードデータを作りたい」「テストデータを生成したい」「seed.tsを更新したい」
- 「zodスキーマを実装したい」「バリデーションルールの書き方は？」
- 「schema/の使い方は？」「Prismaの型とzodの型の対応は？」

## 事前読み込みファイル

- `docs/requirement/overview.md`
- `docs/requirement/features.md`
- `docs/requirement/screens.md`
- `prisma/schema.prisma`
- `prisma/generated/client/index.ts`（存在する場合）
- `const/testAccounts.ts`（シードデータ作成時）

---

## Part 1: スキーマ設計

要件定義書からデータベースのスキーマを分析・生成し、`prisma/schema.prisma`に保存します。

### 実行ステップ

1. 要件定義書を読み込む
2. データベースのスキーマを生成・更新する
3. 生成したスキーマを`prisma/schema.prisma`に保存する
4. 改善点・不明点をユーザーに投げかける（優先度: 極大/大/中/小/極小）

### 注意点
- authはsupabaseを使用するので、セッションやパスワードリセットトークンなど不要な項目は生成しない
- 論理削除は負債になるので基本的に避ける

### schema.prisma作成ルール

#### 命名・基本フィールド
- モデル名：単数形のパスカル（User, OrderItem）
- カラム内のモデル名：キャメルケース（user, users, orderItems）
- 必須フィールド（全モデル・中間含む）
    - id：文字列ID `String @id @default(cuid())`
    - 中間テーブルでもサロゲートキーとしてidをつける。その場合は外部キーはユニーク化 例：`@@unique([userId, postId])`
    - createdAt：`DateTime @default(now())`
    - updatedAt：`DateTime @updatedAt`
- 論理名・用途のコメント必須

#### ドキュメント記述ルール

##### モデル上部コメント（アクター・ユースケース）

```prisma
// [モデルの日本語名]：[モデルの説明]
// [操作名]：[アクター（ロール名）]が[画面名]で[操作内容]
model Example {
```

アクター表記：
- `ユーザー（USER）` — 認証済み一般ユーザー
- `管理者（ADMIN）` — 管理者ロール
- `投稿者本人` — リソースの所有者
- `誰でも` — 認証不要（publicProcedure）

##### フィールドコメント（制約・値域）

```prisma
title     String // タイトル（1-100文字）
content   String // 内容（1-10000文字）
email     String @unique // メールアドレス（email形式、小文字に正規化）
published Boolean @default(false) // 公開設定（true: 公開、false: 下書き）
```

##### インデックスコメント

```prisma
@@index([email]) // メールアドレスで検索（findUniqueを高速化）
@@unique([postId, tagId]) // 同じ投稿に同じタグは一つだけ
```

#### 正規化・非正規化
- 基本は正規化
- 1:1 の固定値の単一値は enum で表現可
- 1:多のプリミティブ値は配列（String[]/Int[]）

#### JSONの取り扱い
- 原則：JSON禁止（型安全・検索性低下）
- 例外としてログなどの拡張フィールド/スナップショット用途のみ

#### リレーション/中間テーブル
- 外部キーは明示：`@relation(fields:[...], references:[...], onDelete: ..., onUpdate: ...)`
- 中間テーブルも共通3点必須（id, createdAt, updatedAt）＋重複防止の複合ユニーク
- onDelete/onUpdate 方針を決めて記述（Cascade/Restrict/SetNull）

#### 制約
- 初期から入れる：@id / @unique / 必須は NOT NULL / FK / 基本的範囲CHECK
- NULL許容の理由をコメント

#### インデックス
- 手動で足す：WHERE/ORDER BY頻出列

### モデル作成フロー
1. 画面・機能からデータ列挙
2. 正規化
3. Enum/配列/テーブル判断
4. 必須制約セット
5. データ連携（onDelete,onUpdate方針）
6. コメント記入
7. インデックスと理由

### トランザクション設計
- @@unique でDBに判定させ、アプリは例外を業務エラーへ変換
- 競合処理が発生するテーブルについて、配列の場合はテーブル化、高頻度更新カラムを別テーブル化
- 単一DB・短時間＋競合がまれ：楽観ロック＆リトライ
- 単一DB・短時間＋競合が頻発：悲観ロック
- 分散 or 長時間：予約テーブルで仮押さえ→本確定

---

## Part 2: Prismaリファレンス

Prismaの詳細なコード例は `references/prisma-patterns.md` を参照してください。

---

## Part 3: シードデータ

要件定義書からユースケースを洗い出して、`prisma/seed.ts`のシードスクリプトを生成・更新します。

### 目的
- データ作成の手間を省いて開発体験を上げる
- ユースケースを網羅してバグを少なくする

### テストアカウント
`const/testAccounts.ts` を参照してください。
- シードスクリプトはこのファイルからテストアカウント情報を取得します
- Auth Provider（Supabase Auth）にテストアカウントを自動作成・同期します

### 実行ステップ

1. 要件定義書を読み込んでユースケースを整理
2. `prisma/seed.ts` を生成/更新
3. シードスクリプトを実行: `bun run db:seed`
4. データを確認
5. 改善点・不明点をユーザーに投げかける

### シードスクリプトパターン
```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.comment.deleteMany()
  await prisma.post.deleteMany()
  await prisma.user.deleteMany()

  const admin = await prisma.user.create({
    data: { email: 'admin@if-tech.co.jp', name: 'Admin User', role: 'ADMIN' },
  })

  console.log('Seed data created:', { users: 1 })
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
```

---

## Part 4: zodバリデーションスキーマ

zodの詳細なパターンは `references/zod-patterns.md` を参照してください。

---

## レビュー観点

### スキーマ設計
- [ ] 画面構成要素に漏れがないか
- [ ] 全モデルに id/createdAt/updatedAt
- [ ] 重複は @@unique で防止
- [ ] NULL可の理由コメントがある
- [ ] onDelete/onUpdate が明示・理由記載
- [ ] JSON禁止（例外のみ）
- [ ] 主要 WHERE/ORDER BY に最小限の indexとその理由

### zodスキーマ
- [ ] zodでバリデーション定義
- [ ] 型をexport（`z.infer`使用）
- [ ] エラーメッセージは日本語
- [ ] Prisma Enumは`z.nativeEnum`
- [ ] DB型と一致
- [ ] any型を使用していない

### Prisma実装
- [ ] EnumはNativeEnum
- [ ] テーブル名は複数形（@@map）
- [ ] リレーションにはインデックス
- [ ] UUIDを使用（autoincrement禁止）
- [ ] マイグレーション実行済み
- [ ] Prisma Client生成済み

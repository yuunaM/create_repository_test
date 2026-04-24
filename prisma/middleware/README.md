# Prisma Middleware

このディレクトリには、Prismaクエリの実行前後に割り込み処理を行うMiddlewareが格納されています。

## 概要

Prisma Middlewareは以下のような横断的関心事を透過的に処理します：

- パフォーマンス計測
- エラーハンドリング
- データバリデーション
- 自動暗号化/復号化
- ページング制御
- 楽観的ロック

## アーキテクチャ

```
prisma/
├── prismaClient.ts          # Middleware登録とPrisma Client拡張
└── middleware/
    ├── README.md            # このファイル
    ├── _config.ts           # 各Middlewareの設定
    ├── index.ts             # Middlewareのエクスポート
    │
    ├── metrics.ts           # パフォーマンス計測
    ├── errorMapper.ts       # エラー変換
    ├── guardrails.ts        # 危険操作の警告
    ├── pagination.ts        # ページング制御
    ├── optimisticLock.ts    # 楽観的ロック
    └── crypto.ts            # フィールド暗号化
```

## Middlewareの有効化/無効化

`prisma/prismaClient.ts`の`registerMiddlewares()`関数で制御します：

```typescript
function registerMiddlewares() {
  middlewares.push(metricsMiddleware)       // パフォーマンス計測
  middlewares.push(errorMapperMiddleware)   // エラー変換
  middlewares.push(guardrailsMiddleware)    // 危険操作警告
  middlewares.push(paginationMiddleware)    // ページング制御
  middlewares.push(optimisticLockMiddleware) // 楽観的ロック
  // middlewares.push(cryptoMiddleware)     // 暗号化（必要時のみ有効化）
}
```

不要なMiddlewareはコメントアウトまたは削除してください。

## 各Middlewareの詳細

### 1. metrics.ts - パフォーマンス計測

**目的:** クエリの実行時間を計測し、遅いクエリを検出

**機能:**
- 開発環境で100ms超のクエリをログ出力
- 本番環境では外部メトリクスサービスへの送信が可能

**使用例:**
```typescript
// 自動的に計測される
const users = await prisma.user.findMany()
// [Metrics] User.findMany: 150ms
```

### 2. errorMapper.ts - エラー変換

**目的:** Prismaの技術的エラーをユーザーフレンドリーなビジネスエラーに変換

**変換マッピング:**
- `P2002` (ユニーク制約違反) → `BusinessError('DUPLICATE', '既に登録されているデータです')`
- `P2025` (レコード未存在) → `NotFoundError('データ')`
- `P2003` (外部キー制約違反) → `ValidationError('関連するデータが存在しません')`
- `P2034` (トランザクション競合) → `TransientError('競合が発生しました')`
- `P2031` (クエリタイムアウト) → `TransientError('タイムアウトしました')`

**使用例:**
```typescript
try {
  await prisma.user.create({
    data: { email: 'duplicate@example.com' }
  })
} catch (error) {
  // BusinessError { errorCode: 'DUPLICATE', message: '既に登録されているデータです' }
}
```

### 3. guardrails.ts - 危険操作の警告

**目的:** データの安全性を損なう可能性のある操作を警告

**チェック項目:**
- JSON型フィールドの使用検出（検索不可、型安全性の欠如）

**設定:**
```typescript
// _config.ts
export const ALLOW_JSON_MODELS = new Set(['AuditLog', 'Archive', 'Outbox'])
```

### 4. pagination.ts - ページング制御

**目的:** 大量データの誤取得を防止し、一貫した並び順を保証

**機能:**
- デフォルト最大取得件数: 200件
- デフォルト並び順: `createdAt desc`

**設定:**
```typescript
// _config.ts
export const PAGINATION_CONFIG = {
  maxTake: 200,
  defaultOrderBy: { createdAt: 'desc' as const }
}
```

**使用例:**
```typescript
// 上限なしで実行しても自動的に200件に制限
const users = await prisma.user.findMany()
// 実際には { take: 200, orderBy: { createdAt: 'desc' } } が適用される
```

### 5. optimisticLock.ts - 楽観的ロック

**目的:** 同時更新の競合を検出し、データの整合性を保証

**仕組み:**
1. データ読み取り時に`updatedAt`を記憶
2. 更新時に`__expectedUpdatedAt`として渡す
3. Middlewareが自動的にwhere条件に追加
4. 他ユーザーが先に更新していた場合、0件更新となり`TransientError`

**使用例:**
```typescript
// 1. データ読み取り
const post = await prisma.post.findFirst({
  where: { id: postId }
})

// 2. 更新時に__expectedUpdatedAtを指定
try {
  await prisma.post.updateMany({
    where: { id: postId },
    data: {
      title: 'Updated Title',
      __expectedUpdatedAt: post.updatedAt  // 読み取り時の値
    }
  })
  // 成功：他ユーザーの更新なし
} catch (error) {
  // TransientError: 他ユーザーによる更新を検出
}
```

### 6. crypto.ts - フィールド暗号化

**目的:** PII（個人識別情報）など機密フィールドを透過的に暗号化/復号化

**アルゴリズム:**
- AES-256-GCM（認証付き暗号化）
- 改ざん検知機能付き
- フォーマット: `iv:authTag:encryptedData` (base64)

**設定:**

1. 暗号化キーの生成:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

2. `.env`に追加:
```bash
DB_ENCRYPTION_KEY=生成したランダムキー（64文字）
```

3. 暗号化対象フィールドを設定:
```typescript
// _config.ts
export const ENCRYPT_FIELDS: Record<string, string[]> = {
  User: ['email', 'phone'],
  Customer: ['creditCardLast4']
}
```

4. `prismaClient.ts`で有効化:
```typescript
middlewares.push(cryptoMiddleware)
```

**使用例:**
```typescript
// 通常通りCRUD操作を行うだけ
const user = await prisma.user.create({
  data: {
    name: 'John Doe',
    email: 'john@example.com'  // 自動的に暗号化される
  }
})
// DBには暗号化された状態で保存

// 取得時は自動的に復号化される
const found = await prisma.user.findFirst({
  where: { id: user.id }
})
console.log(found.email)  // 'john@example.com'（復号化済み）
```

**既存データのマイグレーション:**
```typescript
// すべてのユーザーのemailを暗号化
const users = await prisma.user.findMany()
for (const user of users) {
  await prisma.user.updateMany({
    where: { id: user.id },
    data: { email: user.email }  // Middlewareが自動暗号化
  })
}
```

**注意事項:**
- 暗号化フィールドは検索・ソート不可（DB側で暗号化されているため）
- 検索が必要な場合はハッシュ値を別カラムに保存する設計を検討
- 既存の平文データも読み取り可能（後方互換性あり）

## Middlewareの実行順序

Middlewareは`registerMiddlewares()`で登録した順序と**逆順**に実行されます：

```typescript
// 登録順序
middlewares.push(metricsMiddleware)       // 1番目
middlewares.push(errorMapperMiddleware)   // 2番目
middlewares.push(guardrailsMiddleware)    // 3番目

// 実行順序（逆順）
// リクエスト時: 3 → 2 → 1 → クエリ実行 → 1 → 2 → 3
```

これにより、`metricsMiddleware`が最も外側でクエリ全体の実行時間を計測できます。

## 新しいMiddlewareの追加

1. `/prisma/middleware/`に新しいファイルを作成
2. 以下の型定義を使用:

```typescript
type MiddlewareParams = {
  operation: string  // 'findMany', 'create', 'update', etc.
  model?: string     // 'User', 'Post', etc.
  args: unknown      // クエリ引数
  query: (args: unknown) => Promise<unknown>  // 次のMiddlewareまたはクエリ実行
}

export const myMiddleware = async ({
  operation,
  model,
  args,
  query
}: MiddlewareParams) => {
  // 前処理
  console.log(`Before: ${model}.${operation}`)

  // 次のMiddlewareまたはクエリ実行
  const result = await query(args)

  // 後処理
  console.log(`After: ${model}.${operation}`)

  return result
}
```

3. `/prisma/middleware/index.ts`にエクスポート追加
4. `/prisma/prismaClient.ts`の`registerMiddlewares()`に追加

## デバッグ

開発環境では各Middlewareが詳細なログを出力します：

```typescript
// metrics.ts
[Metrics] User.findMany: 150ms

// guardrails.ts
[Guardrails] Possible JSON field usage detected in User.create
```

本番環境ではログ出力を抑制し、外部サービスへの送信を推奨します。

## パフォーマンスへの影響

- metrics: < 0.1ms（performance.now()の呼び出しのみ）
- errorMapper: < 0.1ms（エラー時のみ処理）
- guardrails: < 1ms（簡易的な文字列検査）
- pagination: < 0.1ms（引数の上書きのみ）
- optimisticLock: < 0.1ms（where条件の追加のみ）
- crypto: < 1ms/フィールド（暗号化/復号化処理）

通常のクエリ実行時間（数十〜数百ms）に比べて無視できるオーバーヘッドです。

## 関連ドキュメント

- [Prisma Client Extensions](https://www.prisma.io/docs/concepts/components/prisma-client/client-extensions)
- [AES-GCM暗号化](https://en.wikipedia.org/wiki/Galois/Counter_Mode)
- [楽観的ロック](https://en.wikipedia.org/wiki/Optimistic_concurrency_control)

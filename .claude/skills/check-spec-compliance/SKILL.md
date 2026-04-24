---
name: spec-compliance
description: 実装がプロジェクトの仕様書やルールに準拠しているかを検証し、違反箇所をレポートします。「仕様をチェックして」「ルール違反はある？」「レビューして」といった検証に最適です。
---

# 仕様準拠検証スキル

このスキルは、実装コードがプロジェクトのドキュメント（実装ルール、技術仕様）に準拠しているかを検証し、違反・不足箇所をレポートします。

## いつ使用するか

- 「現在の実装が仕様に準拠しているかチェックして」
- 「ルール違反はある？」
- 「このコードをレビューして」
- 「any型を使っていないか確認して」
- 「実装が正しいか検証して」
- 「ドキュメントのルールに従っているか確認して」

## 検証プロセス

### ステップ1: 対象特定

```bash
# 変更ファイル取得
git diff --name-only HEAD

# または特定ファイルをユーザーから指定
```

### ステップ2: レイヤー判別

ファイルパスからレイヤーを特定：

| パス | レイヤー | 参照ドキュメント |
|-----|---------|---------------|
| `src/app/**` | Frontend | 2_task_frontend.mdc, react_rules.mdc |
| `server/router/**` | Router | 2_task_backend.mdc, error-handling.md, auth.md |
| `server/repository/**` | Repository | prisma_rules.mdc, 2_task_backend.mdc |
| `schema/**` | Schema | schema/README.md, typescript_rules.mdc |
| `*.ts`, `*.tsx` | TypeScript | typescript_rules.mdc |

### ステップ3: レイヤー別チェックリスト

#### フロントエンド層（2_task_frontend.mdc, react_rules.mdcより）

- [ ] page.tsxはサーバーコンポーネントか
- [ ] コンポーネントは_components/配下に配置されているか
- [ ] any型を使用していないか
- [ ] tRPCのローディング状態を使用しているか（useState不要）
- [ ] フォームはReact Hook Form + Zodか
- [ ] schema/のスキーマを利用しているか
- [ ] 二重クリック防止（mutation）があるか（isPendingチェック）

#### Router層（2_task_backend.mdc, error-handling.md, auth.mdより）

- [ ] inputはschema/からimportしているか
- [ ] フロント用型をexportしているか
- [ ] 適切なprocedure（public/user/admin）か
- [ ] prisma直叩きしていないか（repository経由）
- [ ] 適切なエラークラス使用か（ValidationError, NotFoundError等）
- [ ] 認可レベルが仕様通りか（spec/auth.md参照）

#### Repository層（prisma_rules.mdc, 2_task_backend.mdcより）

- [ ] メソッド名はPrismaのメソッド名を踏襲しているか
- [ ] 引数はPrismaの自動生成型を利用しているか
- [ ] 返り値はPrismaの自動生成型を利用しているか

#### Schema層（prisma_rules.mdc, typescript_rules.mdcより）

- [ ] zodでバリデーション定義しているか
- [ ] DB型と一致しているか
- [ ] PrismaのEnumはNativeEnumか

#### 共通チェック（typescript_rules.mdcより）

- [ ] any型禁止
- [ ] interface禁止→type使用
- [ ] null禁止→undefined使用
- [ ] Enum禁止→Union型使用

### ステップ4: 仕様書照合

```bash
# 機能仕様確認
Read(file_path="docs/requirement/features.md")

# 画面仕様確認
Read(file_path="docs/requirement/screens.md")

# 認可仕様確認
Read(file_path="docs/spec/auth.md")
```

### ステップ5: レポート生成

```markdown
## 仕様準拠検証レポート

### サマリー
- ✅ 準拠: X件
- ⚠️ 警告: Y件
- ❌ 違反: Z件

### 違反詳細（優先度: 高）

#### 1. any型使用
- **ファイル**: `src/app/users/page.tsx:15`
- **ルール**: typescript_rules.mdc
- **現状**: `const data: any = ...`
- **修正案**: `const data: UserListReturnType = ...`

#### 2. prisma直叩き
- **ファイル**: `server/router/user.ts:42`
- **ルール**: 2_task_backend.mdc
- **現状**: `prisma.user.findMany()`
- **修正案**: `userRepository.findMany()`を使用

### 推奨アクション
1. typescript_rules.mdc違反を修正（any型3箇所）
2. 2_task_backend.mdc違反を修正（prisma直叩き2箇所）
3. checker実行（型チェック）
4. code-reviewer呼び出し（品質レビュー）
```

## 検証例

### 例1: フロントエンドコンポーネント

**対象ファイル**: `src/app/users/_components/UserList.tsx`

**検証内容**:
```typescript
'use client'

import { useState } from 'react'
import { clientApi } from '~/lib/trpc/client-api'

export function UserList() {
  const [isLoading, setIsLoading] = useState(false)  // ❌ 違反
  const { data: users } = clientApi.user.list.useQuery()  // ⚠️ isLoadingを使用していない

  return (
    <div>
      {users?.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
  )
}
```

**レポート**:
```markdown
## 仕様準拠検証レポート

### サマリー
- ✅ 準拠: 2件
- ⚠️ 警告: 0件
- ❌ 違反: 1件

### 違反詳細

#### 1. tRPCローディング状態未使用
- **ファイル**: `src/app/users/_components/UserList.tsx:6-7`
- **ルール**: trpc-loading-states.md, 2_task_frontend.mdc
- **現状**: useStateでisLoadingを管理
- **違反内容**: tRPCは独自のローディング状態を提供しているため、useStateでの管理は不要
- **修正案**:
```typescript
const { data: users, isLoading, isError } = clientApi.user.list.useQuery()

if (isLoading) return <div>Loading...</div>
if (isError) return <div>Error</div>
```

### 推奨アクション
1. useStateによるローディング管理を削除
2. tRPCのisLoading, isErrorを使用
```

### 例2: バックエンドRouter

**対象ファイル**: `server/router/user.ts`

**検証内容**:
```typescript
export const userRouter = router({
  delete: userProcedure  // ❌ 違反: adminProcedureを使用すべき
    .input(z.object({ id: z.string() }))  // ❌ 違反: schema/からimportすべき
    .mutation(async ({ input }) => {
      const user = await prisma.user.findUnique({  // ❌ 違反: prisma直叩き
        where: { id: input.id }
      })
      if (!user) {
        throw new Error('ユーザーが見つかりません')  // ❌ 違反: NotFoundErrorを使用すべき
      }
      return await prisma.user.delete({  // ❌ 違反: prisma直叩き
        where: { id: input.id }
      })
    })
})
```

**レポート**:
```markdown
## 仕様準拠検証レポート

### サマリー
- ✅ 準拠: 0件
- ⚠️ 警告: 0件
- ❌ 違反: 5件

### 違反詳細（優先度: 高）

#### 1. 不適切なprocedure使用
- **ファイル**: `server/router/user.ts:2`
- **ルール**: spec/auth.md
- **現状**: userProcedure
- **違反内容**: ユーザー削除は管理者専用機能のため、adminProcedureを使用すべき
- **修正案**: `adminProcedure`に変更

#### 2. schema未使用
- **ファイル**: `server/router/user.ts:3`
- **ルール**: 2_task_backend.mdc
- **現状**: `z.object({ id: z.string() })`を直接定義
- **修正案**: `schema/user.ts`でuserDeleteSchemaを定義し、importして使用

#### 3. prisma直叩き（2箇所）
- **ファイル**: `server/router/user.ts:5, 10`
- **ルール**: 2_task_backend.mdc
- **現状**: `prisma.user.findUnique()`, `prisma.user.delete()`
- **修正案**: `userRepository.findUnique()`, `userRepository.delete()`を使用

#### 4. 不適切なエラークラス
- **ファイル**: `server/router/user.ts:8`
- **ルール**: error-handling.md
- **現状**: `new Error('ユーザーが見つかりません')`
- **修正案**: `new NotFoundError('ユーザー')`を使用

### 修正後のコード

#### schema/user.ts
```typescript
import { z } from 'zod'

export const userDeleteSchema = z.object({
  id: z.string().uuid()
})
```

#### server/router/user.ts
```typescript
import { NotFoundError } from '~/server/lib/errors'
import { userDeleteSchema } from '~/schema/user'
import { userRepository } from '~/server/repository/user'

export const userRouter = router({
  delete: adminProcedure
    .input(userDeleteSchema)
    .mutation(async ({ input }) => {
      const user = await userRepository.findUnique(input.id)
      if (!user) {
        throw new NotFoundError('ユーザー')
      }
      return await userRepository.delete(input.id)
    })
})
```

### 推奨アクション
1. adminProcedureに変更
2. schema/user.tsを作成
3. userRepositoryを使用
4. NotFoundErrorを使用
5. checker実行（型チェック）
6. code-reviewer呼び出し（品質レビュー）
```

## チェック自動化例

### any型チェック
```bash
grep -n "any" src/app/users/page.tsx
```

### interface使用チェック
```bash
grep -n "interface " src/**/*.ts
```

### prisma直叩きチェック
```bash
grep -n "prisma\." server/router/*.ts
```

### Enum使用チェック
```bash
grep -n "enum " src/**/*.ts
```

## 注意事項

1. **全レイヤーを網羅的にチェック**
   - Frontend, Router, Repository, Schema, 共通

2. **優先度を明示**
   - 高: セキュリティ、型安全性、アーキテクチャ違反
   - 中: コーディング規約違反
   - 低: スタイルの不統一

3. **修正案を具体的に提示**
   - 現状のコードと修正後のコードを比較
   - 参照すべきドキュメントを明示

4. **既存スキルとの連携**
   - 仕様準拠チェック後は、checkerで型チェック
   - 最終的にcode-reviewerでコード品質レビュー

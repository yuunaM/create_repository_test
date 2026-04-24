---
name: pen-implement-design
description: Pencil MCP (.pen) デザインファイルからフロントエンドを実装します。「.penからフロントエンドを実装したい」「デザインファイルからコードを生成したい」「design.penを実装したい」といったデザイン→コード変換に最適です。
---

# Pencil デザイン → フロントエンド実装スキル

Pencil MCP (.pen) デザインファイルを読み取り、Next.js + Mantine UIのフロントエンドコードに変換するスキルです。

## いつ使用するか

- 「.penからフロントエンドを実装したい」
- 「デザインファイルからコードを生成したい」
- 「design.penを実装したい」
- 「Pencilデザインの通りに実装して」
- 「.penファイルからページを作りたい」

## 前提条件

- Pencil MCP サーバーが接続済みであること
- `.pen` ファイルが存在すること（デフォルト: `design.pen`）
- API（tRPC Router / Repository）が実装済み、または同時に開発すること

## 事前読み込みファイル

実行前に以下を確認してください：
- `docs/requirement/overview.md`: プロジェクト概要
- `docs/requirement/features.md`: 機能仕様
- `docs/requirement/screens.md`: 画面仕様
- `prisma/schema.prisma`: DBスキーマ
- `server/router/index.ts`: APIルーター一覧
- `src/app/` のディレクトリ構造（既存ページ把握）
- `src/components/` 共通コンポーネント
- `.claude/rules/frontend-implementation.md`: フロントエンド実装ルール
- `.claude/rules/3-react.md`: React のルール
- `.claude/rules/4-nextjs.md`: Next.js のルール

## 実行ステップ

### 0. モード選択

ユーザーに実行モードを確認：
1. **全画面実装モード**: .penファイル内の全画面をフロントエンドに実装
2. **指定画面実装モード**: 指定した画面のみ実装
3. **差分実装モード**: 既存コードと.penデザインの差分を検出し、デザインに合わせて修正
4. **レビューモード**: 既存実装が.penデザインに忠実か検証し、差分レポートを作成

### Step 1: デザインファイルの読み取り

#### 1-1. Pencil MCP でファイルを開く

```
get_editor_state()  → エディタの状態を確認
open_document("design.pen")  → .penファイルを開く（パスはユーザー指定または design.pen）
```

#### 1-2. 全体構造の把握

```
batch_get(patterns=["Screen/*"])  → 全画面ノードを取得
batch_get(patterns=["Component/*"])  → 全コンポーネントノードを取得
get_variables()  → デザイン変数（カラー、スペーシング等）を取得
```

#### 1-3. デザイン概要の整理

取得した情報から以下を整理：
- **画面一覧**: Screen名 → 対応するページパス
- **共通コンポーネント**: Component名 → 対応するMantineコンポーネント
- **デザイントークン**: カラー、フォント、スペーシング → Mantineテーマ変数

### Step 2: デザイン分析（画面ごと）

各画面について以下の情報を取得・分析する：

#### 2-1. 画面のスクリーンショット取得
```
get_screenshot(nodeId)  → 画面全体のビジュアルを確認
```

#### 2-2. レイアウト構造の取得
```
batch_get(nodeIds=["画面のnodeId"])  → ノードツリーの詳細を取得
snapshot_layout()  → 計算済みレイアウト（座標・サイズ）を取得
```

#### 2-3. デザインからの情報抽出

各画面ノードから以下を読み取る：

| デザイン要素 | 抽出情報 | 対応するMantine |
|------------|---------|----------------|
| フレーム（縦並び） | direction, gap, padding | `<Stack gap="md">` / `<Flex direction="column">` |
| フレーム（横並び） | direction, gap, alignment | `<Group gap="md">` / `<Flex>` |
| グリッド | columns, gap | `<SimpleGrid cols={N}>` |
| テキスト | fontSize, fontWeight, color | `<Title>` / `<Text>` |
| ボタン | variant, size, color | `<Button variant="..." size="...">` |
| 入力フィールド | placeholder, label | `<TextInput>` / `<Textarea>` |
| カード | shadow, padding, radius | `<Card shadow="sm" padding="lg">` |
| テーブル | columns, rows | `<Table>` |
| アイコン | name/type | `@tabler/icons-react` |
| 画像 | src, dimensions | `<Image>` / `next/image` |
| バッジ | color, variant | `<Badge>` |
| ナビゲーション | items, active | `<NavLink>` / `<Tabs>` |

### Step 3: 実装計画の作成

デザイン分析結果をもとに、以下を計画：

#### 3-1. 画面→ページのマッピング

```markdown
| .pen画面名 | ページパス | page.tsx | コンポーネント |
|-----------|----------|---------|-------------|
| Screen/Home | /src/app/(home) | page.tsx | HeroSection.tsx, FeatureList.tsx |
| Screen/Login | /src/app/signin | page.tsx | SignInForm.tsx |
| Screen/Posts | /src/app/posts | page.tsx | PostList.tsx, PostCard.tsx |
| Screen/PostDetail | /src/app/posts/[id] | page.tsx | PostDetail.tsx |
```

#### 3-2. 共通コンポーネントの特定

デザインに繰り返し登場するパターンを `src/components/` に抽出：
- ヘッダー / フッター
- カードレイアウト
- 空状態表示
- etc.

#### 3-3. テーマ変数のマッピング

.penの変数 → Mantineテーマ:
```typescript
// src/app/theme.ts への反映
// --primary → theme.primaryColor
// --bg-page → theme.colors.xxx
// --text-primary → theme.other.textPrimary
```

#### 3-4. ユーザーに計画を提示して承認を得る

### Step 4: 実装（サブエージェント委譲）

**重要: 実装はサブエージェント（implementer）に委譲する**

#### 4-1. テーマ・共通コンポーネントの実装（先行）

```
subagent_type: "implementer"
prompt: "デザイン分析結果に基づき、以下を実装:
- テーマ変数の更新（src/app/theme.ts）
- 共通コンポーネント（src/components/）
[デザイン分析結果を添付]"
```

#### 4-2. 各ページの実装

画面ごとにimplementerに委譲。独立した画面は並列実行可能。

```
subagent_type: "implementer"
prompt: "[画面名]ページの実装。
デザイン仕様:
- レイアウト: [batch_getで取得したノード構造]
- スクリーンショット: [get_screenshotで確認済み]
- カラー/スペーシング: [デザイン変数]

実装先: src/app/[path]/
API: clientApi.[domain].[method].useQuery()

デザインへの忠実性を最優先にすること。"
```

**実装時の依存関係:**
```
テーマ・共通コンポーネント → 各ページ（並列可能）
```

#### 4-3. 各ページの実装ルール

**page.tsx（サーバーコンポーネント）:**
```tsx
import { Flex, Title } from '@mantine/core'
import { XxxList } from './XxxList'

export default async function XxxPage() {
  return (
    <Flex direction="column" p="2rem" gap="1rem">
      <Title order={1}>ページタイトル</Title>
      <XxxList />
    </Flex>
  )
}
```

**コンポーネント（クライアントコンポーネント）:**
```tsx
'use client'

import { clientApi } from '~/lib/trpc/client-api'
// Mantine UI コンポーネントを使用
// デザインのレイアウト・色・間隔をMantineのpropsで忠実に再現
```

### Step 5: デザイン照合

#### 5-1. 開発サーバー起動

```bash
bun dev
```

#### 5-2. スクリーンショット比較

Chrome DevTools MCP を使用して実画面とデザインを比較：

```
# 実画面のスクリーンショット
chrome-devtools: navigate_page → take_screenshot

# デザインのスクリーンショット
pencil: get_screenshot(nodeId)
```

#### 5-3. 差分の修正

差分を特定し、implementerに修正を委譲：
- レイアウトのズレ（padding, gap, 配置）
- カラーの不一致
- フォントサイズ・ウェイトの差異
- コンポーネントの見た目の違い

### Step 6: 品質チェック

#### 6-1. checker サブエージェント

```
subagent_type: "checker"
prompt: "品質チェックを実行"
```

- `bun run typecheck` で型チェック
- `bun run lint:check` でリントチェック

#### 6-2. code-reviewer サブエージェント（推奨）

```
subagent_type: "code-reviewer"
prompt: "コードレビューを実行。デザインファイルからの実装のため、以下も確認:
- Mantineコンポーネントの適切な使用
- レスポンシブデザイン
- アクセシビリティ"
```

### Step 7: 完了報告

以下を報告：
- 実装した画面一覧
- デザインとの差分（解消済み/残課題）
- 型チェック・リント結果
- 残課題・提案

## デザイン→コード変換リファレンス

### レイアウト変換

| .penノード特性 | Mantineコンポーネント |
|--------------|---------------------|
| 縦並び（direction: column） | `<Stack>` or `<Flex direction="column">` |
| 横並び（direction: row） | `<Group>` or `<Flex>` |
| グリッド配置 | `<SimpleGrid cols={N}>` |
| 中央寄せ | `<Center>` or `<Flex justify="center" align="center">` |
| コンテナ幅制限 | `<Container size="lg">` |
| セクション間隔 | `<Space h="xl">` or `gap` prop |

### テキスト変換

| .penテキスト特性 | Mantineコンポーネント |
|----------------|---------------------|
| fontSize: 32+, bold | `<Title order={1}>` |
| fontSize: 24-28, bold | `<Title order={2}>` |
| fontSize: 20-22, bold | `<Title order={3}>` |
| fontSize: 16, normal | `<Text>` |
| fontSize: 14, dimmed | `<Text size="sm" c="dimmed">` |
| fontSize: 12, gray | `<Text size="xs" c="gray">` |

### コンポーネント変換

| .penコンポーネント | Mantineコンポーネント | 備考 |
|------------------|---------------------|------|
| Button/Primary | `<Button>` | variant="filled" |
| Button/Outline | `<Button variant="outline">` | |
| Button/Light | `<Button variant="light">` | |
| TextInput | `<TextInput>` | label, placeholder |
| Textarea | `<Textarea>` | label, placeholder |
| Select | `<Select>` | data prop |
| Card | `<Card shadow="sm" padding="lg">` | |
| Table | `<Table>` | striped, highlightOnHover |
| Avatar | `<Avatar>` | size, src |
| Badge | `<Badge>` | color, variant |
| Tabs | `<Tabs>` | value, onChange |
| Modal | `<Modal>` | opened, onClose |
| Drawer | `<Drawer>` | opened, onClose |
| Accordion | `<Accordion>` | |
| Pagination | `<Pagination>` | total, value |

### スペーシング変換

| .pen値 (px) | Mantine spacing |
|------------|-----------------|
| 4 | `4` or `"xs"` (4) |
| 8 | `8` or `"xs"` |
| 12 | `"sm"` |
| 16 | `"md"` |
| 24 | `"lg"` |
| 32 | `"xl"` |
| 48 | `48` |
| 64 | `64` |

### カラー変換

| .pen変数 | Mantine |
|---------|---------|
| `--primary` / 青系 | `theme.primaryColor` / `color="blue"` |
| `--red` / 赤系 | `color="red"` |
| `--green` / 緑系 | `color="green"` |
| `--gray-text` | `c="dimmed"` |
| `--gray-border` | `bd="1px solid var(--mantine-color-gray-3)"` |
| `--bg-page` | `bg="var(--mantine-color-body)"` |

## モード別の詳細手順

### モード3: 差分実装モード

1. `.pen`ファイルと既存コードの両方を読み取る
2. 画面ごとにスクリーンショット比較（Chrome DevTools MCP）
3. 差分を一覧化（レイアウト、色、テキスト、コンポーネント）
4. 差分の修正をimplementerに委譲

### モード4: レビューモード

1. `.pen`ファイルの全画面をスクリーンショット
2. 開発サーバーの実画面をスクリーンショット
3. 画面ごとに比較レポートを作成:
   - 一致度スコア（A/B/C/D）
   - 差分箇所リスト
   - 修正優先度

```markdown
# デザイン忠実度レポート

| 画面 | 一致度 | 差分 | 優先度 |
|------|-------|------|--------|
| Home | A (90%+) | フッターの余白 | 低 |
| Login | B (80%+) | ボタン色が異なる | 中 |
| Posts | C (70%+) | カードレイアウトが不一致 | 高 |
```

## 注意事項

- `.pen` ファイルは暗号化されているため、Read/Grep ツールでは読めない。必ず Pencil MCP ツールを使用
- `batch_get` は patterns と nodeIds の2つの検索方法がある。画面名が分かっている場合は patterns を使用
- デザインへの忠実性を最優先とするが、Mantineの制約で完全一致が難しい場合はユーザーに報告
- レスポンシブデザインが.penに含まれる場合（Mobile版画面）、Mantineのブレークポイントを活用
- 画像はデザインのプレースホルダーを使用。本番画像はユーザーに確認
- any型禁止、interface/enum禁止（プロジェクトルール厳守）
- 実装はimplementerサブエージェントに委譲し、完了後にcheckerで品質チェック

## 実装チェックリスト

- [ ] .penファイルの全画面を`batch_get`で読み取り済み
- [ ] 各画面の`get_screenshot`でビジュアル確認済み
- [ ] デザイン変数（`get_variables`）をMantineテーマに反映
- [ ] page.txはサーバーコンポーネント
- [ ] コンポーネントはページ直下に配置（アッパーキャメルケース）
- [ ] `'use client'` をクライアントコンポーネントに記述
- [ ] tRPCのローディング状態を使用（useStateでの管理なし）
- [ ] エラーハンドリングを実装
- [ ] any型を使用していない
- [ ] レスポンシブデザインをMantineで実装
- [ ] デザインとの照合スクリーンショットで確認
- [ ] `bun run typecheck` エラーなし
- [ ] `bun run lint:check` エラーなし

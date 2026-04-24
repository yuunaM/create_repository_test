---
name: reverse-design
description: コードベースのUIを分析し、Pencil MCP (.pen) ファイルにリバースデザインを作成します。「リバースデザインしたい」「コードからデザインを起こしたい」「.penファイルにデザインを生成したい」といったリバースデザインに最適です。
---

# リバースデザインスキル

コードベースの既存UIを分析し、Pencil MCP (./design.pen) ファイルにデザインを逆生成するスキルです。

デザインファイルは./design.penに保存します。すでにある場合には追記していきます。

## いつ使用するか

- 「リバースデザインしたい」
- 「コードからデザインを起こしたい」
- 「.penファイルにデザインを作成したい」
- 「既存画面のデザインファイルを作りたい」
- 「画面の状態を網羅するようにしたい」

## 事前読み込みファイル

実行前に以下を確認してください：
- `src/app/` のディレクトリ構造（全ページ把握）
- `src/components/` 共通コンポーネント
- `docs/requirement/screens.md` 画面仕様
- `docs/requirement/features.md` 機能仕様
- テーマ設定（Mantine: `src/const/theme.ts`）

## 前提条件

- Pencil MCP サーバーが接続済みであること
- Chrome DevTools MCP サーバーが接続済みであること（スクショ比較時）
- 開発サーバーが起動可能であること（スクショ比較時）

## 実行ステップ

### 0. モード選択

ユーザーに実行モードを確認：
1. **フルリバースデザイン**: コードベース全体をデザインファイルに変換（全状態含む）
2. **差分更新**: 既存.penファイルと実画面を比較・修正
3. **モバイル追加**: 既存デスクトップデザインにモバイル版を追加
4. **状態バリエーション追加**: 既存画面に不足している状態バリエーションを追加

### 0.1 状態カバレッジの確認

ユーザーに各画面で網羅する状態の範囲を確認：
- **全状態**: 該当する全状態バリエーションを作成（推奨）
- **主要状態のみ**: デフォルト + 空データ + ローディングの3状態
- **デフォルトのみ**: 正常表示（データあり）のみ

---

## 画面状態の定義と分類

### 状態タイプ一覧

各画面は以下の状態タイプを持ちうる。コードを分析して該当する状態を特定する。

| 状態タイプ | 説明 | 検出パターン（コード） | デザイン表現 |
|-----------|------|---------------------|-------------|
| **Default** | データあり正常表示 | - | メインのデザイン |
| **Loading** | データ取得中 | `isLoading`, `isFetching`, `<Loader>`, `<LoadingOverlay>` | Loader/Skeleton表示 |
| **Empty** | データ0件 | `data.length === 0`, `<IconFileOff>` | Empty Stateイラスト+メッセージ |
| **Error** | エラー発生 | `error`, `notifications.show({color:'red'})` | エラーメッセージ/トースト |
| **Submitting** | フォーム送信中 | `isSubmitting`, `loading={true}` | ボタンloading状態 |
| **ValidationError** | バリデーションエラー | `errors.field?.message` | フィールド下のエラーテキスト |
| **Success** | 操作成功 | `notifications.show({color:'green/blue'})` | 成功トースト/メッセージ |
| **Modal/Dialog** | モーダル表示 | `<Modal opened={...}>` | オーバーレイ+モーダル |
| **AuthSwitch** | 認証状態による分岐 | `isAuthenticated`, `isLoggedIn` | 認証済/未認証の2バリエーション |
| **Responsive** | レスポンシブ分岐 | `isMobile`, `useMediaQuery` | テーブル↔カード切替 |
| **DevOnly** | 開発環境限定 | `!isProd`, `process.env.NODE_ENV` | テストアカウントボタン等 |

### 画面タイプ別の必須状態

#### 一覧画面（Feed、Posts、Admin各一覧）
- **必須**: Default, Loading, Empty, Empty(検索結果なし)
- **該当時**: Modal(詳細/編集), Responsive(PC/モバイル), AuthSwitch

#### フォーム画面（SignIn、SignUp、各変更フォーム）
- **必須**: Default, Submitting, ValidationError
- **該当時**: Success, Error, DevOnly(テストアカウント)

#### 詳細画面（Feed/[id]、MyPage）
- **必須**: Default
- **該当時**: 404(NotFound), AuthSwitch(公開/下書き表示分岐)

#### 管理画面（AdminDashboard、AdminPosts等）
- **必須**: Default, Loading, Empty
- **該当時**: Modal(編集/削除確認), Responsive

#### 静的画面（メンテナンス）
- **必須**: Default のみ

---

## 画面ごとの状態マトリクス

コードベース分析後、以下の形式で各画面の状態を整理してからデザイン作成に入る。

### テンプレート

```
### [画面名] (パス)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/[画面名] | データあり正常表示 |
| Loading | Screen/[画面名]/Loading | ローディング中 |
| Empty | Screen/[画面名]/Empty | データなし |
| ... | ... | ... |
```

### 本プロジェクトの画面状態マトリクス

#### トップページ (/)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default (未認証) | Screen/Homepage | 「今すぐ始める」「ログイン」ボタン |
| AuthSwitch (認証済) | Screen/Homepage/Authenticated | 「記事を見る」「記事管理」ボタン |

#### サインイン (/signin)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/SignIn | 初期状態 |
| Submitting | Screen/SignIn/Submitting | ボタンloading |
| ValidationError | Screen/SignIn/ValidationError | フィールドエラー表示 |
| Error | Screen/SignIn/Error | 認証失敗トースト |
| DevOnly | Screen/SignIn/Dev | テストアカウントボタン表示 |

#### サインアップ (/signup)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/SignUp | 初期状態 |
| Submitting | Screen/SignUp/Submitting | ボタンloading |
| ValidationError | Screen/SignUp/ValidationError | フィールドエラー表示 |
| Error | Screen/SignUp/Error | 重複エラートースト |
| DevOnly | Screen/SignUp/Dev | テストデータ自動入力ボタン |

#### パスワードリセット (/reset-password)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/PasswordReset | 初期状態 |
| Submitting | Screen/PasswordReset/Submitting | ボタンloading |
| Success | Screen/PasswordReset/Success | 成功トースト |
| Error | Screen/PasswordReset/Error | エラートースト |

#### フィード一覧 (/feed)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/Feed | データあり (2カラムグリッド) |
| Loading | Screen/Feed/Loading | Loader + 「読み込み中...」 |
| Empty | Screen/Feed/Empty | IconFileOff + 「記事がありません」 |
| EmptySearch | Screen/Feed/EmptySearch | 「検索結果が見つかりませんでした」 |
| AuthSwitch | Screen/Feed/LoggedIn | 「自分の記事一覧」ボタン表示 |

#### 記事詳細 (/feed/[id])
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default (公開) | Screen/FeedDetail | 公開記事表示 (Badge "公開中") |
| Draft | Screen/FeedDetail/Draft | 下書き表示 (Badge "下書き") |

#### マイページ (/my-page)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/MyPage | プロフィール + 投稿 + 設定 |

#### メールアドレス変更 (/my-page/email)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/EmailChange | 初期状態 |
| Submitting | Screen/EmailChange/Submitting | ボタンloading |
| Success | Screen/EmailChange/Success | 成功メッセージ |

#### パスワード変更 (/my-page/password)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/PasswordChange | 初期状態 |
| Submitting | Screen/PasswordChange/Submitting | ボタンloading |
| Success | Screen/PasswordChange/Success | 成功メッセージ |

#### アカウント削除 (/my-page/delete-account)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/DeleteAccount | 初期状態 (ボタン無効) |
| Enabled | Screen/DeleteAccount/Enabled | 確認テキスト+チェック完了 (ボタン有効) |
| Submitting | Screen/DeleteAccount/Submitting | ボタンloading |

#### 自分の投稿一覧 (/posts)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default (PC) | Screen/PostManagement | テーブル表示 |
| Default (モバイル) | Screen/PostManagement/Mobile | カード表示 |
| Empty | Screen/PostManagement/Empty | 「記事がありません」 |
| EditModal | Screen/PostManagement/EditModal | 編集モーダル表示 |
| DeleteConfirm | Screen/PostManagement/DeleteConfirm | 削除確認ダイアログ |

#### 著者ランキング (/authors/ranking)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/AuthorRanking | ランキングカード一覧 |
| Loading | Screen/AuthorRanking/Loading | Loader + 「ランキングを読み込み中...」 |

#### 位置情報 (/location)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/Location | 地図 + 履歴表示 |
| Loading | Screen/Location/Loading | 「読み込み中...」 |
| Empty | Screen/Location/Empty | 「位置データがあるユーザーがいません」 |

#### 管理者ダッシュボード (/admin)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/AdminDashboard | 3つの管理カード |

#### 記事管理 (/admin/posts)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default (PC) | Screen/AdminPosts | テーブル表示 |
| Default (モバイル) | Screen/AdminPosts/Mobile | カード表示 |
| Empty | Screen/AdminPosts/Empty | 「記事が見つかりません」 |
| DetailModal | Screen/AdminPosts/DetailModal | 記事詳細モーダル |

#### ユーザー管理 (/admin/users)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default (PC) | Screen/AdminUsers | テーブル表示 |
| Default (モバイル) | Screen/AdminUsers/Mobile | カード表示 |
| Empty | Screen/AdminUsers/Empty | 「ユーザーが見つかりません」 |
| EditModal | Screen/AdminUsers/EditModal | ユーザー編集モーダル |
| DeleteConfirm | Screen/AdminUsers/DeleteConfirm | 削除確認ダイアログ |

#### タグ管理 (/admin/tags)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/AdminTags | テーブル表示 |
| Loading | Screen/AdminTags/Loading | Loader |
| Empty | Screen/AdminTags/Empty | 「タグがありません」 |
| CreateModal | Screen/AdminTags/CreateModal | タグ作成モーダル |
| EditModal | Screen/AdminTags/EditModal | タグ編集モーダル |

#### メンテナンス (/maintenance)
| 状態 | デザイン名 | 説明 |
|------|-----------|------|
| Default | Screen/Maintenance | メンテナンス中メッセージ |

---

## モード1: フルリバースデザイン

### Step 1: コードベース分析（状態の特定）

Explore エージェントで以下を**並列**調査：
- **フロントエンド構造**: ページ一覧、コンポーネント構造
- **画面状態の特定**: 各ページの条件分岐を分析し、状態マトリクスを作成
  - `if/else`, 三項演算子, `&&` 演算子による表示切替
  - `isLoading`, `isSubmitting` 等のローディング状態
  - `error`, `errors` によるエラー状態
  - `data.length === 0` による空データ状態
  - `<Modal opened={...}>` によるモーダル表示
  - `isMobile`, `useMediaQuery` によるレスポンシブ分岐
  - `isAuthenticated`, `isLoggedIn` による認証状態分岐
  - `!isProd` による開発環境限定表示
- **テーマ・スタイル設定**: カラー、フォント、間隔

### Step 2: Pencil MCP セットアップ

1. `get_editor_state()` でエディタ状態を確認
2. `open_document("new")` で新規.penファイルを作成（または既存を開く）
3. `get_guidelines("design-system")` でデザインシステムガイドラインを取得
4. `get_style_guide_tags` → `get_style_guide(tags)` でスタイルガイドを取得

### Step 3: デザイン変数の設定

`set_variables` でプロジェクトのテーマカラーを変数として登録：
- Mantine UI の場合: primary, gray, text, background, border 系の色
- 変数名は `--` プレフィックス（例: `--blue-primary`, `--bg-page`）

### Step 4: 再利用コンポーネントの作成

コードベースの共通UIパターンを `reusable: true` なコンポーネントとして作成。

**基本コンポーネント**:
- Button（Primary, Outline, Light, Large）
- TextInput / TextInput with Error（エラー状態付き）
- Card
- Header（認証済み/未認証）
- Sidebar（管理画面用）
- PostCard / ListItem

**状態表現用コンポーネント**:
- Component/State/Loader（ローディングスピナー）
- Component/State/EmptyState（空データ表示: アイコン + メッセージ）
- Component/State/ErrorToast（エラートースト通知）
- Component/State/SuccessToast（成功トースト通知）
- Component/State/ModalOverlay（モーダルオーバーレイ背景）
- Component/State/ButtonLoading（ローディング中ボタン）
- Component/State/ValidationError（フィールドエラーテキスト）

**作成ルール**:
- `batch_design` は1回25操作まで
- 各コンポーネントは `name: "Component/[カテゴリ]/[名前]"` で命名
- `placeholder: true` を作業中フレームに設定、完了後に解除

### Step 5: 画面デザインの作成（状態バリエーション含む）

各ページを `name: "Screen/[画面名]"` で作成し、状態バリエーションは `"Screen/[画面名]/[状態名]"` で作成する。

**サイズ**:
- デスクトップ: width: 1280, height: 900（16:10 ブラウザビューポート比率）
- モバイル: width: 390, height: 844（iPhone 14）

**重要**: デスクトップ画面には必ず `height: 900` を設定すること。未設定だとコンテンツに合わせて高さが自動縮小され、横長に見える。

**状態バリエーションの作成方法**:

1. **まず Default 状態を作成する**
2. **Default をコピー (`C()`) して状態バリエーションを生成する**
3. コピー後に `descendants` プロパティで差分のみ変更する

```
// 例: Feed画面のDefault → Loading状態を作成
feedLoading=C("CI1MY", document, {
  name: "Screen/Feed/Loading",
  positionDirection: "right",
  positionPadding: 100
})
```

**画面ごとの作成手順**:
1. 画面フレーム作成（Default状態）
2. ヘッダーコンポーネント配置
3. メインコンテンツ構成
4. 子要素を順次追加
5. **Default完成後、状態マトリクスに従いバリエーションをコピー作成**
6. 各バリエーションの差分部分を更新

**作成順序**（依存関係の少ない順）:
1. ホームページ（未認証 / 認証済み）
2. 認証画面（Default / Submitting / ValidationError / Error）
3. 一覧画面（Default / Loading / Empty / EmptySearch / Modal）
4. 詳細画面（公開 / 下書き）
5. ユーザー設定画面（Default / Submitting / Success）
6. 管理画面（Default / Loading / Empty / Modal）
7. 静的画面（メンテナンス）

### Step 6: 状態バリエーションの具体的な表現方法

#### Loading状態
- メインコンテンツ部分をLoaderコンポーネントに置換
- テキスト「読み込み中...」を中央配置
- 他のUI要素（ヘッダー、検索バー等）はそのまま維持

```
// コンテンツ部分を置換
loader=R(feedLoading+"/contentGrid", {
  type: "frame", layout: "vertical", alignItems: "center",
  justifyContent: "center", height: "fill_container"
})
I(loader, {type: "ref", ref: "[LoaderComponentId]"})
I(loader, {type: "text", content: "読み込み中...", fill: "$--text-secondary"})
```

#### Empty状態
- コンテンツ部分をEmptyStateコンポーネントに置換
- アイコン + メッセージ + （任意でCTAボタン）

#### Error状態（トースト）
- Default画面の右上にエラートーストを重ねる
- エラートーストコンポーネントを絶対配置

#### Submitting状態（フォーム）
- 送信ボタンをButtonLoading状態に変更
- LoadingOverlayを追加（半透明オーバーレイ）

#### ValidationError状態（フォーム）
- 各入力フィールドの下にエラーメッセージを追加
- フィールドのborder色をエラーカラーに変更

#### Modal/Dialog状態
- Default画面の上にModalOverlayを重ねる
- モーダルコンテンツを中央配置

#### AuthSwitch状態
- Defaultをコピーし、認証状態によるUI差分を適用
- ボタンテキスト/リンクの変更

#### Responsive状態
- テーブル→カード表示への切替
- 既にモバイル版がある場合はそちらで対応

### Step 7: キャンバス配置ルール

状態バリエーションの配置：
```
[Default]  →  [Loading]  →  [Empty]  →  [Error]  →  [Modal]
(右方向に100px間隔で配置)
```

モバイル版は対応するデスクトップ版の下に配置：
```
[Desktop Default]  [Desktop Loading]  [Desktop Empty]
       ↓                  ↓                 ↓
[Mobile Default]   [Mobile Loading]   [Mobile Empty]
(下方向に100px間隔)
```

### Step 8: スクリーンショット比較（推奨）

1. `bun dev` で開発サーバー起動
2. Chrome DevTools MCP でページにアクセス
3. `take_screenshot` で実画面を撮影
4. `get_screenshot` で.penデザインを撮影
5. 差分を特定し、`batch_design` で修正

---

## モード2: 差分更新

#### Step 1: 既存.penファイルを開く
`open_document(filePath)` で既存ファイルを開く

#### Step 2: 開発サーバー起動
`bun dev` でアプリを起動

#### Step 3: 画面ごとに比較・修正
1. Chrome DevTools で実画面スクリーンショット取得
2. Pencil でデザインスクリーンショット取得
3. 差分をリスト化
4. `batch_design` で修正

---

## モード3: モバイル追加

#### Step 1: 既存デスクトップデザインを確認
`batch_get` で全画面の構造を把握

#### Step 2: モバイル版画面を作成
各デスクトップ画面ごとに:
1. `find_empty_space_on_canvas` でデスクトップ画面の下にスペースを確保
2. モバイルフレーム作成（width: 390, height: 844 = iPhone 14）
3. ヘッダーをハンバーガーメニュー化
4. グリッドを1カラムに変更
5. フォントサイズ・パディングを調整
6. テーブルをカード形式に変更

**モバイル変換ルール**:
- 2カラム以上のグリッド → 1カラムスタック
- サイドバー → ドロワーメニュー（非表示）
- テーブル → カードリスト
- padding: 32 → padding: 16
- fontSize: 28+ → fontSize: 22-24
- Button幅 → fill_container

---

## モード4: 状態バリエーション追加

既存のDefault画面がある場合に、不足している状態バリエーションを追加するモード。

#### Step 1: 既存画面の棚卸し
`batch_get` で全画面を取得し、既存の状態をリスト化。

#### Step 2: コードベースから状態を抽出
Exploreエージェントで各ページの条件分岐を分析し、不足状態を特定。

#### Step 3: 不足状態の作成
各画面について：
1. 既存Default画面を `C()` でコピー
2. 状態名に変更（`name: "Screen/[画面名]/[状態名]"`）
3. 差分部分のみ `R()` / `U()` で更新
4. コピー元の右隣に配置（`positionDirection: "right", positionPadding: 100`）

---

## 命名規則

| 要素 | 命名パターン | 例 |
|------|------------|-----|
| コンポーネント | `Component/[カテゴリ]/[名前]` | `Component/Button/Primary` |
| 状態表現コンポーネント | `Component/State/[名前]` | `Component/State/Loader` |
| デスクトップ画面（Default） | `Screen/[画面名]` | `Screen/Homepage` |
| デスクトップ画面（状態） | `Screen/[画面名]/[状態名]` | `Screen/Feed/Loading` |
| モバイル画面（Default） | `Screen/[画面名]/Mobile` | `Screen/Homepage/Mobile` |
| モバイル画面（状態） | `Screen/[画面名]/Mobile/[状態名]` | `Screen/Feed/Mobile/Loading` |

### 状態名の一覧

| 状態名 | 用途 |
|--------|------|
| `Loading` | ローディング中 |
| `Empty` | データなし |
| `EmptySearch` | 検索結果なし |
| `Error` | エラー発生 |
| `Submitting` | フォーム送信中 |
| `ValidationError` | バリデーションエラー |
| `Success` | 操作成功 |
| `EditModal` | 編集モーダル表示 |
| `CreateModal` | 作成モーダル表示 |
| `DetailModal` | 詳細モーダル表示 |
| `DeleteConfirm` | 削除確認ダイアログ |
| `Authenticated` | 認証済み表示 |
| `LoggedIn` | ログイン済み表示 |
| `Dev` | 開発環境限定表示 |
| `Draft` | 下書き状態 |
| `Enabled` | ボタン有効化状態 |

---

## 注意事項

- `.pen` ファイルは暗号化されているため、Read/Grep ツールでは読めない。必ず Pencil MCP ツールを使用
- `batch_design` は1回25操作まで。大きい画面は複数回に分割
- コンポーネントインスタンスの子ノードを変更する場合は `R()` を使用
- `C()` でコピーした子ノードには新IDが振られるため `U()` で直接更新不可 → `descendants` プロパティで対応
- `M()` のnodeIdは実際のノードIDを使用（バインディング名は不可）
- 画像は `G()` 操作で生成。URLを直接指定しない
- テーマカラーは変数参照（`$--blue-primary` 形式）を使用
- 状態バリエーションは必ずDefaultをコピーして作成し、差分のみ変更する（一から作り直さない）
- 1つの画面のDefaultと全状態バリエーションは横方向に並べて配置する

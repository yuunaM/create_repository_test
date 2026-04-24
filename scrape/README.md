# Google Search Scraper

Railway上でPlaywrightを使ってGoogle検索結果をスクレイピングするBunプロジェクトです。

## 機能

- 毎日0時（JST）に自動実行
- Google検索結果のタイトル10件を取得
- コンソールにログ出力

## ローカル開発

### セットアップ

```bash
cd scrape
bun install
bun run install:playwright
```

### 実行方法

```bash
# 開発モード（即座に実行）
bun run dev
# スクレイピング単発実行
bun run scrape
# 本番モード（cronスケジュール起動）
bun start
```

### Dockerで実行

本番環境と同じDocker環境でローカル実行することもできます：

```bash
# ビルド
cd scrape
docker build -t scraper .
# 実行
# 開発モード（即座に実行して終了）
docker run --rm -e NODE_ENV=development scraper
# 本番モード（cronスケジューラー起動）
docker run --rm scraper
# ログ確認
docker logs -f scraper
# 停止
docker stop scraper
docker rm scraper
```

## Railwayへのデプロイ

### 自動デプロイ（推奨）
以下の手順だけでデプロイできます：

1. [Railway](https://railway.app/)にログイン
2. **New Project** > **Deploy from GitHub repo** > このリポジトリを選択
3. **Settings** で BuilderをDockerfileに設定
4. **Dockerfile Path** を `/scrape/Dockerfile` に設定して手動デプロイ
5. **Environment Variables** 設定
6. NetworkでDomain生成

### 環境変数（オプション）

**Variables** タブで設定:

- `NODE_ENV`: `production`（デフォルト）
- `TZ`: `Asia/Tokyo`（タイムゾーン）

## ファイル構成

```
scrape/
├── src/
│   ├── index.ts       # メインエントリーポイント（cronスケジューラー）
│   └── scraper.ts     # スクレイピングロジック
├── Dockerfile         # コンテナ設定
├── railway.toml       # Railway設定
├── package.json       # パッケージ管理
├── tsconfig.json      # TypeScript設定
└── .gitignore         # Git除外設定
```

## スケジュール設定

`src/index.ts`のcron設定を変更することで実行スケジュールを調整できます：

```typescript
// 毎日0時に実行
cron.schedule('0 0 0 * * *', async () => {
  await runScraping()
}, {
  timezone: 'Asia/Tokyo'
})
```

### cron形式

```
* * * * * *
| | | | | |
| | | | | └─ 曜日 (0-7: 日曜日=0または7)
| | | | └─── 月 (1-12)
| | | └───── 日 (1-31)
| | └─────── 時 (0-23)
| └───────── 分 (0-59)
└─────────── 秒 (0-59)
```

例：
- `0 0 0 * * *` - 毎日0時
- `0 0 */6 * * *` - 6時間ごと
- `0 30 9 * * 1-5` - 平日9時30分

## トラブルシューティング

### Playwrightが動作しない
Dockerfileで必要な依存関係がインストールされていることを確認してください。

### タイムゾーンが正しくない
Railway の環境変数で `TZ=Asia/Tokyo` を設定してください。

### ログを確認したい
Railwayのダッシュボードから "View Logs" でコンソール出力を確認できます。


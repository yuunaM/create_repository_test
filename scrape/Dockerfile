FROM oven/bun:1

WORKDIR /app

# Playwrightの依存関係をインストール
RUN apt-get update && apt-get install -y \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libdbus-1-3 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libpango-1.0-0 \
    libcairo2 \
    libasound2 \
    libatspi2.0-0 \
    fonts-noto-cjk \
    fonts-noto-color-emoji \
    && rm -rf /var/lib/apt/lists/*

# パッケージファイルをコピー
COPY scrape/package.json scrape/tsconfig.json ./

# 依存関係をインストール
RUN bun install

# Playwrightのブラウザをインストール
RUN bunx playwright install chromium

# ソースコードをコピー
COPY scrape/src ./src

# デバッグ: ファイル確認
RUN echo "=== Files in /app ===" && ls -la && echo "=== Files in /app/src ===" && ls -la src/

# アプリケーションを起動
CMD ["bun", "src/index.ts"]

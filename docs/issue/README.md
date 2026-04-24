# Issue Documentation

## performance.json

パフォーマンス問題を記録するJSONファイル。

### データ構造
```json
{
  "date": "2024-01-15T10:30:00.000Z",
  "key": "database:User.findUnique:n+1:critical",
  "type": "database",
  "severity": "critical",
  "content": {
    "operation": "User.findUnique",
    "duration": 1500,
    "threshold": 100,
    "details": "ループ内で10回のクエリ実行"
  },
  "resolved": false,
  "count": 15
}
```

### フィールド説明
- **date**: 検出日時
- **key**: 問題ID
- **type**: `database` | `api` | `rendering`
- **severity**: `critical` | `high` | `medium` | `low`
- **content**: 詳細情報
- **resolved**: 解決済みフラグ
- **count**: 発生回数

### `/resolve-performance` コマンド
1. performance.jsonの問題を分析
2. 原因を調査して修正
3. テストで効果を確認
4. resolvedフラグを更新


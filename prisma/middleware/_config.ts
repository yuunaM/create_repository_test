/**
 * ページング設定
 */
export const PAGINATION_CONFIG = {
  /** デフォルトの最大取得件数 */
  maxTake: 200,
  /** デフォルトの並び順 */
  defaultOrderBy: { createdAt: 'desc' as const }
} as const

/**
 * 暗号化対象フィールド（モデル名: フィールド名の配列）
 */
export const ENCRYPT_FIELDS: Record<string, string[]> = {
  User: ['email']
  // 必要に応じてここに追加
}

/**
 * 例外的にJSON許可するモデル（監査ログ等でJSONを使用するモデルなど）
 */
export const ALLOW_JSON_MODELS = new Set(['AuditLog', 'Archive', 'Outbox'])

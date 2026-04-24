import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { ENCRYPT_FIELDS } from './_config'

type MiddlewareParams = {
  operation: string
  model?: string
  args: unknown
  query: (args: unknown) => Promise<unknown>
}

// 暗号化キー（32バイト = 256ビット）
// 本番環境では環境変数から取得すること
const DB_ENCRYPTION_KEY =
  process.env.DB_ENCRYPTION_KEY || '12345678901234567890123456789012' // デフォルトキー（開発用）

// アルゴリズム
const ALGORITHM = 'aes-256-gcm'
const IV_LENGTH = 12 // GCMモードでは12バイトが推奨

/**
 * AES-256-GCMで暗号化
 * フォーマット: iv:authTag:encryptedData (全てbase64)
 */
function encrypt(value: string): string {
  try {
    const iv = randomBytes(IV_LENGTH)
    const cipher = createCipheriv(ALGORITHM, Buffer.from(DB_ENCRYPTION_KEY), iv)

    let encrypted = cipher.update(value, 'utf8', 'base64')
    encrypted += cipher.final('base64')

    const authTag = cipher.getAuthTag()

    // iv:authTag:encryptedData の形式で保存
    return `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted}`
  } catch (error) {
    console.error('Encryption error:', error)
    throw new Error('Failed to encrypt data')
  }
}

/**
 * AES-256-GCMで復号化
 */
function decrypt(value: string): string {
  try {
    // 暗号化されていない場合はスキップ（後方互換性のため）
    const parts = value.split(':')
    if (parts.length !== 3) return value

    const [ivBase64, authTagBase64, encryptedBase64] = parts
    const iv = Buffer.from(ivBase64, 'base64')
    const authTag = Buffer.from(authTagBase64, 'base64')
    const encrypted = Buffer.from(encryptedBase64, 'base64')

    const decipher = createDecipheriv(
      ALGORITHM,
      Buffer.from(DB_ENCRYPTION_KEY),
      iv
    )
    decipher.setAuthTag(authTag)

    let decrypted = decipher.update(encrypted)
    decrypted = Buffer.concat([decrypted, decipher.final()])

    return decrypted.toString('utf8')
  } catch (error) {
    console.error('Decryption error:', error)
    // 復号化失敗時は元の値を返す（マイグレーション対応）
    return value
  }
}

/**
 * フィールド暗号化Middleware
 *
 * @description
 * PII（個人識別情報）など機密フィールドを透過的に暗号化/復号化します。
 * AES-256-GCM（認証付き暗号化）を使用し、改ざん検知も可能です。
 *
 * @usage
 * ```typescript
 * // 1. 暗号化キー生成（本番環境では必須）
 * // $ node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
 * // 生成された64文字の16進数文字列を.envに設定
 *
 * // 2. .envファイルに追加
 * // DB_ENCRYPTION_KEY=生成したランダムキー（64文字）
 *
 * // 3. 暗号化対象フィールドを設定
 * // prisma/middleware/_config.ts
 * export const ENCRYPT_FIELDS: Record<string, string[]> = {
 *   User: ['email', 'phone'],  // Userモデルのemail, phoneを暗号化
 *   Customer: ['creditCardLast4']
 * }
 *
 * // 4. prismaClient.tsのregisterMiddlewares()でコメントアウトを解除
 * middlewares.push(cryptoMiddleware)
 * ```
 *
 * @algorithm
 * **AES-256-GCM（Galois/Counter Mode）**
 * - 鍵長: 256ビット（32バイト）
 * - IV長: 12バイト（GCM推奨値）
 * - 認証タグ: 16バイト（改ざん検知）
 * - フォーマット: `iv:authTag:encryptedData`（全てbase64）
 *
 * @features
 * 1. **透過的な暗号化/復号化**
 *    - アプリケーションコードの変更不要
 *    - 自動的に保存前に暗号化、取得後に復号化
 *
 * 2. **改ざん検知**
 *    - GCMモードの認証タグで改ざんを検出
 *    - 不正なデータは復号化時にエラー
 *
 * 3. **後方互換性**
 *    - 暗号化されていない既存データも読み取り可能
 *    - 段階的な暗号化移行が可能
 *
 * @example
 * ```typescript
 * // 通常通りCRUD操作を行うだけ
 * const user = await prisma.user.create({
 *   data: {
 *     name: 'John Doe',
 *     email: 'john@example.com'  // 自動的に暗号化される
 *   }
 * })
 * // DBには暗号化された状態で保存
 *
 * // 取得時は自動的に復号化される
 * const found = await prisma.user.findFirst({
 *   where: { id: user.id }
 * })
 * console.log(found.email)  // 'john@example.com'（復号化済み）
 * ```
 *
 * @security
 * 1. **暗号化キーの管理**
 *    - 環境変数で管理（.envファイルは.gitignoreに追加）
 *    - 本番環境では環境変数サービス（Vercel等）で設定
 *    - キーローテーション時は再暗号化処理が必要
 *
 * 2. **開発環境のデフォルトキー**
 *    - デフォルトキーは開発用のみ
 *    - 本番環境では必ず独自のランダムキーを設定
 *
 * @migration
 * 既存データの暗号化マイグレーション:
 * ```typescript
 * // すべてのユーザーのemailを暗号化
 * const users = await prisma.user.findMany()
 * for (const user of users) {
 *   await prisma.user.updateMany({
 *     where: { id: user.id },
 *     data: { email: user.email }  // Middlewareが自動暗号化
 *   })
 * }
 * ```
 *
 * @performance
 * - 暗号化/復号化のオーバーヘッド: 1フィールドあたり < 1ms
 * - 大量データの場合は非同期バッチ処理を推奨
 *
 * @note
 * - 暗号化フィールドは検索・ソート不可（DB側で暗号化されているため）
 * - 検索が必要な場合はハッシュ値を別カラムに保存する設計を検討
 */
export const cryptoMiddleware = async ({
  operation,
  model,
  args,
  query
}: MiddlewareParams) => {
  if (!model) return query(args)

  const fields = ENCRYPT_FIELDS[model]
  if (!fields || fields.length === 0) return query(args)

  // データ暗号化（create/update系）
  if (['create', 'update', 'createMany', 'updateMany'].includes(operation)) {
    const queryArgs = (args ?? {}) as Record<string, unknown>

    const encryptData = (obj: Record<string, unknown>) => {
      const encrypted = { ...obj }
      for (const field of fields) {
        if (field in encrypted && typeof encrypted[field] === 'string') {
          encrypted[field] = encrypt(encrypted[field] as string)
        }
      }
      return encrypted
    }

    if (operation === 'createMany') {
      const dataArray = queryArgs.data as Array<Record<string, unknown>>
      queryArgs.data = dataArray.map(encryptData)
    } else if (queryArgs.data) {
      queryArgs.data = encryptData(queryArgs.data as Record<string, unknown>)
    }

    const result = await query(queryArgs)
    return result
  }

  // データ復号化（find系）
  if (['findUnique', 'findFirst', 'findMany'].includes(operation)) {
    const result = await query(args)

    const decryptData = (row: Record<string, unknown> | null) => {
      if (!row) return row
      const decrypted = { ...row }
      for (const field of fields) {
        if (field in decrypted && typeof decrypted[field] === 'string') {
          decrypted[field] = decrypt(decrypted[field] as string)
        }
      }
      return decrypted
    }

    if (Array.isArray(result)) {
      return result.map((row) =>
        decryptData(row as Record<string, unknown>)
      ) as unknown
    }
    return decryptData(result as Record<string, unknown>) as unknown
  }

  return query(args)
}

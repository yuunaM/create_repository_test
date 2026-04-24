import { isLocal } from '~/util/env'
import { performanceIssueManager } from '~/util/performanceIssue'

// パフォーマンス閾値の設定
const SLOW_QUERY_THRESHOLD = 100 // 100ms以上を遅いクエリとみなす
const VERY_SLOW_QUERY_THRESHOLD = 500 // 500ms以上を非常に遅いクエリとみなす

// クエリ統計を保存
export const queryStats = new Map<
  string,
  {
    count: number
    totalTime: number
    maxTime: number
    indexUsage: {
      withIndex: number
      withoutIndex: number
      scanTypes: Map<string, number>
    }
  }
>()

export const queryPerformanceMiddleware = async ({
  operation,
  model,
  args,
  query
}: {
  operation: string
  model?: string
  args: unknown
  query: (args: unknown) => Promise<unknown>
}) => {
  const start = Date.now()

  try {
    const result = await query(args)
    const duration = Date.now() - start

    if (isLocal) {
      // 統計情報の収集
      const key = `${model}.${operation}`
      const stats = queryStats.get(key) || {
        count: 0,
        totalTime: 0,
        maxTime: 0,
        indexUsage: {
          withIndex: 0,
          withoutIndex: 0,
          scanTypes: new Map<string, number>()
        }
      }
      stats.count++
      stats.totalTime += duration
      stats.maxTime = Math.max(stats.maxTime, duration)
      queryStats.set(key, stats)

      // 遅いクエリの警告とイシュー記録
      if (duration > VERY_SLOW_QUERY_THRESHOLD) {
        console.error(`🔴 VERY SLOW QUERY: ${key} took ${duration}ms`)
        if (args) {
          console.error('Query args:', JSON.stringify(args, null, 2))
        }
        // パフォーマンスイシューとして記録
        performanceIssueManager.recordIssue({
          type: 'database',
          severity: 'critical',
          operation: key,
          duration,
          threshold: VERY_SLOW_QUERY_THRESHOLD,
          details: {
            query: String(
              (args as Record<string, unknown> | undefined)?.query || ''
            ),
            params: args
          }
        })
      } else if (duration > SLOW_QUERY_THRESHOLD) {
        console.warn(`🟡 SLOW QUERY: ${key} took ${duration}ms`)
        // パフォーマンスイシューとして記録
        performanceIssueManager.recordIssue({
          type: 'database',
          severity: 'warning',
          operation: key,
          duration,
          threshold: SLOW_QUERY_THRESHOLD,
          details: {
            query: String(
              (args as Record<string, unknown> | undefined)?.query || ''
            ),
            params: args
          }
        })
      }
      // N+1問題の可能性を検出
      if (stats.count > 10 && operation === 'findUnique') {
        console.warn(
          `❌️  Potential N+1 detected: ${key} called ${stats.count} times`
        )
        // N+1問題もイシューとして記録
        performanceIssueManager.recordIssue({
          type: 'database',
          severity: 'critical',
          operation: `${key}:n+1`,
          duration,
          threshold: 0,
          details: {
            query: `N+1 problem detected: ${stats.count} calls`,
            params: args
          }
        })
      }
    }

    return result
  } catch (error) {
    // エラーをそのまま再スローして、上位のエラーハンドリングに任せる
    // ログだけ出力して詳細を確認できるようにする
    if (isLocal) {
      console.error(`❌ Database error in ${model}.${operation}:`, error)
      if (args) {
        console.error('Query args:', JSON.stringify(args, null, 2))
      }
    }
    throw error
  }
}

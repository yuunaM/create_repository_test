import fs from 'node:fs'
import path from 'node:path'

// パフォーマンスイシューの型定義
export interface PerformanceIssue {
  date: string // ISO 8601形式
  key: string // 一意のキー（例: "api:post.myList:slow", "db:Post.findMany:no-index"）
  type: 'api' | 'database'
  severity: 'warning' | 'critical' // warning: 遅い, critical: 非常に遅い
  content: {
    operation: string // 操作名（APIパスまたはクエリ名）
    duration: number // 実行時間（ms）
    threshold: number // 閾値（ms）
    details?: {
      query?: string // DBクエリの場合
      params?: unknown // パラメータ
      indexUsed?: boolean // インデックス使用有無
      scanType?: string // スキャンタイプ
      errorMessage?: string // エラーメッセージ
    }
  }
  resolved: boolean
  resolvedAt?: string // 解決日時
  count: number // 同じイシューの発生回数
}

// パフォーマンスイシューを管理するクラス
export class PerformanceIssueManager {
  private static instance: PerformanceIssueManager
  private readonly filePath: string
  private issue: Map<string, PerformanceIssue> = new Map()
  private saveTimer: NodeJS.Timeout | null = null

  private constructor() {
    this.filePath = path.join(
      process.cwd(),
      'docs',
      'issue',
      'performance.json'
    )
    this.loadIssue()
  }

  static getInstance(): PerformanceIssueManager {
    if (!PerformanceIssueManager.instance) {
      PerformanceIssueManager.instance = new PerformanceIssueManager()
    }
    return PerformanceIssueManager.instance
  }

  private loadIssue(): void {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = fs.readFileSync(this.filePath, 'utf-8')
        const issueArray: PerformanceIssue[] = JSON.parse(data)
        this.issue = new Map(issueArray.map((issue) => [issue.key, issue]))
      }
    } catch (error) {
      console.error('Failed to load performance issue:', error)
      this.issue = new Map()
    }
  }

  private saveIssue(): void {
    try {
      const dir = path.dirname(this.filePath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }

      const issueArray = Array.from(this.issue.values())
      // 日付でソート（新しい順）
      issueArray.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )

      fs.writeFileSync(
        this.filePath,
        JSON.stringify(issueArray, null, 2),
        'utf-8'
      )
    } catch (error) {
      console.error('Failed to save performance issue:', error)
    }
  }

  // 遅延保存（パフォーマンスへの影響を最小化）
  private scheduleSave(): void {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
    }
    this.saveTimer = setTimeout(() => {
      this.saveIssue()
      this.saveTimer = null
    }, 5000) // 5秒後に保存
  }

  // イシューを記録
  recordIssue(params: {
    type: 'api' | 'database'
    severity: 'warning' | 'critical'
    operation: string
    duration: number
    threshold: number
    details?: PerformanceIssue['content']['details']
  }): void {
    const key = `${params.type}:${params.operation}:${params.severity}`

    const existingIssue = this.issue.get(key)

    if (existingIssue && !existingIssue.resolved) {
      // 既存の未解決イシューがある場合はカウントを増やす
      existingIssue.count++
      existingIssue.content.duration = Math.max(
        existingIssue.content.duration,
        params.duration
      )
    } else {
      // 新規イシューまたは解決済みイシューの場合は新規作成
      const newIssue: PerformanceIssue = {
        date: new Date().toISOString(),
        key,
        type: params.type,
        severity: params.severity,
        content: {
          operation: params.operation,
          duration: params.duration,
          threshold: params.threshold,
          details: params.details
        },
        resolved: false,
        count: 1
      }
      this.issue.set(key, newIssue)
    }

    this.scheduleSave()
  }

  // イシューを解決済みにマーク
  resolveIssue(key: string): boolean {
    const issue = this.issue.get(key)
    if (issue && !issue.resolved) {
      issue.resolved = true
      issue.resolvedAt = new Date().toISOString()
      this.scheduleSave()
      return true
    }
    return false
  }

  // 未解決のイシューを取得
  getUnresolvedIssue(): PerformanceIssue[] {
    return Array.from(this.issue.values()).filter((issue) => !issue.resolved)
  }

  // すべてのイシューを取得
  getAllIssue(): PerformanceIssue[] {
    return Array.from(this.issue.values())
  }

  // 統計情報を取得
  getStatistics() {
    const issue = Array.from(this.issue.values())
    return {
      total: issue.length,
      unresolved: issue.filter((i) => !i.resolved).length,
      resolved: issue.filter((i) => i.resolved).length,
      critical: issue.filter((i) => i.severity === 'critical').length,
      warning: issue.filter((i) => i.severity === 'warning').length,
      api: issue.filter((i) => i.type === 'api').length,
      database: issue.filter((i) => i.type === 'database').length
    }
  }
}

// シングルトンインスタンスをエクスポート
export const performanceIssueManager = PerformanceIssueManager.getInstance()

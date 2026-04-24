import cron from 'node-cron'
import { scrapeGoogleSearch } from './scraper'

// 毎日0時に実行（JST）
// cron形式: 秒 分 時 日 月 曜日
const CRON_EXPRESSION = '0 0 0 * * *'
const isDevelopment = process.env.NODE_ENV === 'development'

const runScraping = async () => {
  try {
    await scrapeGoogleSearch()
    console.log('[SUCCESS] Scraping task completed')
  } catch (error) {
    console.error('[ERROR] Scraping task failed:', error)
  }
}

const startScheduler = () => {
  console.log('=================================')
  console.log('Scraping Scheduler Started')
  console.log('Schedule: Every day at 00:00 (JST)')
  console.log('=================================\n')

  cron.schedule(
    CRON_EXPRESSION,
    async () => {
      console.log(`\n[${new Date().toISOString()}] Scheduled task triggered`)
      await runScraping()
    },
    {
      scheduled: true,
      timezone: 'Asia/Tokyo'
    }
  )

  console.log('Scheduler is running... Press Ctrl+C to stop.\n')

  runScraping()
}

// 開発モードでは即座に実行
if (isDevelopment) {
  console.log('[Development Mode] Running scraping immediately...\n')
  runScraping().then(() => {
    console.log('\n[Development Mode] Task completed. Exiting...')
    process.exit(0)
  })
} else {
  // 本番モードではスケジューラー起動
  startScheduler()
}

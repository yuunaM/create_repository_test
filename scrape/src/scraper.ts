import { chromium } from 'playwright'

type SearchResult = {
  title: string
  url: string
}

export const scrapeGoogleSearch = async (
  query = 'ねこの生態'
): Promise<SearchResult[]> => {
  console.log(`[${new Date().toISOString()}] Starting scrape...`)
  console.log(`Search query: "${query}"`)

  const browser = await chromium.launch({
    headless: true
  })

  try {
    const context = await browser.newContext()
    const page = await context.newPage()

    // Yahoo検索ページに移動
    await page.goto(
      `https://search.yahoo.co.jp/search?p=${encodeURIComponent(query)}`,
      {
        waitUntil: 'domcontentloaded'
      }
    )

    // ページが完全に読み込まれるまで少し待機
    await page.waitForTimeout(2000)

    // 検索結果のタイトルを取得（最大10件）
    const results = await page.evaluate(() => {
      type SearchResult = {
        title: string
        url: string
      }

      const searchResults: SearchResult[] = []

      // Yahoo検索の検索結果セレクタ（複数試す）
      const selectors = [
        'div.sw-CardBase',
        'div.Algorithm',
        'div#contents div.sw-Card',
        'ol.sw-CardList li'
      ]

      let usedSelector = ''
      for (const selector of selectors) {
        const resultItems = document.querySelectorAll(selector)

        if (resultItems.length > 0) {
          usedSelector = selector

          for (const item of Array.from(resultItems)) {
            if (searchResults.length >= 10) break

            // タイトルとリンクを取得（Yahooは最初のaタグがメインリンク）
            const linkElement = item.querySelector('a') as HTMLAnchorElement
            const titleElement = item.querySelector('h3') as HTMLElement

            const title = titleElement?.innerText?.trim()
            const url = linkElement?.href

            // Yahoo内部リンクや広告を除外
            if (
              title &&
              url &&
              url.startsWith('http') &&
              !url.includes('yahoo.co.jp')
            ) {
              searchResults.push({ title, url })
            }
          }

          if (searchResults.length > 0) break
        }
      }

      return { results: searchResults, selector: usedSelector }
    })

    console.log(
      `Found ${results.results.length} results using selector: "${results.selector}"`
    )

    // 結果をログ出力
    console.log('\n=== Search Results ===')
    for (const [index, result] of results.results.entries()) {
      console.log(`\n[${index + 1}] ${result.title}`)
      console.log(`    URL: ${result.url}`)
    }
    console.log('\n======================\n')

    await context.close()

    return results.results
  } catch (error) {
    console.error('Scraping error:', error)
    throw error
  } finally {
    await browser.close()
  }
}

// 単独実行用
if (import.meta.main) {
  scrapeGoogleSearch()
    .then(() => {
      console.log('Scraping completed successfully')
      process.exit(0)
    })
    .catch((error) => {
      console.error('Scraping failed:', error)
      process.exit(1)
    })
}

import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '~/lib/supabase/client'

export async function POST(req: NextRequest) {
  const { access_token, refresh_token } = await req.json()

  if (!access_token || !refresh_token) {
    return NextResponse.json(
      { error: 'トークンが提供されていません' },
      { status: 400 }
    )
  }

  const supabase = await createClient(true)

  // サーバーサイドでセッションを設定
  await supabase.auth.setSession({
    access_token,
    refresh_token
  })

  return NextResponse.json(
    { message: 'セッションが設定されました' },
    { status: 200 }
  )
}

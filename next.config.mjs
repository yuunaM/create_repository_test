import nextRoutes from 'nextjs-routes/config'
const withRoutes = nextRoutes()

// Server Actionsで許可するオリジン（CloudFront、ALB経由の場合に必要）
const allowedOrigins = [
  '*.cloudfront.net',
  '*.ap-northeast-1.elb.amazonaws.com'
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  output: 'standalone',
  devIndicators: {
    buildActivity: false
    // buildActivityPosition: 'bottom-left'
  },
  turbopack: {
    rules: {
      '**/*.{tsx,jsx}': {
        loaders: [
          {
            loader: '@locator/webpack-loader',
            options: { env: 'development' }
          }
        ]
      }
    }
  },
  experimental: {
    optimizePackageImports: [
      '@mantine/core',
      '@mantine/hooks',
      '@tabler/icons-react'
    ],
    serverActions: {
      allowedOrigins
    }
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === 'production'
        ? { exclude: ['error', 'warn'] }
        : false
  },
  async headers() {
    // 開発環境かどうかを判定
    const isDev = process.env.NODE_ENV === 'development'

    // 開発環境用のCSP設定（デバッグしやすいように緩和）
    const devCspValue = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://*.supabase.co https://*.supabase.in",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https: blob:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https://*.supabase.co https://*.supabase.in wss://*.supabase.co wss://*.supabase.in https://*.vercel.app https://*.ably.io wss://*.ably.io https://*.ably-realtime.com wss://*.ably-realtime.com https://*.realtime.ably.net wss://*.realtime.ably.net https://internet-up.ably-realtime.com",
      "media-src 'self'",
      "object-src 'none'",
      "frame-src 'self' https://vercel.live",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      'upgrade-insecure-requests'
    ].join('; ')

    // 本番環境用のCSP設定（より厳格）
    const prodCspValue = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://*.supabase.co https://*.supabase.in https://vercel.live",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https: blob:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https://*.supabase.co https://*.supabase.in wss://*.supabase.co wss://*.supabase.in https://*.vercel.app https://*.ably.io wss://*.ably.io https://*.ably-realtime.com wss://*.ably-realtime.com https://*.realtime.ably.net wss://*.realtime.ably.net https://internet-up.ably-realtime.com https://vercel.live wss://vercel.live",
      "media-src 'self'",
      "object-src 'none'",
      "frame-src 'self' https://vercel.live",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      'upgrade-insecure-requests'
    ].join('; ')

    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: isDev ? devCspValue : prodCspValue
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          }
        ]
      }
    ]
  }
}

export default withRoutes(nextConfig)

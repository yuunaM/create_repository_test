import type { Metadata } from 'next'
import { AuthFormShell } from '../_components/AuthFormShell'
import { AdminSignupForm } from './AdminSignupForm'

export const metadata: Metadata = {
  title: '管理者アカウント作成',
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false
    }
  }
}

export default function AdminSignupPage() {
  return (
    <AuthFormShell>
      <AdminSignupForm />
    </AuthFormShell>
  )
}

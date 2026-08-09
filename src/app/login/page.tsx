import { Suspense } from "react"

import { LoginForm } from "@/components/auth/login-form"

export const metadata = {
  title: "Sign in",
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="space-y-1 text-center">
          <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            AG
          </div>
          <h1 className="text-lg font-semibold tracking-tight">AGLUXE</h1>
          <p className="text-xs text-muted-foreground">
            Sign in to the jewelry admin dashboard
          </p>
        </div>
        <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-muted" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}

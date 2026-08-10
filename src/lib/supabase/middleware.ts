import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { normalizeSupabaseUrl } from "@/lib/supabase/env"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  if (!rawUrl || !key) {
    const pathname = request.nextUrl.pathname
    if (
      !pathname.startsWith("/login") &&
      !pathname.startsWith("/api/whatsapp/webhook")
    ) {
      const redirectUrl = request.nextUrl.clone()
      redirectUrl.pathname = "/login"
      return NextResponse.redirect(redirectUrl)
    }
    return supabaseResponse
  }

  const url = normalizeSupabaseUrl(rawUrl)

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        )
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const isLogin = pathname.startsWith("/login")
  const isAuthCallback = pathname.startsWith("/auth")
  const isWhatsAppWebhook = pathname.startsWith("/api/whatsapp/webhook")
  const isPublicLegal =
    pathname.startsWith("/privacy") || pathname.startsWith("/terms")
  const isPublic = isLogin || isAuthCallback || isWhatsAppWebhook || isPublicLegal

  if (!user && !isPublic) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = "/login"
    redirectUrl.searchParams.set("next", pathname)
    return NextResponse.redirect(redirectUrl)
  }

  if (user && isLogin) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = "/overview"
    redirectUrl.searchParams.delete("next")
    return NextResponse.redirect(redirectUrl)
  }

  return supabaseResponse
}

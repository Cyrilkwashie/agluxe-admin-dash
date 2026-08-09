/** Normalize dashboard-copied URLs so /rest/v1 or trailing slashes don't break auth. */
export function normalizeSupabaseUrl(raw: string) {
  let url = raw.trim().replace(/^["']|["']$/g, "")
  url = url.replace(/\/+$/, "")
  url = url.replace(/\/rest\/v1$/i, "")
  url = url.replace(/\/auth\/v1$/i, "")
  url = url.replace(/\/+$/, "")
  return url
}

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY"
    )
  }

  return {
    url: normalizeSupabaseUrl(url),
    key: key.trim().replace(/^["']|["']$/g, ""),
  }
}

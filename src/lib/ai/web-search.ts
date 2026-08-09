export type SearchHit = {
  title: string
  url: string
  snippet: string
}

function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim()
}

function decodeBasicEntities(text: string) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
}

function formatHits(hits: SearchHit[], query: string) {
  if (hits.length === 0) return `No web results found for: ${query}`
  return hits
    .slice(0, 6)
    .map(
      (hit, index) =>
        `${index + 1}. ${hit.title}\n${hit.snippet}\nSource: ${hit.url || "n/a"}`
    )
    .join("\n\n")
}

async function searchTavily(query: string, apiKey: string): Promise<SearchHit[]> {
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: "basic",
      include_answer: false,
      max_results: 6,
    }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) return []
  const data = (await response.json()) as {
    results?: { title?: string; url?: string; content?: string }[]
  }
  return (data.results ?? []).map((r) => ({
    title: r.title || "Result",
    url: r.url || "",
    snippet: r.content || "",
  }))
}

async function searchSerper(query: string, apiKey: string): Promise<SearchHit[]> {
  const response = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": apiKey,
    },
    body: JSON.stringify({ q: query, num: 6 }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) return []
  const data = (await response.json()) as {
    organic?: { title?: string; link?: string; snippet?: string }[]
  }
  return (data.organic ?? []).map((r) => ({
    title: r.title || "Result",
    url: r.link || "",
    snippet: r.snippet || "",
  }))
}

async function duckDuckGoInstant(query: string): Promise<SearchHit[]> {
  const url = new URL("https://api.duckduckgo.com/")
  url.searchParams.set("q", query)
  url.searchParams.set("format", "json")
  url.searchParams.set("no_html", "1")
  url.searchParams.set("skip_disambig", "1")

  const response = await fetch(url, {
    headers: { "User-Agent": "AGLUXE-Assistant/1.0" },
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) return []

  const data = (await response.json()) as {
    Heading?: string
    AbstractText?: string
    AbstractURL?: string
    RelatedTopics?: Array<
      | { Text?: string; FirstURL?: string }
      | { Topics?: Array<{ Text?: string; FirstURL?: string }> }
    >
  }

  const hits: SearchHit[] = []
  if (data.AbstractText) {
    hits.push({
      title: data.Heading || query,
      url: data.AbstractURL || "",
      snippet: data.AbstractText,
    })
  }

  for (const topic of data.RelatedTopics ?? []) {
    if ("Topics" in topic && topic.Topics) {
      for (const nested of topic.Topics.slice(0, 3)) {
        if (nested.Text) {
          hits.push({
            title: nested.Text.split(" - ")[0] || nested.Text,
            url: nested.FirstURL || "",
            snippet: nested.Text,
          })
        }
      }
    } else if ("Text" in topic && topic.Text) {
      hits.push({
        title: topic.Text.split(" - ")[0] || topic.Text,
        url: topic.FirstURL || "",
        snippet: topic.Text,
      })
    }
    if (hits.length >= 6) break
  }

  return hits
}

async function duckDuckGoHtml(query: string): Promise<SearchHit[]> {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; AGLUXE-Assistant/1.0; +https://localhost)",
      Accept: "text/html",
    },
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) return []

  const html = await response.text()
  const hits: SearchHit[] = []
  const resultRegex =
    /class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|td)/gi

  let match: RegExpExecArray | null
  while ((match = resultRegex.exec(html)) !== null && hits.length < 6) {
    const rawUrl = decodeBasicEntities(match[1] || "")
    let finalUrl = rawUrl
    try {
      const parsed = new URL(rawUrl, "https://duckduckgo.com")
      const uddg = parsed.searchParams.get("uddg")
      finalUrl = uddg ? decodeURIComponent(uddg) : parsed.toString()
    } catch {
      finalUrl = rawUrl
    }

    hits.push({
      title: stripHtml(match[2] || "Result"),
      url: finalUrl,
      snippet: stripHtml(match[3] || ""),
    })
  }

  return hits
}

export async function webSearch(query: string): Promise<string> {
  const cleaned = query.trim()
  if (!cleaned) return "No search query provided."

  const tavily = process.env.TAVILY_API_KEY?.trim()
  const serper = process.env.SERPER_API_KEY?.trim()

  if (tavily) {
    const hits = await searchTavily(cleaned, tavily).catch(() => [] as SearchHit[])
    if (hits.length) return `Provider: Tavily\n\n${formatHits(hits, cleaned)}`
  }

  if (serper) {
    const hits = await searchSerper(cleaned, serper).catch(() => [] as SearchHit[])
    if (hits.length) return `Provider: Serper\n\n${formatHits(hits, cleaned)}`
  }

  const [instant, html] = await Promise.all([
    duckDuckGoInstant(cleaned).catch(() => [] as SearchHit[]),
    duckDuckGoHtml(cleaned).catch(() => [] as SearchHit[]),
  ])

  const seen = new Set<string>()
  const merged: SearchHit[] = []
  for (const hit of [...html, ...instant]) {
    const key = hit.url || hit.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    merged.push(hit)
    if (merged.length >= 6) break
  }

  return `Provider: DuckDuckGo\n\n${formatHits(merged, cleaned)}`
}

export async function browseUrl(url: string): Promise<string> {
  const cleaned = url.trim()
  if (!cleaned) return "No URL provided."

  let parsed: URL
  try {
    parsed = new URL(cleaned)
  } catch {
    return "Invalid URL."
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return "Only http and https URLs are allowed."
  }

  const response = await fetch(parsed.toString(), {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; AGLUXE-Assistant/1.0; +https://localhost)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(12000),
    redirect: "follow",
  })

  if (!response.ok) {
    return `Failed to open page (${response.status}).`
  }

  const contentType = response.headers.get("content-type") || ""
  if (
    !contentType.includes("text/html") &&
    !contentType.includes("text/plain") &&
    !contentType.includes("application/xhtml")
  ) {
    return `Page content type is not readable text (${contentType || "unknown"}).`
  }

  const html = await response.text()
  const text = stripHtml(html).slice(0, 4500)
  if (!text) return "Page had no readable text."

  return `URL: ${parsed.toString()}\n\n${text}`
}

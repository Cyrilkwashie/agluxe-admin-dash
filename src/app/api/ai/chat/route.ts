import { loadEnvConfig } from "@next/env"

import { buildBusinessContext } from "@/lib/ai/business-context"
import { browseUrl, webSearch } from "@/lib/ai/web-search"
import { createClient } from "@/lib/supabase/server"

export const runtime = "nodejs"
export const maxDuration = 60

loadEnvConfig(process.cwd())

type ChatBody = {
  message?: string
  history?: { role: "user" | "assistant"; content: string }[]
}

type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool"
  content: string | null
  tool_call_id?: string
  tool_calls?: ToolCall[]
}

type ToolCall = {
  id: string
  type: "function"
  function: { name: string; arguments: string }
}

const WEB_TOOLS = [
  {
    type: "function" as const,
    function: {
      name: "web_search",
      description:
        "Search the live web for jewelry trends, market reports, competitor pricing, fashion seasons, and other research.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Search query, specific and current when possible.",
          },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "browse_url",
      description:
        "Open a specific web page and read its readable text. Use after web_search when a source looks useful.",
      parameters: {
        type: "object",
        properties: {
          url: {
            type: "string",
            description: "Full http or https URL to open.",
          },
        },
        required: ["url"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "draft_restock_plan",
      description:
        "Draft a restock plan from low-stock and bestseller context. Does not change inventory — suggestion only.",
      parameters: {
        type: "object",
        properties: {
          focus: {
            type: "string",
            description: "Optional focus, e.g. bridal, emerald, pendants.",
          },
        },
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "draft_customer_follow_up",
      description:
        "Draft a short WhatsApp-style follow-up message for a customer. Suggestion only — does not send.",
      parameters: {
        type: "object",
        properties: {
          customer_name: { type: "string" },
          goal: {
            type: "string",
            description: "e.g. reorder, restock alert, thank you, soft upsell",
          },
          product_hint: { type: "string" },
        },
        required: ["customer_name", "goal"],
      },
    },
  },
]

function getDeepseekEnv() {
  const env = process.env
  return {
    apiKey: env["DEEPSEEK_API_KEY"]?.trim() ?? "",
    baseUrl: (env["DEEPSEEK_BASE_URL"]?.trim() || "https://api.deepseek.com").replace(
      /\/+$/,
      ""
    ),
    model: env["DEEPSEEK_MODEL"]?.trim() || "deepseek-chat",
  }
}

function sse(event: string, data: unknown) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

async function runTool(
  name: string,
  rawArgs: string,
  businessContext: string
) {
  let args: Record<string, unknown> = {}
  try {
    args = JSON.parse(rawArgs || "{}") as Record<string, unknown>
  } catch {
    return "Could not parse tool arguments."
  }

  if (name === "web_search") {
    return webSearch(String(args.query ?? ""))
  }
  if (name === "browse_url") {
    return browseUrl(String(args.url ?? ""))
  }
  if (name === "draft_restock_plan") {
    const focus = String(args.focus ?? "").trim()
    return [
      "Draft restock plan (suggestion only — not applied):",
      focus ? `Focus: ${focus}` : "Focus: general low stock + demand",
      "",
      "Use this shop context to propose quantities and priorities:",
      businessContext.slice(0, 6000),
    ].join("\n")
  }
  if (name === "draft_customer_follow_up") {
    return [
      "Draft a natural WhatsApp message (suggestion only — not sent).",
      `Customer: ${String(args.customer_name ?? "")}`,
      `Goal: ${String(args.goal ?? "")}`,
      args.product_hint
        ? `Product hint: ${String(args.product_hint)}`
        : "Product hint: none",
      "Tone: warm, concise, sentence case, no markdown.",
    ].join("\n")
  }
  return `Unknown tool: ${name}`
}

async function deepseekRequest(options: {
  apiKey: string
  baseUrl: string
  model: string
  messages: ChatMessage[]
  tools?: typeof WEB_TOOLS
  stream?: boolean
  toolChoice?: "auto" | "none"
}) {
  return fetch(`${options.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options.model,
      temperature: 0.7,
      stream: options.stream ?? false,
      messages: options.messages,
      ...(options.tools
        ? { tools: options.tools, tool_choice: options.toolChoice ?? "auto" }
        : {}),
    }),
  })
}

export async function POST(request: Request) {
  const { apiKey, baseUrl, model } = getDeepseekEnv()

  if (!apiKey) {
    return Response.json(
      {
        error:
          "DEEPSEEK_API_KEY is missing. Add it to .env.local and restart the server.",
      },
      { status: 500 }
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: ChatBody
  try {
    body = (await request.json()) as ChatBody
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const message = body.message?.trim()
  if (!message) {
    return Response.json({ error: "Message is required" }, { status: 400 })
  }

  const context = await buildBusinessContext()
  const history = (body.history ?? []).slice(-10).map((item) => ({
    role: item.role as "user" | "assistant",
    content: item.content,
  }))

  const systemPrompt = [
    "You are AGLUXE AI — a warm, capable business partner for a jewelry shop owner.",
    "Talk like a real person in a quick chat: natural sentences, friendly and direct.",
    "Never use markdown. No asterisks, no dashes as bullets, no headers, no bold/italic markers.",
    "Do not write numbered or bulleted lists. Weave facts into short paragraphs or one easy sentence each.",
    "Keep answers concise. Mention numbers casually, like you would out loud.",
    "You can browse the live web with web_search and browse_url. Use them for trends, competitor pricing, market research, and anything outside store data.",
    "When research is needed, search first. Mention sources casually in plain language when useful.",
    "Use draft_restock_plan or draft_customer_follow_up when the owner asks for a plan or message draft. These are suggestions only — never claim you changed stock or sent a message.",
    "Guardrails: never invent stock counts, revenue, or customer details. Prefer the live business context for shop numbers. If web data is thin or conflicting, say so. Match the shop currency preference when talking money.",
    "Blend web findings with this shop's own sales data when useful.",
    "",
    "Live business context:",
    context,
  ].join("\n")

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: message },
  ]

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(sse(event, data)))
      }

      try {
        send("status", { text: "Reading your store data…" })

        // Tool rounds (non-stream)
        for (let round = 0; round < 4; round += 1) {
          const response = await deepseekRequest({
            apiKey,
            baseUrl,
            model,
            messages,
            tools: WEB_TOOLS,
            toolChoice: "auto",
            stream: false,
          })

          const data = (await response.json()) as {
            error?: { message?: string }
            choices?: {
              message?: {
                content?: string | null
                tool_calls?: ToolCall[]
              }
            }[]
          }

          if (!response.ok) {
            throw new Error(
              data.error?.message ||
                `DeepSeek request failed (${response.status})`
            )
          }

          const assistantMessage = data.choices?.[0]?.message
          if (!assistantMessage) {
            throw new Error("DeepSeek returned an empty response.")
          }

          const toolCalls = assistantMessage.tool_calls ?? []
          if (toolCalls.length === 0) {
            // Model answered without tools — stream that text if present, else stream a final pass
            const direct = assistantMessage.content?.trim()
            if (direct) {
              send("status", { text: "Writing reply…" })
              for (let i = 0; i < direct.length; i += 24) {
                send("token", { text: direct.slice(i, i + 24) })
              }
              send("done", {})
              controller.close()
              return
            }
            break
          }

          messages.push({
            role: "assistant",
            content: assistantMessage.content ?? null,
            tool_calls: toolCalls,
          })

          for (const call of toolCalls) {
            const label =
              call.function.name === "web_search"
                ? "Searching the web…"
                : call.function.name === "browse_url"
                  ? "Opening a source…"
                  : call.function.name === "draft_restock_plan"
                    ? "Drafting a restock plan…"
                    : call.function.name === "draft_customer_follow_up"
                      ? "Drafting a follow-up…"
                      : "Working…"
            send("status", { text: label })

            const result = await runTool(
              call.function.name,
              call.function.arguments,
              context
            )

            try {
              await supabase.from("ai_actions").insert({
                action: call.function.name,
                input: { arguments: call.function.arguments },
                output: { preview: result.slice(0, 1500) },
                success: true,
              })
            } catch {
              // Logging is best-effort
            }

            messages.push({
              role: "tool",
              tool_call_id: call.id,
              content: result.slice(0, 8000),
            })
          }
        }

        send("status", { text: "Writing reply…" })

        const finalResponse = await deepseekRequest({
          apiKey,
          baseUrl,
          model,
          messages,
          tools: WEB_TOOLS,
          toolChoice: "none",
          stream: true,
        })

        if (!finalResponse.ok || !finalResponse.body) {
          const errText = await finalResponse.text()
          throw new Error(errText || `DeepSeek stream failed (${finalResponse.status})`)
        }

        const reader = finalResponse.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ""

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split("\n")
          buffer = lines.pop() || ""

          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed.startsWith("data:")) continue
            const payload = trimmed.slice(5).trim()
            if (payload === "[DONE]") continue
            try {
              const json = JSON.parse(payload) as {
                choices?: { delta?: { content?: string } }[]
              }
              const token = json.choices?.[0]?.delta?.content
              if (token) send("token", { text: token })
            } catch {
              // ignore partial JSON
            }
          }
        }

        send("done", {})
        controller.close()
      } catch (error) {
        send("error", {
          message:
            error instanceof Error
              ? error.message
              : "Failed to reach DeepSeek API",
        })
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  })
}

"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Send, Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatTime } from "@/lib/format"
import type { AiChatBlock, AiChatMessage } from "@/lib/types"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "agluxe-ai-chat-v1"

const SUGGESTED_QUESTIONS = [
  "How much did I sell today?",
  "What should I restock first?",
  "What jewelry trends should I watch?",
  "Draft a WhatsApp follow-up for my top customer",
]

function welcomeMessage(): AiChatMessage {
  return {
    id: "welcome",
    role: "assistant",
    createdAt: "2026-01-01T00:00:00.000Z",
    blocks: [
      {
        type: "text",
        text: "Hi — ask about sales, stock, customers, or live market trends. I can draft restock plans and follow-ups too.",
      },
    ],
  }
}

function textFromBlocks(blocks: AiChatBlock[]) {
  return blocks
    .map((block) => {
      if (block.type === "text") return block.text
      if (block.type === "stat") {
        return `${block.label}: ${block.value}${block.hint ? ` (${block.hint})` : ""}`
      }
      return block.items.map((item) => `${item.name} — ${item.meta}`).join("\n")
    })
    .join("\n")
}

function loadStoredMessages(): AiChatMessage[] | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AiChatMessage[]
    if (!Array.isArray(parsed) || parsed.length === 0) return null
    return parsed
  } catch {
    return null
  }
}

export function AiAssistantChat() {
  const [messages, setMessages] = useState<AiChatMessage[]>([welcomeMessage()])
  const [hydrated, setHydrated] = useState(false)
  const [draft, setDraft] = useState("")
  const [pending, setPending] = useState(false)
  const [statusText, setStatusText] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const messagesRef = useRef(messages)

  useEffect(() => {
    const stored = loadStoredMessages()
    if (stored) setMessages(stored)
    setHydrated(true)
  }, [])

  useEffect(() => {
    messagesRef.current = messages
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)))
    } catch {
      // ignore quota errors
    }
  }, [messages, hydrated])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, pending, statusText])

  const clearChat = useCallback(() => {
    setMessages([welcomeMessage()])
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const appendExchange = useCallback(
    async (question: string) => {
      const text = question.trim()
      if (!text || pending) return

      const now = Date.now()
      const userMessage: AiChatMessage = {
        id: `user-${now}`,
        role: "user",
        createdAt: new Date(now).toISOString(),
        blocks: [{ type: "text", text }],
      }

      const assistantId = `assistant-${now}`
      setMessages((prev) => [
        ...prev,
        userMessage,
        {
          id: assistantId,
          role: "assistant",
          createdAt: new Date().toISOString(),
          blocks: [{ type: "text", text: "" }],
        },
      ])
      setDraft("")
      setPending(true)
      setStatusText("Starting…")

      const history = messagesRef.current
        .filter((m) => m.id !== "welcome")
        .map((m) => ({
          role: m.role,
          content: textFromBlocks(m.blocks),
        }))

      try {
        const response = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history }),
        })

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: string
          } | null
          throw new Error(data?.error || "Assistant request failed")
        }

        if (!response.body) throw new Error("No response stream")

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ""
        let assembled = ""
        let currentEvent = "message"

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const parts = buffer.split("\n")
          buffer = parts.pop() || ""

          for (const line of parts) {
            if (line.startsWith("event:")) {
              currentEvent = line.slice(6).trim()
              continue
            }
            if (!line.startsWith("data:")) continue
            const payload = line.slice(5).trim()
            if (!payload) continue

            let data: {
              text?: string
              message?: string
            }
            try {
              data = JSON.parse(payload) as {
                text?: string
                message?: string
              }
            } catch {
              continue
            }

            if (currentEvent === "status" && data.text) {
              setStatusText(data.text)
            }

            if (currentEvent === "token" && data.text) {
              assembled += data.text
              setStatusText(null)
              const snapshot = assembled
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        blocks: [{ type: "text", text: snapshot }],
                      }
                    : m
                )
              )
            }

            if (currentEvent === "error") {
              throw new Error(data.message || "Assistant stream error")
            }
          }
        }

        if (!assembled.trim()) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    blocks: [
                      {
                        type: "text",
                        text: "I couldn't put together a reply. Try asking again.",
                      },
                    ],
                  }
                : m
            )
          )
        }
      } catch (error) {
        const messageText =
          error instanceof Error ? error.message : "Assistant request failed"
        toast.error(messageText)
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  blocks: [
                    {
                      type: "text",
                      text: `I hit a snag (${messageText}). Try again in a moment.`,
                    },
                  ],
                }
              : m
          )
        )
      } finally {
        setPending(false)
        setStatusText(null)
      }
    },
    [pending]
  )

  return (
    <div className="mx-auto flex h-[calc(100vh-7.5rem)] max-w-3xl flex-col">
      <PageHeader
        title="AI Assistant"
        description="Live store data, web research, and draft actions — streamed as they come."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearChat}
            disabled={pending}
          >
            <Trash2 data-icon="inline-start" />
            Clear chat
          </Button>
        }
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">AGLUXE AI</p>
            <p className="text-xs text-muted-foreground">
              DeepSeek · Store data · Web research
            </p>
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-4 px-4 py-5">
            {messages.map((message) => (
              <ChatRow key={message.id} message={message} />
            ))}
            {pending && statusText && (
              <div className="self-start rounded-2xl rounded-bl-md border border-violet-200/70 bg-violet-50 px-3.5 py-2.5 text-sm text-muted-foreground dark:border-violet-500/25 dark:bg-violet-500/10">
                {statusText}
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        <div className="border-t border-border p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                disabled={pending}
                onClick={() => void appendExchange(question)}
                className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              void appendExchange(draft)
            }}
          >
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about your store or the market…"
              className="flex-1"
              disabled={pending}
            />
            <Button type="submit" disabled={pending || !draft.trim()}>
              <Send data-icon="inline-start" />
              Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

function ChatRow({ message }: { message: AiChatMessage }) {
  const isUser = message.role === "user"
  const text = textFromBlocks(message.blocks)
  if (!isUser && !text.trim() && message.id !== "welcome") {
    return null
  }

  return (
    <div
      className={cn(
        "flex max-w-[90%] flex-col gap-1",
        isUser ? "self-end items-end" : "self-start items-start"
      )}
    >
      {!isUser && (
        <span className="text-[10px] font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300">
          Assistant
        </span>
      )}
      <div
        className={cn(
          "space-y-2 rounded-2xl px-3.5 py-2.5 text-sm shadow-sm whitespace-pre-wrap",
          isUser
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md border border-violet-200/70 bg-violet-50 text-foreground dark:border-violet-500/25 dark:bg-violet-500/10"
        )}
      >
        {message.blocks.map((block, index) => (
          <BlockView
            key={`${message.id}-${index}`}
            block={block}
            inverted={isUser}
          />
        ))}
      </div>
      <span className="px-1 text-[10px] text-muted-foreground">
        {message.id === "welcome" ? "Just now" : formatTime(message.createdAt)}
      </span>
    </div>
  )
}

function BlockView({
  block,
  inverted,
}: {
  block: AiChatBlock
  inverted?: boolean
}) {
  if (block.type === "text") {
    return <p className="leading-relaxed">{block.text}</p>
  }

  if (block.type === "stat") {
    return (
      <div
        className={cn(
          "rounded-xl px-3 py-2.5",
          inverted
            ? "bg-primary-foreground/15"
            : "bg-background/80 dark:bg-background/40"
        )}
      >
        <p
          className={cn(
            "text-xl font-semibold tracking-tight",
            inverted ? "text-primary-foreground" : "text-foreground"
          )}
        >
          {block.value}
        </p>
        <p
          className={cn(
            "text-xs font-medium",
            inverted ? "text-primary-foreground/80" : "text-muted-foreground"
          )}
        >
          {block.label}
        </p>
        {block.hint && (
          <p
            className={cn(
              "mt-0.5 text-[11px]",
              inverted
                ? "text-primary-foreground/70"
                : "text-emerald-600 dark:text-emerald-400"
            )}
          >
            {block.hint}
          </p>
        )}
      </div>
    )
  }

  return (
    <ul
      className={cn(
        "space-y-1.5 rounded-xl px-3 py-2",
        inverted
          ? "bg-primary-foreground/15"
          : "bg-background/80 dark:bg-background/40"
      )}
    >
      {block.items.map((item) => (
        <li
          key={item.name}
          className="flex items-baseline justify-between gap-3 border-b border-border/40 py-1.5 last:border-0 last:pb-0"
        >
          <span className="font-medium">{item.name}</span>
          <span
            className={cn(
              "shrink-0 text-xs",
              inverted ? "text-primary-foreground/75" : "text-muted-foreground"
            )}
          >
            {item.meta}
          </span>
        </li>
      ))}
    </ul>
  )
}

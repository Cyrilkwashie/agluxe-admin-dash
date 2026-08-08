"use client"

import { useEffect, useRef, useState } from "react"
import { Send, Sparkles } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  type AiChatBlock,
  type AiChatMessage,
  aiAssistantHistory,
  aiSuggestedQuestions,
} from "@/lib/mock-data"
import { formatTime } from "@/lib/format"
import { cn } from "@/lib/utils"

function cloneHistory(): AiChatMessage[] {
  return structuredClone(aiAssistantHistory)
}

function cannedReply(question: string): AiChatBlock[] {
  const q = question.toLowerCase()

  if (q.includes("sell") || q.includes("revenue") || q.includes("today")) {
    return [
      { type: "text", text: "Here's a quick snapshot of today's sales:" },
      {
        type: "stat",
        label: "Today's revenue",
        value: "$6,840",
        hint: "+18% vs yesterday",
      },
      {
        type: "text",
        text: "12 orders completed so far — WhatsApp accounts for about 42% of volume.",
      },
    ]
  }

  if (q.includes("best seller") || q.includes("best sellers")) {
    return [
      { type: "text", text: "Your top performers this month:" },
      {
        type: "product_list",
        items: [
          { name: "Aurora Diamond Pendant", meta: "24 units · $59,520" },
          { name: "Bridal Glow Set", meta: "11 units · $31,790" },
          { name: "Celeste Sapphire Ring", meta: "15 units · $28,350" },
        ],
      },
    ]
  }

  if (q.includes("restock") || q.includes("stock")) {
    return [
      {
        type: "text",
        text: "These items are at or below their low-stock threshold:",
      },
      {
        type: "product_list",
        items: [
          { name: "Celeste Sapphire Ring", meta: "3 left · threshold 5" },
          { name: "Noir Gold Bracelet", meta: "2 left · threshold 4" },
          { name: "Midnight Tennis Bracelet", meta: "4 left · threshold 5" },
          { name: "Solstice Emerald Studs", meta: "Out of stock" },
        ],
      },
    ]
  }

  if (q.includes("customer")) {
    return [
      { type: "text", text: "By lifetime spend, your top customers are:" },
      {
        type: "product_list",
        items: [
          { name: "Sofia Alvarez", meta: "8 orders · $12,450" },
          { name: "Amelia Chen", meta: "6 orders · $8,420" },
          { name: "Priya Nair", meta: "5 orders · $5,670" },
        ],
      },
    ]
  }

  return [
    {
      type: "text",
      text: "I can help with sales, inventory, customers, and catalog questions. Try one of the suggested prompts, or ask in your own words.",
    },
    {
      type: "stat",
      label: "Open conversations",
      value: "5",
      hint: "2 need human attention",
    },
  ]
}

export function AiAssistantChat() {
  const [messages, setMessages] = useState<AiChatMessage[]>(cloneHistory)
  const [draft, setDraft] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  function appendExchange(question: string) {
    const text = question.trim()
    if (!text) return
    const now = Date.now()
    const userMessage: AiChatMessage = {
      id: `user-${now}`,
      role: "user",
      createdAt: new Date(now).toISOString(),
      blocks: [{ type: "text", text }],
    }
    const assistantMessage: AiChatMessage = {
      id: `assistant-${now}`,
      role: "assistant",
      createdAt: new Date(now + 1).toISOString(),
      blocks: cannedReply(text),
    }
    setMessages((prev) => [...prev, userMessage, assistantMessage])
    setDraft("")
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-7.5rem)] max-w-3xl flex-col">
      <PageHeader
        title="AI Assistant"
        description="Ask about sales, stock, and customers — answers stay on this device."
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">AGLUXE AI</p>
            <p className="text-xs text-muted-foreground">Business copilot</p>
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-4 px-4 py-5">
            {messages.map((message) => (
              <ChatRow key={message.id} message={message} />
            ))}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        <div className="border-t border-border p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {aiSuggestedQuestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => appendExchange(question)}
                className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                {question}
              </button>
            ))}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              appendExchange(draft)
            }}
          >
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about your store…"
              className="flex-1"
            />
            <Button type="submit" disabled={!draft.trim()}>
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
          "space-y-2 rounded-2xl px-3.5 py-2.5 text-sm shadow-sm",
          isUser
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md border border-violet-200/70 bg-violet-50 text-foreground dark:border-violet-500/25 dark:bg-violet-500/10"
        )}
      >
        {message.blocks.map((block, index) => (
          <BlockView key={`${message.id}-${index}`} block={block} inverted={isUser} />
        ))}
      </div>
      <span className="px-1 text-[10px] text-muted-foreground">
        {formatTime(message.createdAt)}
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
              inverted ? "text-primary-foreground/70" : "text-emerald-600 dark:text-emerald-400"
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

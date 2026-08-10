"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ArrowLeft, Send } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"

import { EmptyState, PageHeader, ProductThumb } from "@/components/shared/page-header"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  handBackConversation,
  takeOverConversation,
} from "@/lib/db/mutations"
import { fetchConversations } from "@/lib/db/queries"
import { formatCurrency, formatTime, initials } from "@/lib/format"
import { createClient } from "@/lib/supabase/client"
import type { ChatMessage, Conversation } from "@/lib/types"
import { cn } from "@/lib/utils"

type InboxFilter =
  | "all"
  | "unread"
  | "ai"
  | "human"
  | "orders"

const FILTERS: { value: InboxFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "ai", label: "AI active" },
  { value: "human", label: "Human active" },
  { value: "orders", label: "Orders pending" },
]

function relativeOrTime(iso: string) {
  const date = new Date(iso)
  const diffMs = Date.now() - date.getTime()
  if (diffMs < 1000 * 60 * 60 * 24) {
    return formatDistanceToNow(date, { addSuffix: true })
  }
  return formatTime(iso)
}

function matchesFilter(conversation: Conversation, filter: InboxFilter) {
  switch (filter) {
    case "unread":
      return conversation.unread > 0
    case "ai":
      return conversation.handler === "AI"
    case "human":
      return conversation.handler === "HUMAN"
    case "orders":
      return conversation.hasPendingOrder
    default:
      return true
  }
}

export function ConversationsInbox() {
  const [items, setItems] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<InboxFilter>("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (opts?: { quiet?: boolean }) => {
    try {
      if (!opts?.quiet) setLoading(true)
      const rows = await fetchConversations()
      setItems(rows)
    } catch {
      toast.error("Failed to load conversations")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel("agluxe-conversations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        () => {
          void load({ quiet: true })
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "conversations" },
        () => {
          void load({ quiet: true })
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [load])

  const filtered = useMemo(
    () => items.filter((c) => matchesFilter(c, filter)),
    [items, filter]
  )

  const selected = items.find((c) => c.id === selectedId) ?? null
  const showThread = Boolean(selectedId)

  function selectConversation(id: string) {
    setSelectedId(id)
    setDraft("")
    setItems((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c))
    )
  }

  function clearSelection() {
    setSelectedId(null)
    setDraft("")
  }

  async function takeOver(id: string) {
    setBusy(true)
    try {
      await takeOverConversation(id)
      toast.success("You took over this conversation")
      await load({ quiet: true })
    } catch {
      toast.error("Could not take over conversation")
    } finally {
      setBusy(false)
    }
  }

  async function handBack(id: string) {
    setBusy(true)
    try {
      await handBackConversation(id)
      toast.success("Handed back to AI")
      await load({ quiet: true })
    } catch {
      toast.error("Could not hand back conversation")
    } finally {
      setBusy(false)
    }
  }

  async function sendMessage() {
    if (!selected || selected.handler !== "HUMAN") return
    const text = draft.trim()
    if (!text) return
    setBusy(true)
    try {
      const response = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: selected.id,
          content: text,
        }),
      })
      const data = (await response.json()) as { error?: string }
      if (!response.ok) {
        throw new Error(data.error || "Failed to send message")
      }
      setDraft("")
      await load({ quiet: true })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send message"
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-7.5rem)] flex-col">
      <PageHeader
        title="Conversations"
        description="WhatsApp inbox — take over AI chats and reply as your team."
      />

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
        {/* List pane */}
        <div
          className={cn(
            "flex w-full shrink-0 flex-col border-border md:w-[340px] md:border-r",
            showThread ? "hidden md:flex" : "flex"
          )}
        >
          <div className="border-b border-border p-3">
            <Tabs
              value={filter}
              onValueChange={(value) => setFilter(value as InboxFilter)}
            >
              <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
                {FILTERS.map((item) => (
                  <TabsTrigger
                    key={item.value}
                    value={item.value}
                    className="px-2.5 text-xs"
                  >
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <ScrollArea className="min-h-0 flex-1">
            {loading ? (
              <p className="p-4 text-sm text-muted-foreground">Loading…</p>
            ) : filtered.length === 0 ? (
              <EmptyState
                title="No conversations"
                description="Nothing matches this filter."
              />
            ) : (
              <ul className="divide-y divide-border">
                {filtered.map((conversation) => {
                  const active = conversation.id === selectedId
                  return (
                    <li key={conversation.id}>
                      <button
                        type="button"
                        onClick={() => selectConversation(conversation.id)}
                        className={cn(
                          "flex w-full gap-3 px-3 py-3 text-left transition-colors hover:bg-muted/60",
                          active && "bg-primary/5"
                        )}
                      >
                        <Avatar size="default" className="mt-0.5">
                          <AvatarFallback>
                            {initials(conversation.customerName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-foreground">
                              {conversation.customerName}
                            </span>
                            {conversation.unread > 0 && (
                              <span
                                className="size-2 shrink-0 rounded-full bg-primary"
                                aria-label="Unread"
                              />
                            )}
                            <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">
                              {relativeOrTime(conversation.lastMessageAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {conversation.lastMessage}
                          </p>
                          <div className="mt-1.5">
                            <Badge
                              variant="secondary"
                              className={cn(
                                "h-5 rounded-md px-1.5 text-[10px] font-semibold uppercase tracking-wide",
                                conversation.handler === "AI"
                                  ? "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                                  : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                              )}
                            >
                              {conversation.handler === "AI" ? "AI" : "Human"}
                            </Badge>
                          </div>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </ScrollArea>
        </div>

        {/* Thread pane */}
        <div
          className={cn(
            "min-w-0 flex-1 flex-col",
            showThread ? "flex" : "hidden md:flex"
          )}
        >
          {!selected ? (
            <EmptyState
              title="Select a conversation"
              description="Choose a thread from the inbox to read and reply."
            />
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-border px-3 py-3 sm:px-4">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="md:hidden"
                  onClick={clearSelection}
                  aria-label="Back to inbox"
                >
                  <ArrowLeft />
                </Button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {selected.customerName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {selected.customerPhone}
                  </p>
                </div>
                {selected.handler === "AI" ? (
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => void takeOver(selected.id)}
                  >
                    Take over conversation
                  </Button>
                ) : (
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Badge className="border-transparent bg-sky-500/15 text-sky-700 dark:text-sky-300">
                      Human active
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handBack(selected.id)}
                    >
                      Hand back to AI
                    </Button>
                  </div>
                )}
              </div>

              <ScrollArea className="min-h-0 flex-1">
                <div className="flex flex-col gap-3 px-3 py-4 sm:px-5">
                  {selected.messages.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                  ))}
                </div>
              </ScrollArea>

              <div className="border-t border-border p-3 sm:px-4">
                {selected.handler !== "HUMAN" && (
                  <p className="mb-2 text-xs text-muted-foreground">
                    Take over this conversation to reply as your team.
                  </p>
                )}
                <form
                  className="flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault()
                    void sendMessage()
                  }}
                >
                  <Input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={
                      selected.handler === "HUMAN"
                        ? "Type a reply…"
                        : "Composer locked while AI is handling"
                    }
                    disabled={selected.handler !== "HUMAN" || busy}
                    className="flex-1"
                  />
                  <Button
                    type="submit"
                    size="default"
                    disabled={
                      selected.handler !== "HUMAN" || !draft.trim() || busy
                    }
                  >
                    <Send data-icon="inline-start" />
                    Send
                  </Button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.messageType === "SYSTEM" || message.senderType === "SYSTEM") {
    return (
      <div className="flex flex-col items-center gap-0.5 py-1">
        <p className="max-w-[85%] text-center text-[11px] text-muted-foreground">
          {message.content}
        </p>
        <span className="text-[10px] text-muted-foreground/70">
          {formatTime(message.createdAt)}
        </span>
      </div>
    )
  }

  if (message.messageType === "PRODUCT_CARD" && message.productCard) {
    const card = message.productCard
    const isAi = message.senderType === "AI"
    return (
      <div className="flex max-w-[85%] flex-col items-start gap-1 self-start">
        {isAi && (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300">
            AI
          </span>
        )}
        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-border bg-background shadow-sm",
            isAi && "border-violet-200/80 dark:border-violet-500/30"
          )}
        >
          <div className="flex items-center gap-3 p-3">
            <ProductThumb name={card.name} color={card.imageColor} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {card.name}
              </p>
              <p className="text-sm font-semibold text-primary">
                {formatCurrency(card.price)}
              </p>
            </div>
          </div>
        </div>
        <span className="px-1 text-[10px] text-muted-foreground">
          {formatTime(message.createdAt)}
        </span>
      </div>
    )
  }

  const sender = message.senderType

  if (sender === "ADMIN") {
    return (
      <div className="flex max-w-[80%] flex-col items-end gap-1 self-end">
        <div className="rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground shadow-sm">
          {message.content}
        </div>
        <span className="px-1 text-[10px] text-muted-foreground">
          {formatTime(message.createdAt)}
        </span>
      </div>
    )
  }

  if (sender === "AI") {
    return (
      <div className="flex max-w-[80%] flex-col items-start gap-1 self-start">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300">
          AI
        </span>
        <div className="rounded-2xl rounded-bl-md bg-violet-100 px-3.5 py-2 text-sm text-violet-950 shadow-sm dark:bg-violet-500/20 dark:text-violet-50">
          {message.content}
        </div>
        <span className="px-1 text-[10px] text-muted-foreground">
          {formatTime(message.createdAt)}
        </span>
      </div>
    )
  }

  return (
    <div className="flex max-w-[80%] flex-col items-start gap-1 self-start">
      <div className="rounded-2xl rounded-bl-md border border-border bg-muted/70 px-3.5 py-2 text-sm text-foreground shadow-sm dark:bg-muted/40">
        {message.content}
      </div>
      <span className="px-1 text-[10px] text-muted-foreground">
        {formatTime(message.createdAt)}
      </span>
    </div>
  )
}

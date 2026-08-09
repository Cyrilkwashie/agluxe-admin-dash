"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { formatDistanceToNow } from "date-fns"
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  MessageSquare,
  ShoppingBag,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDashboardRealtime } from "@/hooks/use-dashboard-realtime"
import { fetchNotifications } from "@/lib/db/queries"
import { markNotificationsRead } from "@/lib/db/mutations"
import type { NotificationItem } from "@/lib/types"
import { cn } from "@/lib/utils"

const typeIcon = {
  NEW_ORDER: ShoppingBag,
  LOW_STOCK: AlertTriangle,
  NEW_MESSAGE: MessageSquare,
  default: Bell,
}

export function NotificationsDropdown() {
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const data = await fetchNotifications()
      setItems(data)
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useDashboardRealtime({
    onNotification: () => {
      void load()
    },
    onNewOrder: () => {
      void load()
    },
    onProductChange: () => {
      void load()
    },
  })

  const unreadCount = useMemo(
    () => items.filter((n) => n.unread).length,
    [items]
  )

  async function markAllRead() {
    await markNotificationsRead()
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  async function markOneRead(id: string) {
    await markNotificationsRead([id])
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative size-8 text-muted-foreground"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">
            {unreadCount}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[360px] p-0">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between gap-2 px-3 py-2.5 font-normal">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                Notifications
              </span>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="rounded-full text-[10px]">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              disabled={unreadCount === 0}
              onClick={(event) => {
                event.preventDefault()
                void markAllRead()
              }}
            >
              <CheckCheck className="size-3.5" />
              Mark all as read
            </Button>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="m-0" />
        <div className="max-h-80 overflow-y-auto py-1" role="list">
          {loading ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              Loading…
            </p>
          ) : items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              You&apos;re all caught up.
            </p>
          ) : (
            items.map((notification) => {
              const Icon =
                typeIcon[notification.type as keyof typeof typeIcon] ??
                typeIcon.default
              return (
                <button
                  key={notification.id}
                  type="button"
                  role="listitem"
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none",
                    notification.unread && "bg-primary/5"
                  )}
                  onClick={() => void markOneRead(notification.id)}
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="truncate text-sm font-medium">
                        {notification.title}
                      </span>
                      {notification.unread && (
                        <span
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                          aria-label="Unread"
                        />
                      )}
                    </div>
                    <span className="line-clamp-2 text-xs text-muted-foreground">
                      {notification.description}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

"use client"

import { useMemo, useState } from "react"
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
import { mockNotifications, type NotificationItem } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

type LocalNotification = NotificationItem & {
  createdAt: string
  type: "order" | "stock" | "message"
}

const seeded: LocalNotification[] = mockNotifications.map((n, index) => {
  const type: LocalNotification["type"] =
    n.title.toLowerCase().includes("stock")
      ? "stock"
      : n.title.toLowerCase().includes("order") ||
          n.title.toLowerCase().includes("shipment")
        ? "order"
        : "message"

  const minutesAgo = [12, 60, 180, 60 * 26][index] ?? 120
  return {
    ...n,
    type,
    createdAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
  }
})

const typeIcon = {
  order: ShoppingBag,
  stock: AlertTriangle,
  message: MessageSquare,
}

export function NotificationsDropdown() {
  const [items, setItems] = useState<LocalNotification[]>(seeded)

  const unreadCount = useMemo(
    () => items.filter((n) => n.unread).length,
    [items]
  )

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  function markOneRead(id: string) {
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
            className="relative text-muted-foreground"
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
                markAllRead()
              }}
            >
              <CheckCheck className="size-3.5" />
              Mark all as read
            </Button>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="m-0" />
        <div className="max-h-80 overflow-y-auto py-1" role="list">
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              You&apos;re all caught up.
            </p>
          ) : (
            items.map((notification) => {
              const Icon = typeIcon[notification.type]
              return (
                <button
                  key={notification.id}
                  type="button"
                  role="listitem"
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none",
                    notification.unread && "bg-primary/5"
                  )}
                  onClick={() => markOneRead(notification.id)}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                      notification.type === "stock" &&
                        "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                      notification.type === "order" &&
                        "bg-primary/15 text-primary",
                      notification.type === "message" &&
                        "bg-sky-500/15 text-sky-700 dark:text-sky-400"
                    )}
                  >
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

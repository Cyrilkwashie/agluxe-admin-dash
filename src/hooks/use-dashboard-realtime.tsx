"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react"
import { toast } from "sonner"

import { createClient } from "@/lib/supabase/client"

export type RealtimeHandlers = {
  onNewOrder?: (payload: {
    id: string
    order_number: string
    total: number
  }) => void
  onProductChange?: () => void
  onNotification?: () => void
  onLowStockHint?: (name: string, qty: number) => void
}

type Listener = RealtimeHandlers

type RealtimeContextValue = {
  subscribe: (listener: Listener) => () => void
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null)

export function DashboardRealtimeProvider({
  children,
}: {
  children: ReactNode
}) {
  const listenersRef = useRef(new Set<Listener>())

  const subscribe = useCallback((listener: Listener) => {
    listenersRef.current.add(listener)
    return () => {
      listenersRef.current.delete(listener)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const supabase = createClient()
    const channelName = `agluxe-dashboard-${crypto.randomUUID()}`

    const emit = (fn: (listener: Listener) => void) => {
      listenersRef.current.forEach((listener) => {
        try {
          fn(listener)
        } catch {
          // Ignore listener errors so one bad handler doesn't break realtime.
        }
      })
    }

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          if (cancelled) return
          const row = payload.new as {
            id: string
            order_number: string
            total: number
          }
          toast.success(`New order ${row.order_number}`, {
            description: `Total $${Number(row.total).toFixed(0)}`,
          })
          emit((l) => l.onNewOrder?.(row))
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        (payload) => {
          if (cancelled) return
          emit((l) => l.onProductChange?.())
          if (payload.eventType === "UPDATE") {
            const next = payload.new as {
              name: string
              stock_quantity: number
              low_stock_threshold: number
            }
            const prev = payload.old as {
              stock_quantity?: number
              low_stock_threshold?: number
            }
            if (
              next.stock_quantity <= next.low_stock_threshold &&
              (prev.stock_quantity ?? Infinity) >
                (prev.low_stock_threshold ?? 0)
            ) {
              toast.warning("Low stock alert", {
                description: `${next.name} has only ${next.stock_quantity} left.`,
              })
              emit((l) =>
                l.onLowStockHint?.(next.name, next.stock_quantity)
              )
            }
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        () => {
          if (cancelled) return
          emit((l) => l.onNotification?.())
        }
      )
      .subscribe()

    return () => {
      cancelled = true
      void supabase.removeChannel(channel)
    }
  }, [])

  return (
    <RealtimeContext.Provider value={{ subscribe }}>
      {children}
    </RealtimeContext.Provider>
  )
}

/** Register live dashboard callbacks. Safe to call from many components. */
export function useDashboardRealtime(handlers: RealtimeHandlers) {
  const ctx = useContext(RealtimeContext)
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers

  useEffect(() => {
    if (!ctx) return
    return ctx.subscribe({
      onNewOrder: (payload) => handlersRef.current.onNewOrder?.(payload),
      onProductChange: () => handlersRef.current.onProductChange?.(),
      onNotification: () => handlersRef.current.onNotification?.(),
      onLowStockHint: (name, qty) =>
        handlersRef.current.onLowStockHint?.(name, qty),
    })
  }, [ctx])
}

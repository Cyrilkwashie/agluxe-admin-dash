import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import type {
  OrderSource,
  OrderStatus,
  PaymentStatus,
  ProductStatus,
} from "@/lib/mock-data"
import { sentenceCaseStatus } from "@/lib/format"
import { cn } from "@/lib/utils"

type StatusTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "violet"
  | "neutral"
  | "pink"
  | "whatsapp"
  | "orange"

const toneClass: Record<StatusTone, string> = {
  success:
    "border-transparent bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  warning:
    "border-transparent bg-amber-500/15 text-amber-700 dark:text-amber-400",
  danger: "border-transparent bg-rose-500/15 text-rose-700 dark:text-rose-400",
  info: "border-transparent bg-sky-500/15 text-sky-700 dark:text-sky-400",
  violet:
    "border-transparent bg-violet-500/15 text-violet-700 dark:text-violet-400",
  neutral:
    "border-transparent bg-zinc-500/15 text-zinc-600 dark:text-zinc-400",
  pink: "border-transparent bg-pink-500/15 text-pink-700 dark:text-pink-400",
  whatsapp:
    "border-transparent bg-[#25D366]/15 text-[#128C7E] dark:text-[#25D366]",
  orange:
    "border-transparent bg-orange-500/15 text-orange-700 dark:text-orange-400",
}

const productTone: Record<ProductStatus, StatusTone> = {
  ACTIVE: "success",
  DRAFT: "neutral",
  OUT_OF_STOCK: "warning",
  ARCHIVED: "neutral",
}

const orderTone: Record<OrderStatus, StatusTone> = {
  PENDING: "warning",
  CONFIRMED: "info",
  PROCESSING: "violet",
  READY: "info",
  DISPATCHED: "info",
  DELIVERED: "success",
  CANCELLED: "neutral",
  REFUNDED: "danger",
}

const paymentTone: Record<PaymentStatus, StatusTone> = {
  PENDING: "warning",
  PAID: "success",
  FAILED: "danger",
  REFUNDED: "neutral",
  PARTIALLY_PAID: "orange",
}

const sourceTone: Record<OrderSource, StatusTone> = {
  WHATSAPP: "whatsapp",
  WEBSITE: "violet",
  INSTAGRAM: "pink",
  WALK_IN: "warning",
  MANUAL: "neutral",
}

export type StatusBadgeProps = {
  children: ReactNode
  tone?: StatusTone
  className?: string
}

/** Shared status pill — use helpers below for domain-specific statuses. */
export function StatusBadge({
  children,
  tone = "neutral",
  className,
}: StatusBadgeProps) {
  return (
    <Badge
      className={cn(
        "h-5 rounded-full px-1.5 text-[10px] font-medium capitalize",
        toneClass[tone],
        className
      )}
    >
      {children}
    </Badge>
  )
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <StatusBadge tone={productTone[status]}>
      {sentenceCaseStatus(status)}
    </StatusBadge>
  )
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <StatusBadge tone={orderTone[status]}>
      {sentenceCaseStatus(status)}
    </StatusBadge>
  )
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <StatusBadge tone={paymentTone[status]}>
      {sentenceCaseStatus(status)}
    </StatusBadge>
  )
}

export function SourceBadge({ source }: { source: OrderSource }) {
  return (
    <StatusBadge tone={sourceTone[source]}>
      {sentenceCaseStatus(source)}
    </StatusBadge>
  )
}

export function LowStockBadge() {
  return <StatusBadge tone="warning">Low stock</StatusBadge>
}

export function MovementTypeBadge({ type }: { type: string }) {
  const tone: StatusTone =
    type === "PURCHASE" || type === "RETURN"
      ? "success"
      : type === "SALE"
        ? "violet"
        : type === "DAMAGE"
          ? "danger"
          : "neutral"
  return <StatusBadge tone={tone}>{sentenceCaseStatus(type)}</StatusBadge>
}

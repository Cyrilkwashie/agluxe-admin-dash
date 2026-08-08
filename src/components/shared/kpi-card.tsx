"use client"

import type { ReactNode } from "react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { motion } from "framer-motion"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatNumber, formatPercent, trendClass } from "@/lib/format"
import { cn } from "@/lib/utils"

export function KpiCard({
  title,
  value,
  change,
  invertTrend,
  format = "number",
  className,
  index = 0,
}: {
  title: string
  value: number
  change: number
  invertTrend?: boolean
  format?: "number" | "currency"
  className?: string
  index?: number
}) {
  const positiveIsGood = !invertTrend
  const isUp = change >= 0
  const good = positiveIsGood ? isUp : !isUp
  const display =
    format === "currency"
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        }).format(value)
      : formatNumber(value)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: "easeOut" }}
      className={className}
    >
      <Card
        size="sm"
        className="rounded-xl shadow-[var(--shadow-card)] ring-border/60"
      >
        <CardHeader className="pb-1">
          <CardDescription className="text-xs">{title}</CardDescription>
          <CardTitle className="text-xl font-semibold tracking-tight tabular-nums">
            {display}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
              good
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
            )}
            aria-label={`${formatPercent(change)} versus yesterday`}
          >
            {isUp ? (
              <ArrowUpRight className="size-3" aria-hidden />
            ) : (
              <ArrowDownRight className="size-3" aria-hidden />
            )}
            <span className={trendClass(change)}>{formatPercent(change)}</span>
            <span className="text-muted-foreground">vs yesterday</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function KpiCardSkeleton() {
  return (
    <Card
      size="sm"
      className="rounded-xl shadow-[var(--shadow-card)] ring-border/60"
    >
      <CardHeader className="pb-1">
        <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        <div className="mt-1.5 h-6 w-24 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="h-4 w-28 animate-pulse rounded-full bg-muted" />
      </CardContent>
    </Card>
  )
}

export function Panel({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <Card
      size="sm"
      className={cn(
        "rounded-xl shadow-[var(--shadow-card)] ring-border/60",
        className
      )}
    >
      {children}
    </Card>
  )
}

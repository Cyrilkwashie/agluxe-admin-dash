"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"

import { Panel } from "@/components/shared/kpi-card"
import {
  CardGridSkeleton,
  ChartSkeleton,
  FadeIn,
} from "@/components/shared/motion"
import { PageHeader } from "@/components/shared/page-header"
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fetchAnalytics } from "@/lib/db/queries"
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  trendClass,
} from "@/lib/format"
import type { SellerRow } from "@/lib/types"
import { cn } from "@/lib/utils"

const CHART_AXIS = "#94A3B8"
const PRIMARY = "#6D3FE0"

type AnalyticsData = Awaited<ReturnType<typeof fetchAnalytics>>
type RangeKey = keyof AnalyticsData["analyticsRevenue"]

const rangeLabels: Record<RangeKey, string> = {
  today: "Today",
  week: "Week",
  month: "Month",
  year: "Year",
}

// Recharts tooltip props vary by chart type; keep this loosely typed.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function currencyTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-medium text-foreground">
        {label ?? payload[0]?.name ?? "Revenue"}
      </p>
      <p className="text-muted-foreground">
        {formatCurrency(Number(payload[0]?.value ?? 0))}
      </p>
    </div>
  )
}

function SellerList({
  title,
  description,
  rows,
  emptyHint,
}: {
  title: string
  description: string
  rows: SellerRow[]
  emptyHint: string
}) {
  return (
    <Panel>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {emptyHint}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((row, index) => (
              <li key={row.id}>
                <Link
                  href={`/products`}
                  className="flex items-center gap-3 py-3 transition-colors hover:bg-muted/40"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {row.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatNumber(row.units)} units
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-medium text-foreground">
                    {formatCurrency(row.revenue)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Panel>
  )
}

export function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState<RangeKey>("week")

  const load = useCallback(async () => {
    try {
      const analytics = await fetchAnalytics()
      setData(analytics)
    } catch {
      toast.error("Failed to load analytics")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const chartData = data?.analyticsRevenue[range] ?? []
  const analyticsStats = data?.analyticsStats
  const bestSellers = data?.bestSellers ?? []
  const worstSellers = data?.worstSellers ?? []
  const channelBreakdown = data?.channelBreakdown ?? []
  const aovUp = (analyticsStats?.aovChange ?? 0) >= 0

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <PageHeader
        title="Analytics"
        description="Revenue, conversion, and product performance."
        actions={
          <Tabs
            value={range}
            onValueChange={(value) => setRange(value as RangeKey)}
          >
            <TabsList>
              {(Object.keys(rangeLabels) as RangeKey[]).map((key) => (
                <TabsTrigger key={key} value={key}>
                  {rangeLabels[key]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        }
      />

      {loading || !analyticsStats ? (
        <div className="space-y-4">
          <CardGridSkeleton count={3} className="sm:grid-cols-3 xl:grid-cols-3" />
          <ChartSkeleton />
          <div className="grid gap-4 lg:grid-cols-5">
            <ChartSkeleton className="lg:col-span-3" />
            <ChartSkeleton className="lg:col-span-2" />
          </div>
        </div>
      ) : (
        <FadeIn className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Panel>
              <CardHeader className="pb-2">
                <CardDescription>Average order value</CardDescription>
                <CardTitle className="text-xl font-semibold tracking-tight">
                  {formatCurrency(analyticsStats.averageOrderValue)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                    aovUp
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                  )}
                >
                  {aovUp ? (
                    <ArrowUpRight className="size-3.5" />
                  ) : (
                    <ArrowDownRight className="size-3.5" />
                  )}
                  <span className={trendClass(analyticsStats.aovChange)}>
                    {formatPercent(analyticsStats.aovChange)}
                  </span>
                  <span className="text-muted-foreground">vs prior period</span>
                </div>
              </CardContent>
            </Panel>

            <Panel>
              <CardHeader className="pb-2">
                <CardDescription>Conversion rate</CardDescription>
                <CardTitle className="text-xl font-semibold tracking-tight">
                  {analyticsStats.conversionRate.toFixed(1)}%
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Checkout completions over store visits
                </p>
              </CardContent>
            </Panel>

            <Panel>
              <CardHeader className="pb-2">
                <CardDescription>Period revenue</CardDescription>
                <CardTitle className="text-xl font-semibold tracking-tight">
                  {formatCurrency(
                    chartData.reduce((sum, point) => sum + point.revenue, 0)
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Summed from {rangeLabels[range].toLowerCase()} series
                </p>
              </CardContent>
            </Panel>
          </div>

          <FadeIn delay={0.08}>
            <Panel>
              <CardHeader>
                <CardTitle>Revenue trend</CardTitle>
                <CardDescription>
                  {rangeLabels[range]} performance over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient
                          id="revenueFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor={PRIMARY}
                            stopOpacity={0.28}
                          />
                          <stop
                            offset="100%"
                            stopColor={PRIMARY}
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#CBD5E1"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: CHART_AXIS, fontSize: 12 }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: CHART_AXIS, fontSize: 12 }}
                        tickFormatter={(v) =>
                          v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`
                        }
                        width={44}
                      />
                      <Tooltip content={currencyTooltip} />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke={PRIMARY}
                        strokeWidth={2.5}
                        fill="url(#revenueFill)"
                        activeDot={{ r: 5, fill: PRIMARY }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Panel>
          </FadeIn>

          <div className="grid gap-4 lg:grid-cols-5">
            <div className="grid gap-4 lg:col-span-3 lg:grid-cols-2">
              <SellerList
                title="Best sellers"
                description="Top products by revenue"
                rows={bestSellers}
                emptyHint="No best sellers yet"
              />
              <SellerList
                title="Worst sellers"
                description="Lowest traction products"
                rows={worstSellers}
                emptyHint="No underperformers flagged"
              />
            </div>

            <FadeIn delay={0.1} className="lg:col-span-2">
              <Panel>
                <CardHeader>
                  <CardTitle>Channel breakdown</CardTitle>
                  <CardDescription>Share of orders by source</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={channelBreakdown}
                          dataKey="value"
                          nameKey="channel"
                          innerRadius={62}
                          outerRadius={88}
                          paddingAngle={3}
                          strokeWidth={0}
                        >
                          {channelBreakdown.map((entry) => (
                            <Cell key={entry.channel} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload?.length) return null
                            const item = payload[0]
                            return (
                              <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
                                <p className="mb-1 font-medium text-foreground">
                                  {item.name}
                                </p>
                                <p className="text-muted-foreground">
                                  {item.value}%
                                </p>
                              </div>
                            )
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="mt-2 space-y-2">
                    {channelBreakdown.map((item) => (
                      <li
                        key={item.channel}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.fill }}
                          />
                          {item.channel}
                        </span>
                        <span className="font-medium text-foreground">
                          {item.value}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Panel>
            </FadeIn>
          </div>
        </FadeIn>
      )}
    </div>
  )
}

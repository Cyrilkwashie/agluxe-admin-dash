"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  MessageCircle,
  Star,
  TrendingUp,
  Users,
} from "lucide-react"
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"

import { KpiCard, Panel } from "@/components/shared/kpi-card"
import {
  CardGridSkeleton,
  ChartSkeleton,
  FadeIn,
  TableSkeleton,
} from "@/components/shared/motion"
import { PageHeader, ProductThumb } from "@/components/shared/page-header"
import { OrderStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useDashboardRealtime } from "@/hooks/use-dashboard-realtime"
import { fetchOverviewMetrics } from "@/lib/db/queries"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Insight } from "@/lib/types"

const CHART_AXIS = "#94A3B8"
const PRIMARY = "#6D3FE0"

const insightIcons: Record<Insight["icon"], typeof TrendingUp> = {
  trend: TrendingUp,
  star: Star,
  alert: AlertTriangle,
  users: Users,
}

type OverviewData = Awaited<ReturnType<typeof fetchOverviewMetrics>>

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

export function OverviewDashboard() {
  const [data, setData] = useState<OverviewData | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const metrics = await fetchOverviewMetrics()
      setData(metrics)
    } catch {
      toast.error("Failed to load overview")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useDashboardRealtime({
    onNewOrder: () => {
      void load()
    },
    onProductChange: () => {
      void load()
    },
  })

  const overviewKpis = data?.overviewKpis
  const salesLast7Days = data?.salesLast7Days ?? []
  const salesByCategory = data?.salesByCategory ?? []
  const recentOrders = data?.recentOrders ?? []
  const lowStock = data?.lowStockProducts ?? []
  const whatsappWidget = data?.whatsappWidget
  const businessInsights = data?.businessInsights ?? []

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <PageHeader
        title="Overview"
        description="Today's performance across sales, stock, and conversations."
      />

      {loading || !overviewKpis || !whatsappWidget ? (
        <div className="space-y-4">
          <CardGridSkeleton count={4} />
          <div className="grid gap-4 lg:grid-cols-5">
            <ChartSkeleton className="lg:col-span-3" />
            <ChartSkeleton className="lg:col-span-2" />
          </div>
          <TableSkeleton rows={5} cols={3} />
        </div>
      ) : (
        <FadeIn className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Today's revenue"
              value={overviewKpis.revenue.value}
              change={overviewKpis.revenue.change}
              format="currency"
              index={0}
            />
            <KpiCard
              title="Orders"
              value={overviewKpis.orders.value}
              change={overviewKpis.orders.change}
              index={1}
            />
            <KpiCard
              title="Customers"
              value={overviewKpis.customers.value}
              change={overviewKpis.customers.change}
              index={2}
            />
            <KpiCard
              title="Low stock"
              value={overviewKpis.lowStock.value}
              change={overviewKpis.lowStock.change}
              invertTrend
              index={3}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <FadeIn delay={0.08} className="lg:col-span-3">
              <Panel>
                <CardHeader>
                  <CardTitle>Sales last 7 days</CardTitle>
                  <CardDescription>
                    Daily revenue across the week
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[160px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={salesLast7Days} barCategoryGap="28%">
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
                          tickFormatter={(v) => `$${v / 1000}k`}
                          width={40}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(109, 63, 224, 0.06)" }}
                          content={currencyTooltip}
                        />
                        <Bar
                          dataKey="revenue"
                          fill={PRIMARY}
                          radius={[8, 8, 0, 0]}
                          maxBarSize={42}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Panel>
            </FadeIn>

            <FadeIn delay={0.12} className="lg:col-span-2">
              <Panel>
                <CardHeader>
                  <CardTitle>Sales by category</CardTitle>
                  <CardDescription>Revenue share this month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[160px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={salesByCategory}
                          dataKey="revenue"
                          nameKey="category"
                          innerRadius={58}
                          outerRadius={82}
                          paddingAngle={3}
                          strokeWidth={0}
                        >
                          {salesByCategory.map((entry) => (
                            <Cell key={entry.category} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip content={currencyTooltip} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="mt-2 space-y-2">
                    {salesByCategory.map((item) => (
                      <li
                        key={item.category}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.fill }}
                          />
                          {item.category}
                        </span>
                        <span className="font-medium text-foreground">
                          {formatCurrency(item.revenue)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Panel>
            </FadeIn>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>Recent orders</CardTitle>
                  <CardDescription>Latest storefront activity</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/orders" />}
                >
                  View all
                </Button>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="divide-y divide-border">
                  {recentOrders.map((order) => (
                    <li key={order.id}>
                      <Link
                        href={`/orders/${order.id}`}
                        className="flex items-center gap-3 py-3 transition-colors hover:bg-muted/40"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-medium text-foreground">
                              {order.orderNumber}
                            </p>
                            <OrderStatusBadge status={order.status} />
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {order.customerName} · {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-medium text-foreground">
                          {formatCurrency(order.total)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Panel>

            <Panel>
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>Low stock</CardTitle>
                  <CardDescription>
                    Products at or below threshold
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/inventory" />}
                >
                  Inventory
                </Button>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="divide-y divide-border">
                  {lowStock.map((product) => (
                    <li
                      key={product.id}
                      className="flex items-center gap-3 py-3"
                    >
                      <ProductThumb
                        name={product.name}
                        color={product.imageColor}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {product.sku} · threshold {product.lowStockThreshold}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                        {product.stockQuantity} left
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Panel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#128C7E] dark:text-[#25D366]">
                    <MessageCircle className="size-5" />
                  </span>
                  <div className="space-y-1">
                    <CardTitle>WhatsApp inbox</CardTitle>
                    <CardDescription>
                      Live conversations needing attention
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-muted/50 px-4 py-3">
                    <p className="text-xs text-muted-foreground">Active</p>
                    <p className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                      {whatsappWidget.activeConversations}
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-500/10 px-4 py-3">
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                      Needs human
                    </p>
                    <p className="mt-1 text-xl font-semibold tracking-tight text-amber-800 dark:text-amber-300">
                      {whatsappWidget.needsHumanAttention}
                    </p>
                  </div>
                </div>
                <Button
                  className="w-full sm:w-auto"
                  nativeButton={false}
                  render={<Link href="/conversations" />}
                >
                  Open conversations
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </CardContent>
            </Panel>

            <Panel>
              <CardHeader>
                <CardTitle>AI business insights</CardTitle>
                <CardDescription>
                  Suggested observations from recent activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {businessInsights.map((insight) => {
                    const Icon = insightIcons[insight.icon]
                    return (
                      <li
                        key={insight.id}
                        className="flex items-start gap-3 rounded-xl bg-muted/40 px-3 py-2.5"
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="size-4" />
                        </span>
                        <p className="text-sm leading-relaxed text-foreground">
                          {insight.text}
                        </p>
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Panel>
          </div>
        </FadeIn>
      )}
    </div>
  )
}

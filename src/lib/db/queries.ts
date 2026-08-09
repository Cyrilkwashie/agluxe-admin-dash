import { createClient } from "@/lib/supabase/client"
import {
  mapCategory,
  mapConversation,
  mapCustomer,
  mapMovement,
  mapNotification,
  mapOrder,
  mapProduct,
  mapProfile,
} from "@/lib/db/mappers"
import type {
  Category,
  CategorySales,
  ChannelBreakdown,
  Conversation,
  Customer,
  DaySales,
  Insight,
  InventoryMovement,
  NotificationItem,
  Order,
  Product,
  Profile,
  SellerRow,
} from "@/lib/types"
import { CATEGORY_COLORS, CHANNEL_COLORS } from "@/lib/types"
import { formatCurrency } from "@/lib/format"

export async function fetchBusinessSettings() {
  const supabase = createClient()
  const { data } = await supabase.from("business_settings").select("*")
  const map: Record<string, unknown> = {}
  for (const row of data ?? []) {
    map[row.key] = row.value
  }
  return map
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle()

  if (!data) return null
  return mapProfile(data, user.email)
}

export async function fetchCategories(): Promise<Category[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name")
  if (error) throw error
  return (data ?? []).map(mapCategory)
}

export async function fetchProducts(): Promise<Product[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(id, name, slug)")
    .order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []).map(mapProduct)
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(id, name, slug)")
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  return data ? mapProduct(data) : null
}

export async function fetchCustomers(): Promise<Customer[]> {
  const supabase = createClient()
  const [{ data: customers, error }, { data: orders }] = await Promise.all([
    supabase.from("customers").select("*").order("name"),
    supabase.from("orders").select("customer_id, total, created_at, status"),
  ])
  if (error) throw error

  const stats = new Map<
    string,
    { totalOrders: number; totalSpent: number; lastOrderDate: string }
  >()

  for (const order of orders ?? []) {
    if (!order.customer_id) continue
    if (order.status === "CANCELLED" || order.status === "REFUNDED") continue
    const current = stats.get(order.customer_id) ?? {
      totalOrders: 0,
      totalSpent: 0,
      lastOrderDate: order.created_at.slice(0, 10),
    }
    current.totalOrders += 1
    current.totalSpent += Number(order.total)
    if (order.created_at.slice(0, 10) > current.lastOrderDate) {
      current.lastOrderDate = order.created_at.slice(0, 10)
    }
    stats.set(order.customer_id, current)
  }

  return (customers ?? []).map((c) => mapCustomer(c, stats.get(c.id)))
}

export async function fetchCustomerById(id: string): Promise<Customer | null> {
  const customers = await fetchCustomers()
  return customers.find((c) => c.id === id) ?? null
}

export async function fetchOrders(): Promise<Order[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("orders")
    .select(
      "*, customers(id, name, phone, email), order_items(*)"
    )
    .order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []).map(mapOrder)
}

export async function fetchOrderById(id: string): Promise<Order | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("orders")
    .select(
      "*, customers(id, name, phone, email), order_items(*)"
    )
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  return data ? mapOrder(data) : null
}

export async function fetchOrdersByCustomer(
  customerId: string
): Promise<Order[]> {
  const orders = await fetchOrders()
  return orders.filter((o) => o.customerId === customerId)
}

export async function fetchMovements(): Promise<InventoryMovement[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("inventory_movements")
    .select("*, products(name), profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(100)
  if (error) throw error
  return (data ?? []).map(mapMovement)
}

export async function fetchNotifications(): Promise<NotificationItem[]> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(40)
  if (error) throw error
  return (data ?? []).map(mapNotification)
}

export async function fetchConversations(): Promise<Conversation[]> {
  const supabase = createClient()
  const [{ data, error }, { data: pendingOrders }] = await Promise.all([
    supabase
      .from("conversations")
      .select("*, customers(id, name, phone), messages(*)")
      .order("last_message_at", { ascending: false, nullsFirst: false }),
    supabase
      .from("orders")
      .select("customer_id")
      .in("status", ["PENDING", "CONFIRMED"]),
  ])
  if (error) throw error

  const pending = new Set(
    (pendingOrders ?? [])
      .map((o) => o.customer_id)
      .filter((id): id is string => Boolean(id))
  )

  return (data ?? []).map((row) => mapConversation(row, pending))
}

export async function fetchOverviewMetrics() {
  const [orders, products, customers] = await Promise.all([
    fetchOrders(),
    fetchProducts(),
    fetchCustomers(),
  ])

  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)

  const todayOrders = orders.filter((o) => o.createdAt.startsWith(today))
  const yesterdayOrders = orders.filter((o) =>
    o.createdAt.startsWith(yesterday)
  )

  const revenueToday = todayOrders.reduce((sum, o) => sum + o.total, 0)
  const revenueYesterday = yesterdayOrders.reduce((sum, o) => sum + o.total, 0)

  const customersToday = new Set(todayOrders.map((o) => o.customerId)).size
  const customersYesterday = new Set(
    yesterdayOrders.map((o) => o.customerId)
  ).size

  const lowStock = products.filter(
    (p) =>
      p.status !== "ARCHIVED" &&
      p.status !== "DRAFT" &&
      p.stockQuantity <= p.lowStockThreshold
  )

  const pct = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0
    return Number((((current - previous) / previous) * 100).toFixed(1))
  }

  const salesLast7Days: DaySales[] = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = d.toISOString().slice(0, 10)
    const dayOrders = orders.filter((o) => o.createdAt.startsWith(key))
    return {
      date: key,
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
      orders: dayOrders.length,
    }
  })

  const categoryMap = new Map<string, number>()
  for (const order of orders) {
    for (const item of order.items) {
      const product = products.find((p) => p.id === item.productId)
      const cat = product?.category ?? "Other"
      categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + item.total)
    }
  }

  const salesByCategory: CategorySales[] = [...categoryMap.entries()].map(
    ([category, revenue], index) => ({
      category,
      revenue,
      fill: CATEGORY_COLORS[index % CATEGORY_COLORS.length]!,
    })
  )

  const insights: Insight[] = [
    {
      id: "i1",
      text: `Sales are ${pct(revenueToday, revenueYesterday) >= 0 ? "up" : "down"} ${Math.abs(pct(revenueToday, revenueYesterday))}% vs yesterday.`,
      icon: "trend",
    },
    {
      id: "i2",
      text: salesByCategory[0]
        ? `${salesByCategory[0].category} is your top category by revenue.`
        : "Add products and orders to unlock category insights.",
      icon: "star",
    },
    {
      id: "i3",
      text: `${lowStock.length} product${lowStock.length === 1 ? "" : "s"} need restocking.`,
      icon: "alert",
    },
    {
      id: "i4",
      text: customers[0]
        ? `${customers.sort((a, b) => b.totalSpent - a.totalSpent)[0]?.name} is your highest-value customer.`
        : "Customer insights will appear as orders come in.",
      icon: "users",
    },
  ]

  const conversations = await fetchConversations()
  const whatsappWidget = {
    activeConversations: conversations.filter((c) => c.status === "OPEN").length,
    needsHumanAttention: conversations.filter(
      (c) => c.status === "OPEN" && c.handler === "HUMAN"
    ).length,
  }

  return {
    overviewKpis: {
      revenue: {
        value: revenueToday,
        change: pct(revenueToday, revenueYesterday),
      },
      orders: {
        value: todayOrders.length,
        change: pct(todayOrders.length, yesterdayOrders.length),
      },
      customers: {
        value: customersToday,
        change: pct(customersToday, customersYesterday),
      },
      lowStock: {
        value: lowStock.length,
        change: pct(lowStock.length, Math.max(lowStock.length - 1, 0)),
      },
    },
    salesLast7Days,
    salesByCategory,
    recentOrders: orders.slice(0, 5),
    lowStockProducts: lowStock.slice(0, 6),
    businessInsights: insights,
    whatsappWidget,
    products,
    customers,
    orders,
  }
}

export async function fetchAnalytics() {
  const [orders, products] = await Promise.all([fetchOrders(), fetchProducts()])

  const sellerMap = new Map<string, SellerRow>()
  for (const order of orders) {
    if (order.status === "CANCELLED" || order.status === "REFUNDED") continue
    for (const item of order.items) {
      const current = sellerMap.get(item.productId) ?? {
        id: item.productId,
        name: item.productName,
        units: 0,
        revenue: 0,
      }
      current.units += item.quantity
      current.revenue += item.total
      sellerMap.set(item.productId, current)
    }
  }

  const sellers = [...sellerMap.values()].sort((a, b) => b.revenue - a.revenue)
  const bestSellers = sellers.slice(0, 5)
  const worstSellers = [...sellers].reverse().slice(0, 4)

  // Include products with zero sales
  for (const product of products) {
    if (!sellerMap.has(product.id) && worstSellers.length < 4) {
      worstSellers.push({
        id: product.id,
        name: product.name,
        units: 0,
        revenue: 0,
      })
    }
  }

  const channelMap = new Map<string, number>()
  for (const order of orders) {
    channelMap.set(order.source, (channelMap.get(order.source) ?? 0) + 1)
  }
  const totalChannel = [...channelMap.values()].reduce((a, b) => a + b, 0) || 1
  const channelBreakdown: ChannelBreakdown[] = [...channelMap.entries()].map(
    ([channel, count]) => ({
      channel: channel
        .toLowerCase()
        .split("_")
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join("-")
        .replace("Walk-in", "Walk-in")
        .replace("Whatsapp", "WhatsApp"),
      value: Math.round((count / totalChannel) * 100),
      fill: CHANNEL_COLORS[channel] ?? "#94A3B8",
    })
  )

  const paidOrders = orders.filter(
    (o) => o.status !== "CANCELLED" && o.status !== "REFUNDED"
  )
  const averageOrderValue =
    paidOrders.length === 0
      ? 0
      : paidOrders.reduce((sum, o) => sum + o.total, 0) / paidOrders.length

  const analyticsRevenue = {
    today: buildRange(orders, "today"),
    week: buildRange(orders, "week"),
    month: buildRange(orders, "month"),
    year: buildRange(orders, "year"),
  }

  return {
    analyticsRevenue,
    bestSellers,
    worstSellers,
    channelBreakdown,
    analyticsStats: {
      averageOrderValue: Math.round(averageOrderValue),
      aovChange: 0,
      conversionRate: 0,
    },
  }
}

function buildRange(
  orders: Order[],
  range: "today" | "week" | "month" | "year"
) {
  if (range === "today") {
    return Array.from({ length: 6 }).map((_, i) => {
      const hour = 6 + i * 3
      const label = i === 5 ? "Now" : `${hour > 12 ? hour - 12 : hour}${hour >= 12 ? "pm" : "am"}`
      const cutoff = new Date()
      cutoff.setHours(hour, 0, 0, 0)
      const revenue = orders
        .filter((o) => new Date(o.createdAt) <= cutoff)
        .filter((o) => o.createdAt.startsWith(new Date().toISOString().slice(0, 10)))
        .reduce((sum, o) => sum + o.total, 0)
      return { label, revenue }
    })
  }

  if (range === "week") {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      const key = d.toISOString().slice(0, 10)
      return {
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        revenue: orders
          .filter((o) => o.createdAt.startsWith(key))
          .reduce((sum, o) => sum + o.total, 0),
      }
    })
  }

  if (range === "month") {
    return Array.from({ length: 4 }).map((_, i) => {
      const start = new Date()
      start.setDate(start.getDate() - (28 - i * 7))
      const end = new Date(start)
      end.setDate(start.getDate() + 7)
      const revenue = orders
        .filter((o) => {
          const t = new Date(o.createdAt).getTime()
          return t >= start.getTime() && t < end.getTime()
        })
        .reduce((sum, o) => sum + o.total, 0)
      return { label: `W${i + 1}`, revenue }
    })
  }

  return Array.from({ length: 8 }).map((_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (7 - i))
    const key = d.toISOString().slice(0, 7)
    return {
      label: d.toLocaleDateString("en-US", { month: "short" }),
      revenue: orders
        .filter((o) => o.createdAt.startsWith(key))
        .reduce((sum, o) => sum + o.total, 0),
    }
  })
}

export function buildAssistantReply(question: string, ctx: {
  revenueToday: number
  lowStock: Product[]
  topCustomers: Customer[]
  bestSellers: SellerRow[]
}) {
  const q = question.toLowerCase()
  if (q.includes("sell today") || q.includes("sold today")) {
    return [
      { type: "text" as const, text: "Here's today's performance so far:" },
      {
        type: "stat" as const,
        label: "Today's revenue",
        value: formatCurrency(ctx.revenueToday),
      },
    ]
  }
  if (q.includes("restock") || q.includes("low stock")) {
    return [
      {
        type: "text" as const,
        text: "These items are at or below their low-stock threshold:",
      },
      {
        type: "product_list" as const,
        items: ctx.lowStock.slice(0, 6).map((p) => ({
          name: p.name,
          meta:
            p.stockQuantity === 0
              ? "Out of stock"
              : `${p.stockQuantity} left · threshold ${p.lowStockThreshold}`,
        })),
      },
    ]
  }
  if (q.includes("top customer") || q.includes("best customer")) {
    return [
      { type: "text" as const, text: "By lifetime spend, your top customers are:" },
      {
        type: "product_list" as const,
        items: ctx.topCustomers.slice(0, 5).map((c) => ({
          name: c.name,
          meta: `${c.totalOrders} orders · ${formatCurrency(c.totalSpent)}`,
        })),
      },
    ]
  }
  if (q.includes("best seller")) {
    return [
      { type: "text" as const, text: "Your current best sellers:" },
      {
        type: "product_list" as const,
        items: ctx.bestSellers.slice(0, 5).map((s) => ({
          name: s.name,
          meta: `${s.units} sold · ${formatCurrency(s.revenue)}`,
        })),
      },
    ]
  }
  return [
    {
      type: "text" as const,
      text: "I can help with today's sales, best sellers, restock needs, and top customers. Try one of the suggested questions.",
    },
  ]
}

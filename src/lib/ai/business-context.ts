import { createClient } from "@/lib/supabase/server"
import { formatCurrency } from "@/lib/format"

function pct(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

export async function buildBusinessContext() {
  const supabase = await createClient()

  try {
    const todayKey = new Date().toISOString().slice(0, 10)
    const yesterdayKey = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString()

    const [
      { data: orders },
      { data: products },
      { data: customers },
      { data: orderItems },
      { data: categories },
      { data: settings },
    ] = await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_number, customer_id, total, subtotal, discount, status, source, payment_status, created_at, customers(name)"
        )
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("products")
        .select(
          "id, name, sku, status, stock_quantity, low_stock_threshold, cost_price, selling_price, discount_price, material, category_id, categories(name)"
        )
        .order("name"),
      supabase.from("customers").select("id, name, phone, preferred_channel").limit(100),
      supabase
        .from("order_items")
        .select("product_id, product_name, quantity, unit_price, total, order_id")
        .limit(800),
      supabase.from("categories").select("id, name"),
      supabase.from("business_settings").select("key, value"),
    ])

    const settingsMap = new Map(
      (settings ?? []).map((row) => [row.key, row.value] as const)
    )
    const currency =
      typeof settingsMap.get("currency") === "string"
        ? String(settingsMap.get("currency"))
        : "USD"
    const businessName =
      typeof settingsMap.get("business_name") === "string"
        ? String(settingsMap.get("business_name"))
        : "AGLUXE"

    const paidOrders = (orders ?? []).filter(
      (o) => o.status !== "CANCELLED" && o.status !== "REFUNDED"
    )
    const paidToday = paidOrders.filter((o) =>
      String(o.created_at).startsWith(todayKey)
    )
    const paidYesterday = paidOrders.filter((o) =>
      String(o.created_at).startsWith(yesterdayKey)
    )
    const paidWeek = paidOrders.filter(
      (o) => String(o.created_at) >= weekAgo
    )

    const revenueToday = paidToday.reduce((s, o) => s + Number(o.total ?? 0), 0)
    const revenueYesterday = paidYesterday.reduce(
      (s, o) => s + Number(o.total ?? 0),
      0
    )
    const revenueWeek = paidWeek.reduce((s, o) => s + Number(o.total ?? 0), 0)
    const aov =
      paidOrders.length === 0
        ? 0
        : paidOrders.reduce((s, o) => s + Number(o.total ?? 0), 0) /
          paidOrders.length

    const channelCounts = new Map<string, number>()
    for (const order of paidOrders) {
      channelCounts.set(
        order.source,
        (channelCounts.get(order.source) ?? 0) + 1
      )
    }
    const channels = [...channelCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([source, count]) => `${source}: ${count}`)
      .join(", ")

    const categoryName = new Map(
      (categories ?? []).map((c) => [c.id, c.name] as const)
    )

    const cancelledOrderIds = new Set(
      (orders ?? [])
        .filter((o) => o.status === "CANCELLED" || o.status === "REFUNDED")
        .map((o) => o.id)
    )

    const sellerMap = new Map<
      string,
      { name: string; units: number; revenue: number }
    >()
    const categoryRevenue = new Map<string, number>()

    for (const item of orderItems ?? []) {
      if (cancelledOrderIds.has(item.order_id)) continue
      const key = String(item.product_id ?? item.product_name)
      const current = sellerMap.get(key) ?? {
        name: item.product_name,
        units: 0,
        revenue: 0,
      }
      current.units += Number(item.quantity ?? 0)
      current.revenue += Number(item.total ?? 0)
      sellerMap.set(key, current)

      const product = (products ?? []).find((p) => p.id === item.product_id)
      const cat =
        (product?.categories as { name?: string } | null)?.name ||
        (product?.category_id
          ? categoryName.get(product.category_id)
          : null) ||
        "Uncategorized"
      categoryRevenue.set(
        cat,
        (categoryRevenue.get(cat) ?? 0) + Number(item.total ?? 0)
      )
    }

    const bestSellers = [...sellerMap.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8)
      .map((s) => `${s.name}: ${s.units} sold, ${formatCurrency(s.revenue)}`)
      .join("\n")

    const slowMovers = [...sellerMap.values()]
      .sort((a, b) => a.units - b.units)
      .slice(0, 5)
      .map((s) => `${s.name}: ${s.units} sold`)
      .join("\n")

    const topCategories = [...categoryRevenue.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, revenue]) => `${name}: ${formatCurrency(revenue)}`)
      .join("\n")

    const catalog = (products ?? [])
      .filter((p) => p.status !== "ARCHIVED")
      .slice(0, 40)
      .map((p) => {
        const cost = Number(p.cost_price ?? 0)
        const price = Number(p.discount_price ?? p.selling_price ?? 0)
        const margin =
          price > 0 && cost > 0
            ? `${(((price - cost) / price) * 100).toFixed(0)}% margin`
            : "margin n/a"
        const cat =
          (p.categories as { name?: string } | null)?.name || "Uncategorized"
        return `${p.name} [${p.status}] sku=${p.sku || "n/a"} | ${cat} | stock ${p.stock_quantity}/${p.low_stock_threshold} | sell ${formatCurrency(price)} | ${margin}${p.material ? ` | ${p.material}` : ""}`
      })
      .join("\n")

    const lowStock = (products ?? [])
      .filter(
        (p) =>
          p.status !== "ARCHIVED" &&
          p.status !== "DRAFT" &&
          Number(p.stock_quantity) <= Number(p.low_stock_threshold)
      )
      .slice(0, 12)
      .map(
        (p) =>
          `${p.name}: ${p.stock_quantity} left (threshold ${p.low_stock_threshold})`
      )
      .join("\n")

    const spendByCustomer = new Map<
      string,
      { orders: number; spent: number }
    >()
    for (const order of paidOrders) {
      if (!order.customer_id) continue
      const current = spendByCustomer.get(order.customer_id) ?? {
        orders: 0,
        spent: 0,
      }
      current.orders += 1
      current.spent += Number(order.total ?? 0)
      spendByCustomer.set(order.customer_id, current)
    }

    const topCustomers = (customers ?? [])
      .map((c) => {
        const stats = spendByCustomer.get(c.id) ?? { orders: 0, spent: 0 }
        return {
          name: c.name,
          phone: c.phone,
          channel: c.preferred_channel,
          ...stats,
        }
      })
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 8)
      .map(
        (c) =>
          `${c.name}: ${c.orders} orders, ${formatCurrency(c.spent)}${c.channel ? `, prefers ${c.channel}` : ""}`
      )
      .join("\n")

    const recentOrders = paidOrders
      .slice(0, 10)
      .map((o) => {
        const customer =
          (o.customers as { name?: string } | null)?.name || "Walk-in"
        return `${o.order_number} · ${customer} · ${formatCurrency(Number(o.total))} · ${o.status}/${o.payment_status} · ${o.source} · ${String(o.created_at).slice(0, 16)}`
      })
      .join("\n")

    const openOrders = (orders ?? [])
      .filter(
        (o) =>
          !["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.status) &&
          o.status !== "DELIVERED"
      )
      .slice(0, 8)
      .map((o) => {
        const customer =
          (o.customers as { name?: string } | null)?.name || "Walk-in"
        return `${o.order_number} · ${customer} · ${o.status} · ${formatCurrency(Number(o.total))}`
      })
      .join("\n")

    return [
      `Business: ${businessName}`,
      `Currency preference: ${currency}`,
      "",
      "Performance snapshot:",
      `Today's revenue: ${formatCurrency(revenueToday)} (${pct(revenueToday, revenueYesterday)}% vs yesterday ${formatCurrency(revenueYesterday)})`,
      `Today's orders: ${paidToday.length}`,
      `Last 7 days revenue: ${formatCurrency(revenueWeek)} across ${paidWeek.length} orders`,
      `Average order value (recent set): ${formatCurrency(aov)}`,
      `Order channels: ${channels || "none yet"}`,
      "",
      "Best sellers:",
      bestSellers || "None yet",
      "",
      "Slower movers (among sold items):",
      slowMovers || "None yet",
      "",
      "Revenue by category:",
      topCategories || "None yet",
      "",
      "Low stock / restock candidates:",
      lowStock || "None",
      "",
      "Top customers:",
      topCustomers || "None yet",
      "",
      "Recent paid/active orders:",
      recentOrders || "None yet",
      "",
      "Open pipeline orders:",
      openOrders || "None",
      "",
      "Active catalog (truncated):",
      catalog || "No products",
    ].join("\n")
  } catch {
    return "Business metrics could not be loaded right now."
  }
}

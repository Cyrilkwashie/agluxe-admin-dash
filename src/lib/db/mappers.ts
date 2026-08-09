import { colorFromId } from "@/lib/types"
import type {
  Category,
  ChatMessage,
  Conversation,
  Customer,
  InventoryMovement,
  MessageSender,
  MovementType,
  NotificationItem,
  Order,
  OrderItem,
  OrderSource,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductStatus,
  Profile,
  ProfileRole,
} from "@/lib/types"
import type { Database, Json } from "@/lib/database.types"

type ProductRow = Database["public"]["Tables"]["products"]["Row"] & {
  categories?: { id: string; name: string; slug: string } | null
}

type OrderRow = Database["public"]["Tables"]["orders"]["Row"] & {
  customers?: {
    id: string
    name: string
    phone: string | null
    email: string | null
  } | null
  order_items?: Database["public"]["Tables"]["order_items"]["Row"][] | null
}

type MovementRow = Database["public"]["Tables"]["inventory_movements"]["Row"] & {
  products?: { name: string } | null
  profiles?: { full_name: string | null } | null
}

type ConversationRow = Database["public"]["Tables"]["conversations"]["Row"] & {
  customers?: {
    id: string
    name: string
    phone: string | null
  } | null
  messages?: Database["public"]["Tables"]["messages"]["Row"][] | null
}

export function mapCategory(
  row: Database["public"]["Tables"]["categories"]["Row"]
): Category {
  return { id: row.id, name: row.name, slug: row.slug }
}

export function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku ?? "",
    description: row.description ?? "",
    categoryId: row.category_id ?? "",
    category: row.categories?.name ?? "Uncategorized",
    costPrice: Number(row.cost_price ?? 0),
    sellingPrice: Number(row.selling_price),
    stockQuantity: row.stock_quantity,
    lowStockThreshold: row.low_stock_threshold,
    status: row.status as ProductStatus,
    imageColor: colorFromId(row.id),
    material: row.material ?? undefined,
  }
}

export function mapCustomer(
  row: Database["public"]["Tables"]["customers"]["Row"],
  stats?: { totalOrders: number; totalSpent: number; lastOrderDate: string }
): Customer {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? "",
    email: row.email ?? "",
    address: row.address ?? "",
    city: row.city ?? "",
    region: row.region ?? "",
    notes: row.notes ?? undefined,
    preferredChannel: (row.preferred_channel as OrderSource) ?? "MANUAL",
    totalOrders: stats?.totalOrders ?? 0,
    totalSpent: stats?.totalSpent ?? 0,
    lastOrderDate: stats?.lastOrderDate ?? row.created_at.slice(0, 10),
  }
}

export function mapOrderItem(
  row: Database["public"]["Tables"]["order_items"]["Row"]
): OrderItem {
  return {
    id: row.id,
    productId: row.product_id ?? "",
    productName: row.product_name,
    quantity: row.quantity,
    unitPrice: Number(row.unit_price),
    total: Number(row.total),
  }
}

export function mapOrder(row: OrderRow): Order {
  const customer = row.customers
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerId: row.customer_id ?? "",
    customerName: customer?.name ?? "Unknown",
    customerPhone: customer?.phone ?? "",
    customerEmail: customer?.email ?? "",
    source: row.source as OrderSource,
    status: row.status as OrderStatus,
    paymentStatus: row.payment_status as PaymentStatus,
    items: (row.order_items ?? []).map(mapOrderItem),
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function mapMovement(row: MovementRow): InventoryMovement {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.products?.name ?? "Product",
    type: row.type as MovementType,
    quantity: row.quantity,
    previousQuantity: row.previous_quantity,
    newQuantity: row.new_quantity,
    reason: row.reason ?? "",
    userName: row.profiles?.full_name ?? "System",
    createdAt: row.created_at,
  }
}

export function mapNotification(
  row: Database["public"]["Tables"]["notifications"]["Row"]
): NotificationItem {
  return {
    id: row.id,
    title: row.title,
    description: row.body ?? "",
    type: row.type,
    unread: !(row.read ?? false),
    createdAt: row.created_at,
  }
}

export function mapMessage(
  row: Database["public"]["Tables"]["messages"]["Row"]
): ChatMessage {
  const meta = row.metadata as
    | { productId?: string; name?: string; price?: number; imageColor?: string }
    | null

  return {
    id: row.id,
    senderType: row.sender_type as MessageSender,
    messageType:
      row.message_type === "PRODUCT_CARD"
        ? "PRODUCT_CARD"
        : row.message_type === "SYSTEM"
          ? "SYSTEM"
          : "TEXT",
    content: row.content ?? "",
    createdAt: row.created_at,
    productCard:
      row.message_type === "PRODUCT_CARD" && meta?.name
        ? {
            productId: meta.productId ?? "",
            name: meta.name,
            price: Number(meta.price ?? 0),
            imageColor: meta.imageColor ?? colorFromId(meta.productId ?? row.id),
          }
        : undefined,
  }
}

export function mapConversation(
  row: ConversationRow,
  pendingOrderIds: Set<string>
): Conversation {
  const messages = (row.messages ?? [])
    .slice()
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    )
    .map(mapMessage)

  const last = messages[messages.length - 1]
  const unread = messages.filter(
    (m) => m.senderType === "CUSTOMER"
  ).length // approximate; real unread tracking can be added later

  return {
    id: row.id,
    customerId: row.customer_id ?? "",
    customerName: row.customers?.name ?? "Unknown",
    customerPhone: row.customers?.phone ?? "",
    status: row.status as "OPEN" | "CLOSED",
    handler: row.ai_enabled ? "AI" : "HUMAN",
    unread: row.ai_enabled ? Math.min(unread, 3) : 0,
    lastMessage: last?.content ?? "No messages yet",
    lastMessageAt: row.last_message_at ?? row.updated_at,
    hasPendingOrder: pendingOrderIds.has(row.customer_id ?? ""),
    messages,
  }
}

export function mapProfile(
  row: Database["public"]["Tables"]["profiles"]["Row"],
  email?: string
): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    role: row.role as ProfileRole,
    email,
  }
}

export function asJson(value: unknown): Json {
  return value as Json
}

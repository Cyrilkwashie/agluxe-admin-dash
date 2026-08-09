export type ProductStatus = "ACTIVE" | "DRAFT" | "OUT_OF_STOCK" | "ARCHIVED"
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY"
  | "DISPATCHED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED"
export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "PARTIALLY_PAID"
export type OrderSource =
  | "WHATSAPP"
  | "WEBSITE"
  | "INSTAGRAM"
  | "WALK_IN"
  | "MANUAL"
export type MovementType =
  | "PURCHASE"
  | "SALE"
  | "RETURN"
  | "DAMAGE"
  | "ADJUSTMENT"
  | "TRANSFER"
export type MessageSender = "CUSTOMER" | "AI" | "ADMIN" | "SYSTEM"
export type HandlerType = "AI" | "HUMAN"
export type ProfileRole =
  | "OWNER"
  | "ADMIN"
  | "SALES_AGENT"
  | "INVENTORY_MANAGER"
  | "CUSTOMER_SUPPORT"

export type Category = {
  id: string
  name: string
  slug: string
}

export type Product = {
  id: string
  name: string
  slug: string
  sku: string
  description: string
  categoryId: string
  category: string
  costPrice: number
  sellingPrice: number
  stockQuantity: number
  lowStockThreshold: number
  status: ProductStatus
  imageColor: string
  material?: string
}

export type Customer = {
  id: string
  name: string
  phone: string
  email: string
  address: string
  city: string
  region: string
  notes?: string
  preferredChannel: OrderSource
  totalOrders: number
  totalSpent: number
  lastOrderDate: string
}

export type OrderItem = {
  id: string
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  total: number
}

export type Order = {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  customerPhone: string
  customerEmail: string
  source: OrderSource
  status: OrderStatus
  paymentStatus: PaymentStatus
  items: OrderItem[]
  subtotal: number
  discount: number
  deliveryFee: number
  total: number
  createdAt: string
  updatedAt: string
}

export type InventoryMovement = {
  id: string
  productId: string
  productName: string
  type: MovementType
  quantity: number
  previousQuantity: number
  newQuantity: number
  reason: string
  userName: string
  createdAt: string
}

export type ProductCardMeta = {
  productId: string
  name: string
  price: number
  imageColor: string
}

export type ChatMessage = {
  id: string
  senderType: MessageSender
  messageType: "TEXT" | "PRODUCT_CARD" | "SYSTEM"
  content: string
  createdAt: string
  productCard?: ProductCardMeta
}

export type Conversation = {
  id: string
  customerId: string
  customerName: string
  customerPhone: string
  status: "OPEN" | "CLOSED"
  handler: HandlerType
  unread: number
  lastMessage: string
  lastMessageAt: string
  hasPendingOrder: boolean
  messages: ChatMessage[]
}

export type NotificationItem = {
  id: string
  title: string
  description: string
  type: string
  unread: boolean
  createdAt: string
}

export type Profile = {
  id: string
  fullName: string | null
  role: ProfileRole
  email?: string
}

export type DaySales = { date: string; label: string; revenue: number; orders: number }
export type CategorySales = { category: string; revenue: number; fill: string }
export type ChannelBreakdown = { channel: string; value: number; fill: string }
export type SellerRow = { id: string; name: string; units: number; revenue: number }

export type Insight = {
  id: string
  text: string
  icon: "trend" | "star" | "alert" | "users"
}

export type AiChatBlock =
  | { type: "text"; text: string }
  | { type: "stat"; label: string; value: string; hint?: string }
  | { type: "product_list"; items: { name: string; meta: string }[] }

export type AiChatMessage = {
  id: string
  role: "user" | "assistant"
  createdAt: string
  blocks: AiChatBlock[]
}

export type QuickAction = {
  id: string
  label: string
  href: string
  keywords: string[]
}

export const IMAGE_COLORS = [
  "#C4B5FD",
  "#93C5FD",
  "#FDE68A",
  "#A8A29E",
  "#6EE7B7",
  "#FCD34D",
  "#FDA4AF",
  "#94A3B8",
  "#DDD6FE",
]

export function colorFromId(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i) * 17) % 997
  return IMAGE_COLORS[hash % IMAGE_COLORS.length] ?? "#C4B5FD"
}

export const quickActions: QuickAction[] = [
  {
    id: "qa1",
    label: "Add product",
    href: "/products",
    keywords: ["create", "new", "product", "sku"],
  },
  {
    id: "qa2",
    label: "Create order",
    href: "/orders/new",
    keywords: ["new", "order", "sale"],
  },
  {
    id: "qa3",
    label: "Add customer",
    href: "/customers",
    keywords: ["new", "client", "customer"],
  },
  {
    id: "qa4",
    label: "Open AI Assistant",
    href: "/ai-assistant",
    keywords: ["chat", "ai", "assistant", "help"],
  },
  {
    id: "qa5",
    label: "View analytics",
    href: "/analytics",
    keywords: ["report", "metrics", "dashboard"],
  },
]

export const CHANNEL_COLORS: Record<string, string> = {
  WhatsApp: "#25D366",
  Website: "#6D3FE0",
  "Walk-in": "#F59E0B",
  Instagram: "#E1306C",
  Manual: "#94A3B8",
  WHATSAPP: "#25D366",
  WEBSITE: "#6D3FE0",
  WALK_IN: "#F59E0B",
  INSTAGRAM: "#E1306C",
  MANUAL: "#94A3B8",
}

export const CATEGORY_COLORS = [
  "#6D3FE0",
  "#8B5CF6",
  "#A78BFA",
  "#C4B5FD",
  "#DDD6FE",
]

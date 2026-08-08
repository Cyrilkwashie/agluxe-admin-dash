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

export type AiChatBlock =
  | { type: "text"; text: string }
  | { type: "stat"; label: string; value: string; hint?: string }
  | {
      type: "product_list"
      items: { name: string; meta: string }[]
    }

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

export type NotificationItem = {
  id: string
  title: string
  description: string
  time: string
  unread: boolean
}

export type Insight = {
  id: string
  text: string
  icon: "trend" | "star" | "alert" | "users"
}

export type DaySales = { date: string; label: string; revenue: number; orders: number }
export type CategorySales = { category: string; revenue: number; fill: string }
export type ChannelBreakdown = { channel: string; value: number; fill: string }
export type SellerRow = { id: string; name: string; units: number; revenue: number }

export const categories: Category[] = [
  { id: "cat1", name: "Rings", slug: "rings" },
  { id: "cat2", name: "Necklaces", slug: "necklaces" },
  { id: "cat3", name: "Earrings", slug: "earrings" },
  { id: "cat4", name: "Bracelets", slug: "bracelets" },
  { id: "cat5", name: "Sets", slug: "sets" },
]

export const products: Product[] = [
  {
    id: "p1",
    name: "Aurora Diamond Pendant",
    slug: "aurora-diamond-pendant",
    sku: "AGL-DP-001",
    description: "18k gold pendant with a brilliant-cut diamond drop.",
    categoryId: "cat2",
    category: "Necklaces",
    costPrice: 980,
    sellingPrice: 2480,
    stockQuantity: 12,
    lowStockThreshold: 5,
    status: "ACTIVE",
    imageColor: "#C4B5FD",
    material: "18k Gold",
  },
  {
    id: "p2",
    name: "Celeste Sapphire Ring",
    slug: "celeste-sapphire-ring",
    sku: "AGL-RG-014",
    description: "Oval sapphire set in a white-gold solitaire band.",
    categoryId: "cat1",
    category: "Rings",
    costPrice: 720,
    sellingPrice: 1890,
    stockQuantity: 3,
    lowStockThreshold: 5,
    status: "ACTIVE",
    imageColor: "#93C5FD",
    material: "White Gold",
  },
  {
    id: "p3",
    name: "Luna Pearl Earrings",
    slug: "luna-pearl-earrings",
    sku: "AGL-ER-008",
    description: "Freshwater pearl studs with gold posts.",
    categoryId: "cat3",
    category: "Earrings",
    costPrice: 180,
    sellingPrice: 420,
    stockQuantity: 28,
    lowStockThreshold: 8,
    status: "ACTIVE",
    imageColor: "#FDE68A",
    material: "Gold",
  },
  {
    id: "p4",
    name: "Noir Gold Bracelet",
    slug: "noir-gold-bracelet",
    sku: "AGL-BR-022",
    description: "Matte black and gold link bracelet.",
    categoryId: "cat4",
    category: "Bracelets",
    costPrice: 310,
    sellingPrice: 780,
    stockQuantity: 2,
    lowStockThreshold: 4,
    status: "ACTIVE",
    imageColor: "#A8A29E",
    material: "Gold plated",
  },
  {
    id: "p5",
    name: "Solstice Emerald Studs",
    slug: "solstice-emerald-studs",
    sku: "AGL-ER-031",
    description: "Square-cut emerald studs in yellow gold.",
    categoryId: "cat3",
    category: "Earrings",
    costPrice: 540,
    sellingPrice: 1320,
    stockQuantity: 0,
    lowStockThreshold: 4,
    status: "OUT_OF_STOCK",
    imageColor: "#6EE7B7",
    material: "Yellow Gold",
  },
  {
    id: "p6",
    name: "Heritage Gold Band",
    slug: "heritage-gold-band",
    sku: "AGL-RG-003",
    description: "Classic 4mm polished gold wedding band.",
    categoryId: "cat1",
    category: "Rings",
    costPrice: 260,
    sellingPrice: 640,
    stockQuantity: 18,
    lowStockThreshold: 6,
    status: "ACTIVE",
    imageColor: "#FCD34D",
    material: "18k Gold",
  },
  {
    id: "p7",
    name: "Rose Cascade Necklace",
    slug: "rose-cascade-necklace",
    sku: "AGL-DP-019",
    description: "Layered rose-gold chain with floral charm.",
    categoryId: "cat2",
    category: "Necklaces",
    costPrice: 220,
    sellingPrice: 560,
    stockQuantity: 9,
    lowStockThreshold: 5,
    status: "ACTIVE",
    imageColor: "#FDA4AF",
    material: "Rose Gold",
  },
  {
    id: "p8",
    name: "Midnight Tennis Bracelet",
    slug: "midnight-tennis-bracelet",
    sku: "AGL-BR-011",
    description: "Cubic zirconia tennis bracelet in black rhodium.",
    categoryId: "cat4",
    category: "Bracelets",
    costPrice: 190,
    sellingPrice: 490,
    stockQuantity: 4,
    lowStockThreshold: 5,
    status: "ACTIVE",
    imageColor: "#94A3B8",
    material: "Rhodium",
  },
  {
    id: "p9",
    name: "Bridal Glow Set",
    slug: "bridal-glow-set",
    sku: "AGL-ST-002",
    description: "Necklace, earrings, and bracelet bridal set.",
    categoryId: "cat5",
    category: "Sets",
    costPrice: 1100,
    sellingPrice: 2890,
    stockQuantity: 6,
    lowStockThreshold: 3,
    status: "ACTIVE",
    imageColor: "#DDD6FE",
    material: "Gold",
  },
  {
    id: "p10",
    name: "Draft Concept Ring",
    slug: "draft-concept-ring",
    sku: "AGL-RG-DRAFT",
    description: "Prototype for spring collection — not listed yet.",
    categoryId: "cat1",
    category: "Rings",
    costPrice: 400,
    sellingPrice: 990,
    stockQuantity: 1,
    lowStockThreshold: 2,
    status: "DRAFT",
    imageColor: "#E5E7EB",
    material: "Gold",
  },
]

export const customers: Customer[] = [
  {
    id: "c1",
    name: "Amelia Chen",
    phone: "+233 24 111 2201",
    email: "amelia.chen@email.com",
    address: "14 Cantonments Rd",
    city: "Accra",
    region: "Greater Accra",
    preferredChannel: "WHATSAPP",
    totalOrders: 6,
    totalSpent: 8420,
    lastOrderDate: "2026-08-08",
    notes: "Prefers gift wrapping.",
  },
  {
    id: "c2",
    name: "Marcus Webb",
    phone: "+233 20 555 0198",
    email: "marcus.webb@email.com",
    address: "8 Spintex Ave",
    city: "Accra",
    region: "Greater Accra",
    preferredChannel: "WEBSITE",
    totalOrders: 3,
    totalSpent: 3210,
    lastOrderDate: "2026-08-07",
  },
  {
    id: "c3",
    name: "Sofia Alvarez",
    phone: "+233 27 440 8812",
    email: "sofia.alvarez@email.com",
    address: "22 Ridge St",
    city: "Kumasi",
    region: "Ashanti",
    preferredChannel: "WHATSAPP",
    totalOrders: 8,
    totalSpent: 12450,
    lastOrderDate: "2026-08-06",
  },
  {
    id: "c4",
    name: "James Okonkwo",
    phone: "+233 55 902 3344",
    email: "james.okonkwo@email.com",
    address: "3 Airport Residential",
    city: "Accra",
    region: "Greater Accra",
    preferredChannel: "WALK_IN",
    totalOrders: 2,
    totalSpent: 1890,
    lastOrderDate: "2026-08-05",
  },
  {
    id: "c5",
    name: "Priya Nair",
    phone: "+233 24 778 0012",
    email: "priya.nair@email.com",
    address: "19 Osu Oxford St",
    city: "Accra",
    region: "Greater Accra",
    preferredChannel: "WHATSAPP",
    totalOrders: 5,
    totalSpent: 5670,
    lastOrderDate: "2026-08-04",
    notes: "Asked about custom engraving.",
  },
  {
    id: "c6",
    name: "Kwame Mensah",
    phone: "+233 26 331 4490",
    email: "kwame.mensah@email.com",
    address: "East Legon Hills",
    city: "Accra",
    region: "Greater Accra",
    preferredChannel: "MANUAL",
    totalOrders: 4,
    totalSpent: 4560,
    lastOrderDate: "2026-08-03",
  },
  {
    id: "c7",
    name: "Fatima Diallo",
    phone: "+233 50 220 7788",
    email: "fatima.diallo@email.com",
    address: "Tema Community 10",
    city: "Tema",
    region: "Greater Accra",
    preferredChannel: "INSTAGRAM",
    totalOrders: 1,
    totalSpent: 780,
    lastOrderDate: "2026-07-28",
  },
]

export const orders: Order[] = [
  {
    id: "o1",
    orderNumber: "ORD-10482",
    customerId: "c1",
    customerName: "Amelia Chen",
    customerPhone: "+233 24 111 2201",
    customerEmail: "amelia.chen@email.com",
    source: "WHATSAPP",
    status: "PROCESSING",
    paymentStatus: "PAID",
    items: [
      {
        id: "oi1",
        productId: "p1",
        productName: "Aurora Diamond Pendant",
        quantity: 1,
        unitPrice: 2480,
        total: 2480,
      },
    ],
    subtotal: 2480,
    discount: 0,
    deliveryFee: 40,
    total: 2520,
    createdAt: "2026-08-08T09:20:00Z",
    updatedAt: "2026-08-08T11:05:00Z",
  },
  {
    id: "o2",
    orderNumber: "ORD-10481",
    customerId: "c2",
    customerName: "Marcus Webb",
    customerPhone: "+233 20 555 0198",
    customerEmail: "marcus.webb@email.com",
    source: "WEBSITE",
    status: "DISPATCHED",
    paymentStatus: "PAID",
    items: [
      {
        id: "oi2",
        productId: "p6",
        productName: "Heritage Gold Band",
        quantity: 2,
        unitPrice: 640,
        total: 1280,
      },
      {
        id: "oi3",
        productId: "p3",
        productName: "Luna Pearl Earrings",
        quantity: 1,
        unitPrice: 420,
        total: 420,
      },
    ],
    subtotal: 1700,
    discount: 50,
    deliveryFee: 40,
    total: 1690,
    createdAt: "2026-08-07T15:40:00Z",
    updatedAt: "2026-08-08T08:10:00Z",
  },
  {
    id: "o3",
    orderNumber: "ORD-10479",
    customerId: "c3",
    customerName: "Sofia Alvarez",
    customerPhone: "+233 27 440 8812",
    customerEmail: "sofia.alvarez@email.com",
    source: "WHATSAPP",
    status: "DELIVERED",
    paymentStatus: "PAID",
    items: [
      {
        id: "oi4",
        productId: "p9",
        productName: "Bridal Glow Set",
        quantity: 1,
        unitPrice: 2890,
        total: 2890,
      },
    ],
    subtotal: 2890,
    discount: 100,
    deliveryFee: 60,
    total: 2850,
    createdAt: "2026-08-06T12:15:00Z",
    updatedAt: "2026-08-07T17:00:00Z",
  },
  {
    id: "o4",
    orderNumber: "ORD-10476",
    customerId: "c4",
    customerName: "James Okonkwo",
    customerPhone: "+233 55 902 3344",
    customerEmail: "james.okonkwo@email.com",
    source: "WALK_IN",
    status: "PENDING",
    paymentStatus: "PENDING",
    items: [
      {
        id: "oi5",
        productId: "p2",
        productName: "Celeste Sapphire Ring",
        quantity: 1,
        unitPrice: 1890,
        total: 1890,
      },
    ],
    subtotal: 1890,
    discount: 0,
    deliveryFee: 0,
    total: 1890,
    createdAt: "2026-08-05T16:05:00Z",
    updatedAt: "2026-08-05T16:05:00Z",
  },
  {
    id: "o5",
    orderNumber: "ORD-10474",
    customerId: "c5",
    customerName: "Priya Nair",
    customerPhone: "+233 24 778 0012",
    customerEmail: "priya.nair@email.com",
    source: "WHATSAPP",
    status: "CONFIRMED",
    paymentStatus: "PARTIALLY_PAID",
    items: [
      {
        id: "oi6",
        productId: "p7",
        productName: "Rose Cascade Necklace",
        quantity: 1,
        unitPrice: 560,
        total: 560,
      },
      {
        id: "oi7",
        productId: "p4",
        productName: "Noir Gold Bracelet",
        quantity: 1,
        unitPrice: 780,
        total: 780,
      },
    ],
    subtotal: 1340,
    discount: 0,
    deliveryFee: 40,
    total: 1380,
    createdAt: "2026-08-04T10:30:00Z",
    updatedAt: "2026-08-08T09:00:00Z",
  },
  {
    id: "o6",
    orderNumber: "ORD-10470",
    customerId: "c6",
    customerName: "Kwame Mensah",
    customerPhone: "+233 26 331 4490",
    customerEmail: "kwame.mensah@email.com",
    source: "MANUAL",
    status: "READY",
    paymentStatus: "PAID",
    items: [
      {
        id: "oi8",
        productId: "p8",
        productName: "Midnight Tennis Bracelet",
        quantity: 1,
        unitPrice: 490,
        total: 490,
      },
    ],
    subtotal: 490,
    discount: 0,
    deliveryFee: 30,
    total: 520,
    createdAt: "2026-08-03T14:20:00Z",
    updatedAt: "2026-08-08T07:45:00Z",
  },
  {
    id: "o7",
    orderNumber: "ORD-10465",
    customerId: "c7",
    customerName: "Fatima Diallo",
    customerPhone: "+233 50 220 7788",
    customerEmail: "fatima.diallo@email.com",
    source: "INSTAGRAM",
    status: "CANCELLED",
    paymentStatus: "REFUNDED",
    items: [
      {
        id: "oi9",
        productId: "p4",
        productName: "Noir Gold Bracelet",
        quantity: 1,
        unitPrice: 780,
        total: 780,
      },
    ],
    subtotal: 780,
    discount: 0,
    deliveryFee: 40,
    total: 820,
    createdAt: "2026-07-28T11:00:00Z",
    updatedAt: "2026-07-29T09:15:00Z",
  },
  {
    id: "o8",
    orderNumber: "ORD-10460",
    customerId: "c3",
    customerName: "Sofia Alvarez",
    customerPhone: "+233 27 440 8812",
    customerEmail: "sofia.alvarez@email.com",
    source: "WEBSITE",
    status: "DELIVERED",
    paymentStatus: "PAID",
    items: [
      {
        id: "oi10",
        productId: "p1",
        productName: "Aurora Diamond Pendant",
        quantity: 1,
        unitPrice: 2480,
        total: 2480,
      },
      {
        id: "oi11",
        productId: "p3",
        productName: "Luna Pearl Earrings",
        quantity: 2,
        unitPrice: 420,
        total: 840,
      },
    ],
    subtotal: 3320,
    discount: 150,
    deliveryFee: 60,
    total: 3230,
    createdAt: "2026-07-20T13:45:00Z",
    updatedAt: "2026-07-22T18:00:00Z",
  },
]

export const inventoryMovements: InventoryMovement[] = [
  {
    id: "m1",
    productId: "p2",
    productName: "Celeste Sapphire Ring",
    type: "SALE",
    quantity: -1,
    previousQuantity: 4,
    newQuantity: 3,
    reason: "Order ORD-10476",
    userName: "System",
    createdAt: "2026-08-05T16:10:00Z",
  },
  {
    id: "m2",
    productId: "p1",
    productName: "Aurora Diamond Pendant",
    type: "PURCHASE",
    quantity: 5,
    previousQuantity: 8,
    newQuantity: 13,
    reason: "Supplier restock — GoldWorks",
    userName: "Sara Lee",
    createdAt: "2026-08-07T09:00:00Z",
  },
  {
    id: "m3",
    productId: "p1",
    productName: "Aurora Diamond Pendant",
    type: "SALE",
    quantity: -1,
    previousQuantity: 13,
    newQuantity: 12,
    reason: "Order ORD-10482",
    userName: "System",
    createdAt: "2026-08-08T09:25:00Z",
  },
  {
    id: "m4",
    productId: "p4",
    productName: "Noir Gold Bracelet",
    type: "DAMAGE",
    quantity: -1,
    previousQuantity: 3,
    newQuantity: 2,
    reason: "Clasp bent in transit",
    userName: "Sara Lee",
    createdAt: "2026-08-06T14:30:00Z",
  },
  {
    id: "m5",
    productId: "p5",
    productName: "Solstice Emerald Studs",
    type: "SALE",
    quantity: -2,
    previousQuantity: 2,
    newQuantity: 0,
    reason: "Walk-in sale",
    userName: "Kwame Asante",
    createdAt: "2026-08-04T12:00:00Z",
  },
  {
    id: "m6",
    productId: "p8",
    productName: "Midnight Tennis Bracelet",
    type: "ADJUSTMENT",
    quantity: -1,
    previousQuantity: 5,
    newQuantity: 4,
    reason: "Cycle count correction",
    userName: "Sara Lee",
    createdAt: "2026-08-03T17:20:00Z",
  },
  {
    id: "m7",
    productId: "p3",
    productName: "Luna Pearl Earrings",
    type: "RETURN",
    quantity: 1,
    previousQuantity: 27,
    newQuantity: 28,
    reason: "Customer size exchange",
    userName: "System",
    createdAt: "2026-08-02T11:40:00Z",
  },
  {
    id: "m8",
    productId: "p9",
    productName: "Bridal Glow Set",
    type: "PURCHASE",
    quantity: 3,
    previousQuantity: 4,
    newQuantity: 7,
    reason: "Wedding season prep",
    userName: "Sara Lee",
    createdAt: "2026-08-01T10:15:00Z",
  },
]

export const conversations: Conversation[] = [
  {
    id: "cv1",
    customerId: "c1",
    customerName: "Amelia Chen",
    customerPhone: "+233 24 111 2201",
    status: "OPEN",
    handler: "AI",
    unread: 2,
    lastMessage: "Do you have this in rose gold?",
    lastMessageAt: "2026-08-08T14:22:00Z",
    hasPendingOrder: true,
    messages: [
      {
        id: "msg1",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "Hi! Looking for a diamond pendant for an anniversary gift.",
        createdAt: "2026-08-08T13:50:00Z",
      },
      {
        id: "msg2",
        senderType: "AI",
        messageType: "TEXT",
        content:
          "Welcome to AGLUXE! I'd love to help. Here's our most popular pendant right now:",
        createdAt: "2026-08-08T13:50:30Z",
      },
      {
        id: "msg3",
        senderType: "AI",
        messageType: "PRODUCT_CARD",
        content: "Aurora Diamond Pendant",
        createdAt: "2026-08-08T13:50:35Z",
        productCard: {
          productId: "p1",
          name: "Aurora Diamond Pendant",
          price: 2480,
          imageColor: "#C4B5FD",
        },
      },
      {
        id: "msg4",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "Beautiful! Do you have this in rose gold?",
        createdAt: "2026-08-08T14:22:00Z",
      },
      {
        id: "msg5",
        senderType: "SYSTEM",
        messageType: "SYSTEM",
        content: "Order ORD-10482 is being processed.",
        createdAt: "2026-08-08T14:23:00Z",
      },
    ],
  },
  {
    id: "cv2",
    customerId: "c5",
    customerName: "Priya Nair",
    customerPhone: "+233 24 778 0012",
    status: "OPEN",
    handler: "HUMAN",
    unread: 1,
    lastMessage: "Can you engrave her initials on the clasp?",
    lastMessageAt: "2026-08-08T12:05:00Z",
    hasPendingOrder: true,
    messages: [
      {
        id: "msg6",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "I ordered the Rose Cascade Necklace — can it be engraved?",
        createdAt: "2026-08-08T11:40:00Z",
      },
      {
        id: "msg7",
        senderType: "AI",
        messageType: "TEXT",
        content:
          "Yes, we offer custom engraving on most necklaces. Connecting you with a specialist for details.",
        createdAt: "2026-08-08T11:41:00Z",
      },
      {
        id: "msg8",
        senderType: "SYSTEM",
        messageType: "SYSTEM",
        content: "Sara Lee took over this conversation.",
        createdAt: "2026-08-08T11:45:00Z",
      },
      {
        id: "msg9",
        senderType: "ADMIN",
        messageType: "TEXT",
        content:
          "Hi Priya — we can engrave up to 8 characters on the clasp. What initials would you like?",
        createdAt: "2026-08-08T11:46:00Z",
      },
      {
        id: "msg10",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "Can you engrave her initials on the clasp?",
        createdAt: "2026-08-08T12:05:00Z",
      },
    ],
  },
  {
    id: "cv3",
    customerId: "c3",
    customerName: "Sofia Alvarez",
    customerPhone: "+233 27 440 8812",
    status: "OPEN",
    handler: "AI",
    unread: 0,
    lastMessage: "Thank you! The set arrived perfectly.",
    lastMessageAt: "2026-08-07T18:30:00Z",
    hasPendingOrder: false,
    messages: [
      {
        id: "msg11",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "Thank you! The set arrived perfectly.",
        createdAt: "2026-08-07T18:30:00Z",
      },
      {
        id: "msg12",
        senderType: "AI",
        messageType: "TEXT",
        content:
          "We're so glad to hear that, Sofia. Enjoy your Bridal Glow Set!",
        createdAt: "2026-08-07T18:30:20Z",
      },
    ],
  },
  {
    id: "cv4",
    customerId: "c7",
    customerName: "Fatima Diallo",
    customerPhone: "+233 50 220 7788",
    status: "OPEN",
    handler: "AI",
    unread: 1,
    lastMessage: "Is the Noir bracelet back in stock?",
    lastMessageAt: "2026-08-08T10:12:00Z",
    hasPendingOrder: false,
    messages: [
      {
        id: "msg13",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "Is the Noir bracelet back in stock?",
        createdAt: "2026-08-08T10:12:00Z",
      },
      {
        id: "msg14",
        senderType: "AI",
        messageType: "PRODUCT_CARD",
        content: "Noir Gold Bracelet",
        createdAt: "2026-08-08T10:12:15Z",
        productCard: {
          productId: "p4",
          name: "Noir Gold Bracelet",
          price: 780,
          imageColor: "#A8A29E",
        },
      },
      {
        id: "msg15",
        senderType: "AI",
        messageType: "TEXT",
        content: "We have 2 left. Would you like me to reserve one for you?",
        createdAt: "2026-08-08T10:12:20Z",
      },
    ],
  },
  {
    id: "cv5",
    customerId: "c2",
    customerName: "Marcus Webb",
    customerPhone: "+233 20 555 0198",
    status: "OPEN",
    handler: "HUMAN",
    unread: 0,
    lastMessage: "Tracking number shared for ORD-10481.",
    lastMessageAt: "2026-08-08T08:15:00Z",
    hasPendingOrder: false,
    messages: [
      {
        id: "msg16",
        senderType: "CUSTOMER",
        messageType: "TEXT",
        content: "Where is my order?",
        createdAt: "2026-08-08T08:00:00Z",
      },
      {
        id: "msg17",
        senderType: "ADMIN",
        messageType: "TEXT",
        content:
          "Hi Marcus — ORD-10481 shipped this morning. Tracking: AGL-TRK-8821.",
        createdAt: "2026-08-08T08:15:00Z",
      },
      {
        id: "msg18",
        senderType: "SYSTEM",
        messageType: "SYSTEM",
        content: "Tracking number shared for ORD-10481.",
        createdAt: "2026-08-08T08:15:05Z",
      },
    ],
  },
]

export const overviewKpis = {
  revenue: { value: 6840, change: 18.2 },
  orders: { value: 12, change: 9.1 },
  customers: { value: 4, change: -5.0 },
  lowStock: { value: 4, change: 33.3 },
}

export const salesLast7Days: DaySales[] = [
  { date: "2026-08-02", label: "Sun", revenue: 1240, orders: 3 },
  { date: "2026-08-03", label: "Mon", revenue: 2180, orders: 5 },
  { date: "2026-08-04", label: "Tue", revenue: 1760, orders: 4 },
  { date: "2026-08-05", label: "Wed", revenue: 2890, orders: 6 },
  { date: "2026-08-06", label: "Thu", revenue: 3210, orders: 7 },
  { date: "2026-08-07", label: "Fri", revenue: 2540, orders: 5 },
  { date: "2026-08-08", label: "Sat", revenue: 6840, orders: 12 },
]

export const salesByCategory: CategorySales[] = [
  { category: "Necklaces", revenue: 9200, fill: "#6D3FE0" },
  { category: "Rings", revenue: 7100, fill: "#8B5CF6" },
  { category: "Earrings", revenue: 4800, fill: "#A78BFA" },
  { category: "Bracelets", revenue: 3600, fill: "#C4B5FD" },
  { category: "Sets", revenue: 5400, fill: "#DDD6FE" },
]

export const businessInsights: Insight[] = [
  {
    id: "i1",
    text: "Sales are up 18% this week compared to last week.",
    icon: "trend",
  },
  {
    id: "i2",
    text: "Gold necklaces are your best-selling category this month.",
    icon: "star",
  },
  {
    id: "i3",
    text: "8 products need restocking within the next 7 days.",
    icon: "alert",
  },
  {
    id: "i4",
    text: "Sofia Alvarez is your highest-value customer this quarter.",
    icon: "users",
  },
]

export const whatsappWidget = {
  activeConversations: 5,
  needsHumanAttention: 2,
}

export const analyticsRevenue = {
  today: [
    { label: "6am", revenue: 0 },
    { label: "9am", revenue: 820 },
    { label: "12pm", revenue: 2140 },
    { label: "3pm", revenue: 4180 },
    { label: "6pm", revenue: 5920 },
    { label: "Now", revenue: 6840 },
  ],
  week: salesLast7Days.map((d) => ({ label: d.label, revenue: d.revenue })),
  month: [
    { label: "W1", revenue: 12400 },
    { label: "W2", revenue: 15800 },
    { label: "W3", revenue: 14200 },
    { label: "W4", revenue: 18600 },
  ],
  year: [
    { label: "Jan", revenue: 42000 },
    { label: "Feb", revenue: 38500 },
    { label: "Mar", revenue: 45100 },
    { label: "Apr", revenue: 39800 },
    { label: "May", revenue: 47200 },
    { label: "Jun", revenue: 51000 },
    { label: "Jul", revenue: 54800 },
    { label: "Aug", revenue: 31200 },
  ],
}

export const bestSellers: SellerRow[] = [
  { id: "p1", name: "Aurora Diamond Pendant", units: 24, revenue: 59520 },
  { id: "p9", name: "Bridal Glow Set", units: 11, revenue: 31790 },
  { id: "p2", name: "Celeste Sapphire Ring", units: 15, revenue: 28350 },
  { id: "p7", name: "Rose Cascade Necklace", units: 32, revenue: 17920 },
  { id: "p3", name: "Luna Pearl Earrings", units: 41, revenue: 17220 },
]

export const worstSellers: SellerRow[] = [
  { id: "p10", name: "Draft Concept Ring", units: 0, revenue: 0 },
  { id: "p5", name: "Solstice Emerald Studs", units: 2, revenue: 2640 },
  { id: "p8", name: "Midnight Tennis Bracelet", units: 5, revenue: 2450 },
  { id: "p4", name: "Noir Gold Bracelet", units: 6, revenue: 4680 },
]

export const channelBreakdown: ChannelBreakdown[] = [
  { channel: "WhatsApp", value: 42, fill: "#25D366" },
  { channel: "Website", value: 28, fill: "#6D3FE0" },
  { channel: "Walk-in", value: 18, fill: "#F59E0B" },
  { channel: "Instagram", value: 8, fill: "#E1306C" },
  { channel: "Manual", value: 4, fill: "#94A3B8" },
]

export const analyticsStats = {
  averageOrderValue: 1425,
  aovChange: 6.4,
  conversionRate: 3.8,
}

export const aiSuggestedQuestions = [
  "How much did I sell today?",
  "What are my best sellers?",
  "Which products need restocking?",
  "Who are my top customers?",
]

export const aiAssistantHistory: AiChatMessage[] = [
  {
    id: "ai1",
    role: "user",
    createdAt: "2026-08-08T08:30:00Z",
    blocks: [{ type: "text", text: "How much did I sell today?" }],
  },
  {
    id: "ai2",
    role: "assistant",
    createdAt: "2026-08-08T08:30:05Z",
    blocks: [
      {
        type: "text",
        text: "Here's today's performance so far:",
      },
      {
        type: "stat",
        label: "Today's revenue",
        value: "$6,840",
        hint: "+18% vs yesterday",
      },
      {
        type: "text",
        text: "You've completed 12 orders. WhatsApp is driving 5 of them.",
      },
    ],
  },
  {
    id: "ai3",
    role: "user",
    createdAt: "2026-08-08T09:10:00Z",
    blocks: [{ type: "text", text: "Which products need restocking?" }],
  },
  {
    id: "ai4",
    role: "assistant",
    createdAt: "2026-08-08T09:10:08Z",
    blocks: [
      {
        type: "text",
        text: "These items are at or below their low-stock threshold:",
      },
      {
        type: "product_list",
        items: [
          { name: "Celeste Sapphire Ring", meta: "3 left · threshold 5" },
          { name: "Noir Gold Bracelet", meta: "2 left · threshold 4" },
          { name: "Midnight Tennis Bracelet", meta: "4 left · threshold 5" },
          { name: "Solstice Emerald Studs", meta: "Out of stock" },
        ],
      },
    ],
  },
  {
    id: "ai5",
    role: "user",
    createdAt: "2026-08-08T10:00:00Z",
    blocks: [{ type: "text", text: "Who are my top customers?" }],
  },
  {
    id: "ai6",
    role: "assistant",
    createdAt: "2026-08-08T10:00:06Z",
    blocks: [
      {
        type: "text",
        text: "By lifetime spend, your top customers are:",
      },
      {
        type: "product_list",
        items: [
          { name: "Sofia Alvarez", meta: "8 orders · $12,450" },
          { name: "Amelia Chen", meta: "6 orders · $8,420" },
          { name: "Priya Nair", meta: "5 orders · $5,670" },
        ],
      },
    ],
  },
]

export const businessProfile = {
  ownerName: "Sara Lee",
  email: "sara@agluxe.com",
  phone: "+233 24 000 1111",
  businessName: "AGLUXE Jewelry",
  tagline: "Fine jewelry for every occasion",
  address: "12 Independence Ave, Accra",
  currency: "USD",
  timezone: "Africa/Accra",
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

export const mockNotifications: NotificationItem[] = [
  {
    id: "n1",
    title: "Low stock alert",
    description: "Celeste Sapphire Ring has only 3 units left.",
    time: "12m ago",
    unread: true,
  },
  {
    id: "n2",
    title: "New order received",
    description: "ORD-10482 from Amelia Chen — $2,520.",
    time: "1h ago",
    unread: true,
  },
  {
    id: "n3",
    title: "Conversation reply",
    description: "Priya Nair asked about custom engraving.",
    time: "3h ago",
    unread: true,
  },
  {
    id: "n4",
    title: "Shipment delivered",
    description: "ORD-10479 marked as delivered.",
    time: "Yesterday",
    unread: false,
  },
]

/** @deprecated Use `products` — kept for search helpers that only need name/sku */
export const mockProducts = products.map((p) => ({
  id: p.id,
  name: p.name,
  sku: p.sku,
  category: p.category,
}))

export const mockOrders = orders.map((o) => ({
  id: o.id,
  number: o.orderNumber,
  customer: o.customerName,
  status: o.status,
}))

export const mockCustomers = customers.map((c) => ({
  id: c.id,
  name: c.name,
  email: c.email,
}))

export function getProductById(id: string) {
  return products.find((p) => p.id === id)
}

export function getCustomerById(id: string) {
  return customers.find((c) => c.id === id)
}

export function getOrderById(id: string) {
  return orders.find((o) => o.id === id)
}

export function getOrdersByCustomer(customerId: string) {
  return orders.filter((o) => o.customerId === customerId)
}

export function getLowStockProducts() {
  return products.filter(
    (p) =>
      p.status !== "ARCHIVED" &&
      p.status !== "DRAFT" &&
      p.stockQuantity <= p.lowStockThreshold
  )
}

export function getConversationById(id: string) {
  return conversations.find((c) => c.id === id)
}

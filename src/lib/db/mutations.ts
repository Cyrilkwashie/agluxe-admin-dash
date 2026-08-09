import { createClient } from "@/lib/supabase/client"
import type {
  MovementType,
  OrderSource,
  OrderStatus,
  ProductStatus,
} from "@/lib/types"

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export async function createCustomer(input: {
  name: string
  phone?: string
  email?: string
  address?: string
  city?: string
  region?: string
  notes?: string
  preferredChannel?: OrderSource
}) {
  const supabase = createClient()
  const name = input.name.trim()
  if (!name) throw new Error("Name is required")

  const { data, error } = await supabase
    .from("customers")
    .insert({
      name,
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      address: input.address?.trim() || null,
      city: input.city?.trim() || null,
      region: input.region?.trim() || null,
      notes: input.notes?.trim() || null,
      preferred_channel: input.preferredChannel ?? "MANUAL",
    })
    .select("id")
    .single()

  if (error) throw error
  return data.id as string
}

export async function upsertProduct(input: {
  id?: string
  name: string
  sku: string
  categoryId: string
  description: string
  costPrice: number
  sellingPrice: number
  stockQuantity: number
  lowStockThreshold: number
  status: ProductStatus
}) {
  const supabase = createClient()
  const payload = {
    name: input.name,
    sku: input.sku,
    slug: slugify(input.name) || `product-${Date.now()}`,
    category_id: input.categoryId || null,
    description: input.description,
    cost_price: input.costPrice,
    selling_price: input.sellingPrice,
    stock_quantity: input.stockQuantity,
    low_stock_threshold: input.lowStockThreshold,
    status: input.status,
  }

  if (input.id) {
    const { error } = await supabase
      .from("products")
      .update(payload)
      .eq("id", input.id)
    if (error) throw error
    return input.id
  }

  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select("id")
    .single()
  if (error) throw error
  return data.id as string
}

export async function archiveProducts(ids: string[]) {
  const supabase = createClient()
  const { error } = await supabase
    .from("products")
    .update({ status: "ARCHIVED" })
    .in("id", ids)
  if (error) throw error
}

export async function setProductsStatus(ids: string[], status: ProductStatus) {
  const supabase = createClient()
  const { error } = await supabase
    .from("products")
    .update({ status })
    .in("id", ids)
  if (error) throw error
}

export async function adjustStock(input: {
  productId: string
  type: MovementType
  quantity: number
  reason: string
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("stock_quantity, low_stock_threshold, status")
    .eq("id", input.productId)
    .single()
  if (productError) throw productError

  const previous = product.stock_quantity
  let delta = input.quantity
  if (input.type === "SALE" || input.type === "DAMAGE") {
    delta = -Math.abs(input.quantity)
  } else if (input.type === "PURCHASE" || input.type === "RETURN") {
    delta = Math.abs(input.quantity)
  }

  const next = Math.max(0, previous + delta)
  const status =
    next === 0 && product.status === "ACTIVE" ? "OUT_OF_STOCK" : product.status

  const { error: updateError } = await supabase
    .from("products")
    .update({ stock_quantity: next, status })
    .eq("id", input.productId)
  if (updateError) throw updateError

  const { error: movementError } = await supabase
    .from("inventory_movements")
    .insert({
      product_id: input.productId,
      type: input.type,
      quantity: delta,
      previous_quantity: previous,
      new_quantity: next,
      reason: input.reason,
      user_id: user?.id ?? null,
    })
  if (movementError) throw movementError
}

export async function updateOrderStatus(ids: string[], status: OrderStatus) {
  const supabase = createClient()
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .in("id", ids)
  if (error) throw error
}

export async function createOrder(input: {
  customerId: string
  source?: OrderSource
  items: {
    productId: string
    productName: string
    quantity: number
    unitPrice: number
  }[]
  discount?: number
  deliveryFee?: number
}) {
  const supabase = createClient()
  const subtotal = input.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  )
  const discount = input.discount ?? 0
  const deliveryFee = input.deliveryFee ?? 0
  const total = subtotal - discount + deliveryFee
  const orderNumber = `ORD-${Date.now().toString().slice(-6)}`

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_id: input.customerId,
      source: input.source ?? "MANUAL",
      status: "PENDING",
      payment_status: "PENDING",
      subtotal,
      discount,
      delivery_fee: deliveryFee,
      total,
    })
    .select("id")
    .single()
  if (error) throw error

  const { error: itemsError } = await supabase.from("order_items").insert(
    input.items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      product_name: item.productName,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      total: item.quantity * item.unitPrice,
    }))
  )
  if (itemsError) throw itemsError

  // Decrement stock for each line
  for (const item of input.items) {
    await adjustStock({
      productId: item.productId,
      type: "SALE",
      quantity: item.quantity,
      reason: `Order ${orderNumber}`,
    })
  }

  return order.id as string
}

export async function markNotificationsRead(ids?: string[]) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  let query = supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", user.id)

  if (ids?.length) {
    query = query.in("id", ids)
  }

  const { error } = await query
  if (error) throw error
}

export async function takeOverConversation(id: string) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { error } = await supabase
    .from("conversations")
    .update({
      ai_enabled: false,
      assigned_to: user?.id ?? null,
      last_message_at: new Date().toISOString(),
    })
    .eq("id", id)
  if (error) throw error

  await supabase.from("messages").insert({
    conversation_id: id,
    sender_type: "SYSTEM",
    message_type: "SYSTEM",
    content: "You took over this conversation.",
  })
}

export async function handBackConversation(id: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from("conversations")
    .update({
      ai_enabled: true,
      assigned_to: null,
      last_message_at: new Date().toISOString(),
    })
    .eq("id", id)
  if (error) throw error

  await supabase.from("messages").insert({
    conversation_id: id,
    sender_type: "SYSTEM",
    message_type: "SYSTEM",
    content: "Conversation handed back to AI.",
  })
}

export async function sendAdminMessage(conversationId: string, content: string) {
  const supabase = createClient()
  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_type: "ADMIN",
    message_type: "TEXT",
    content,
  })
  if (error) throw error

  await supabase
    .from("conversations")
    .update({ last_message_at: new Date().toISOString() })
    .eq("id", conversationId)
}

export async function upsertCategory(name: string) {
  const supabase = createClient()
  const slug = slugify(name) || `category-${Date.now()}`
  const { error } = await supabase.from("categories").insert({ name, slug })
  if (error) throw error
}

export async function updateBusinessProfile(input: {
  fullName?: string
  businessName?: string
  tagline?: string
  address?: string
  currency?: string
  timezone?: string
  phone?: string
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not signed in")

  if (input.fullName) {
    await supabase
      .from("profiles")
      .update({ full_name: input.fullName })
      .eq("id", user.id)
  }

  const settings: Record<string, unknown> = {}
  if (input.businessName) settings.business_name = input.businessName
  if (input.tagline) settings.tagline = input.tagline
  if (input.address) settings.address = input.address
  if (input.currency) settings.currency = input.currency
  if (input.timezone) settings.timezone = input.timezone
  if (input.phone) settings.phone = input.phone

  for (const [key, value] of Object.entries(settings)) {
    await supabase.from("business_settings").upsert({
      key,
      value: value as never,
      updated_at: new Date().toISOString(),
    })
  }
}


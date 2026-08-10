import { loadEnvConfig } from "@next/env"

import { createServiceClient } from "@/lib/supabase/service"
import { displayPhone, normalizePhone } from "@/lib/whatsapp/env"
import { sendWhatsAppText } from "@/lib/whatsapp/client"

loadEnvConfig(process.cwd())

type InboundText = {
  from: string
  messageId: string
  text: string
  contactName?: string
}

async function findCustomerByPhone(
  supabase: ReturnType<typeof createServiceClient>,
  waId: string
) {
  const digits = normalizePhone(waId)
  const variants = [
    digits,
    `+${digits}`,
    displayPhone(waId),
  ]

  const { data } = await supabase.from("customers").select("*").limit(200)
  const match = (data ?? []).find((c) => {
    const phone = normalizePhone(c.phone ?? "")
    return phone && (phone === digits || phone.endsWith(digits) || digits.endsWith(phone))
  })
  if (match) return match

  // Try exact match on common formats
  for (const v of variants) {
    const { data: row } = await supabase
      .from("customers")
      .select("*")
      .eq("phone", v)
      .maybeSingle()
    if (row) return row
  }
  return null
}

export async function upsertInboundCustomer(input: {
  waId: string
  contactName?: string
}) {
  const supabase = createServiceClient()
  const existing = await findCustomerByPhone(supabase, input.waId)
  if (existing) return existing

  const name =
    input.contactName?.trim() || `WhatsApp ${displayPhone(input.waId)}`

  const { data, error } = await supabase
    .from("customers")
    .insert({
      name,
      phone: displayPhone(input.waId),
      preferred_channel: "WHATSAPP",
    })
    .select("*")
    .single()

  if (error) throw error
  return data
}

export async function getOrOpenConversation(customerId: string) {
  const supabase = createServiceClient()

  const { data: open } = await supabase
    .from("conversations")
    .select("*")
    .eq("customer_id", customerId)
    .eq("channel", "WHATSAPP")
    .eq("status", "OPEN")
    .order("last_message_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (open) return open

  const { data, error } = await supabase
    .from("conversations")
    .insert({
      customer_id: customerId,
      channel: "WHATSAPP",
      status: "OPEN",
      ai_enabled: true,
      last_message_at: new Date().toISOString(),
    })
    .select("*")
    .single()

  if (error) throw error
  return data
}

export async function saveInboundMessage(input: InboundText) {
  const supabase = createServiceClient()
  const customer = await upsertInboundCustomer({
    waId: input.from,
    contactName: input.contactName,
  })
  const conversation = await getOrOpenConversation(customer.id)

  // Dedupe by WhatsApp message id
  const { data: existingRows } = await supabase
    .from("messages")
    .select("id, metadata")
    .eq("conversation_id", conversation.id)
    .order("created_at", { ascending: false })
    .limit(30)

  const duplicate = (existingRows ?? []).some((row) => {
    const meta = row.metadata as { wa_message_id?: string } | null
    return meta?.wa_message_id === input.messageId
  })

  if (duplicate) {
    return { conversation, customer, duplicate: true as const }
  }

  const { error } = await supabase.from("messages").insert({
    conversation_id: conversation.id,
    sender_type: "CUSTOMER",
    message_type: "TEXT",
    content: input.text,
    metadata: {
      wa_message_id: input.messageId,
      wa_from: input.from,
    },
  })
  if (error) throw error

  await supabase
    .from("conversations")
    .update({
      last_message_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status: "OPEN",
    })
    .eq("id", conversation.id)

  return { conversation, customer, duplicate: false as const }
}

async function buildShopSnippet() {
  const supabase = createServiceClient()
  const { data: products } = await supabase
    .from("products")
    .select("name, selling_price, stock_quantity, status")
    .eq("status", "ACTIVE")
    .limit(20)

  const lines = (products ?? []).map(
    (p) =>
      `${p.name}: ${p.selling_price} (${p.stock_quantity} in stock)`
  )
  return lines.join("\n") || "No active products listed yet."
}

export async function maybeReplyWithAi(input: {
  conversationId: string
  customerName: string
  customerMessage: string
  toWaId: string
  aiEnabled: boolean
}) {
  if (!input.aiEnabled) return null

  const apiKey = process.env.DEEPSEEK_API_KEY?.trim()
  const baseUrl = (
    process.env.DEEPSEEK_BASE_URL?.trim() || "https://api.deepseek.com"
  ).replace(/\/+$/, "")
  const model = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat"

  if (!apiKey) {
    return null
  }

  const catalog = await buildShopSnippet()
  const system = [
    "You are AGLUXE, a friendly jewelry shop assistant on WhatsApp.",
    "Reply like a real person in a short chat message. No markdown, no asterisks, no dashes as bullets.",
    "Help with products, stock, prices, and orders. If unsure, offer to have a human follow up.",
    "Keep replies under 80 words when possible.",
    "",
    "Active catalog:",
    catalog,
  ].join("\n")

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      messages: [
        { role: "system", content: system },
        {
          role: "user",
          content: `${input.customerName} says: ${input.customerMessage}`,
        },
      ],
    }),
  })

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  const reply =
    data.choices?.[0]?.message?.content?.trim() ||
    "Thanks for your message — a team member will follow up shortly."

  const waId = await sendWhatsAppText(input.toWaId, reply)
  const supabase = createServiceClient()

  await supabase.from("messages").insert({
    conversation_id: input.conversationId,
    sender_type: "AI",
    message_type: "TEXT",
    content: reply,
    metadata: { wa_message_id: waId, via: "auto_reply" },
  })

  await supabase
    .from("conversations")
    .update({ last_message_at: new Date().toISOString() })
    .eq("id", input.conversationId)

  try {
    await supabase.from("ai_actions").insert({
      conversation_id: input.conversationId,
      action: "whatsapp_auto_reply",
      input: { message: input.customerMessage },
      output: { reply },
      success: true,
    })
  } catch {
    // best-effort
  }

  return reply
}

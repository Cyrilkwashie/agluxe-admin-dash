import { loadEnvConfig } from "@next/env"
import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"
import { normalizePhone } from "@/lib/whatsapp/env"
import { sendWhatsAppText } from "@/lib/whatsapp/client"

export const runtime = "nodejs"

loadEnvConfig(process.cwd())

type Body = {
  conversationId?: string
  content?: string
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const conversationId = body.conversationId?.trim()
  const content = body.content?.trim()
  if (!conversationId || !content) {
    return NextResponse.json(
      { error: "conversationId and content are required" },
      { status: 400 }
    )
  }

  const { data: conversation, error: convError } = await supabase
    .from("conversations")
    .select("id, customer_id, customers(phone)")
    .eq("id", conversationId)
    .maybeSingle()

  if (convError || !conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
  }

  const phone =
    (conversation.customers as { phone?: string | null } | null)?.phone ?? ""
  const waId = normalizePhone(phone)
  if (!waId) {
    return NextResponse.json(
      { error: "Customer has no WhatsApp phone number" },
      { status: 400 }
    )
  }

  try {
    const waMessageId = await sendWhatsAppText(waId, content)

    const { error: msgError } = await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_type: "ADMIN",
      message_type: "TEXT",
      content,
      metadata: { wa_message_id: waMessageId, via: "admin" },
    })
    if (msgError) throw msgError

    await supabase
      .from("conversations")
      .update({
        last_message_at: new Date().toISOString(),
        ai_enabled: false,
        assigned_to: user.id,
      })
      .eq("id", conversationId)

    return NextResponse.json({ ok: true, waMessageId })
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to send WhatsApp message",
      },
      { status: 502 }
    )
  }
}

import { createHmac, timingSafeEqual } from "crypto"
import { loadEnvConfig } from "@next/env"

import { getWhatsAppEnv } from "@/lib/whatsapp/env"
import {
  maybeReplyWithAi,
  saveInboundMessage,
} from "@/lib/whatsapp/inbound"

export const runtime = "nodejs"
export const maxDuration = 60

loadEnvConfig(process.cwd())

type WaChange = {
  value?: {
    contacts?: { profile?: { name?: string }; wa_id?: string }[]
    messages?: {
      from?: string
      id?: string
      timestamp?: string
      type?: string
      text?: { body?: string }
    }[]
  }
}

function verifySignature(rawBody: string, signatureHeader: string | null) {
  const { appSecret } = getWhatsAppEnv()
  if (!appSecret) return true
  if (!signatureHeader?.startsWith("sha256=")) return false

  const expected = createHmac("sha256", appSecret)
    .update(rawBody)
    .digest("hex")
  const received = signatureHeader.slice("sha256=".length)

  try {
    const a = Buffer.from(expected, "hex")
    const b = Buffer.from(received, "hex")
    return a.length === b.length && timingSafeEqual(a, b)
  } catch {
    return false
  }
}

/** Meta webhook verification */
export async function GET(request: Request) {
  const { verifyToken } = getWhatsAppEnv()
  const url = new URL(request.url)
  const mode = url.searchParams.get("hub.mode")
  const token = url.searchParams.get("hub.verify_token")
  const challenge = url.searchParams.get("hub.challenge")

  if (!verifyToken) {
    return new Response("WHATSAPP_VERIFY_TOKEN not set", { status: 500 })
  }

  if (mode === "subscribe" && token === verifyToken && challenge) {
    return new Response(challenge, { status: 200 })
  }

  return new Response("Forbidden", { status: 403 })
}

/** Inbound WhatsApp messages */
export async function POST(request: Request) {
  const rawBody = await request.text()
  const signature = request.headers.get("x-hub-signature-256")

  if (!verifySignature(rawBody, signature)) {
    return new Response("Invalid signature", { status: 401 })
  }

  let payload: { entry?: { changes?: WaChange[] }[] }
  try {
    payload = JSON.parse(rawBody) as { entry?: { changes?: WaChange[] }[] }
  } catch {
    return new Response("Invalid JSON", { status: 400 })
  }

  try {
    for (const entry of payload.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change.value
        const messages = value?.messages ?? []
        const contactName = value?.contacts?.[0]?.profile?.name

        for (const message of messages) {
          if (!message.from || !message.id) continue
          if (message.type && message.type !== "text") {
            // Acknowledge non-text; store a short note
            const note =
              message.type === "image"
                ? "[Customer sent an image]"
                : message.type === "audio"
                  ? "[Customer sent an audio message]"
                  : `[Customer sent a ${message.type} message]`

            const saved = await saveInboundMessage({
              from: message.from,
              messageId: message.id,
              text: note,
              contactName,
            })

            if (!saved.duplicate && saved.conversation.ai_enabled) {
              await maybeReplyWithAi({
                conversationId: saved.conversation.id,
                customerName: saved.customer.name,
                customerMessage: note,
                toWaId: message.from,
                aiEnabled: true,
              })
            }
            continue
          }

          const text = message.text?.body?.trim()
          if (!text) continue

          const saved = await saveInboundMessage({
            from: message.from,
            messageId: message.id,
            text,
            contactName,
          })

          if (saved.duplicate) continue

          if (saved.conversation.ai_enabled) {
            await maybeReplyWithAi({
              conversationId: saved.conversation.id,
              customerName: saved.customer.name,
              customerMessage: text,
              toWaId: message.from,
              aiEnabled: true,
            })
          }
        }
      }
    }
  } catch (error) {
    console.error("[whatsapp webhook]", error)
    // Still 200 so Meta doesn't retry forever on our bugs during setup —
    // but log for debugging. Re-throw only for clear config errors.
    const message = error instanceof Error ? error.message : "Webhook error"
    if (
      message.includes("SUPABASE_SERVICE_ROLE_KEY") ||
      message.includes("WHATSAPP_")
    ) {
      return Response.json({ error: message }, { status: 500 })
    }
  }

  return new Response("EVENT_RECEIVED", { status: 200 })
}

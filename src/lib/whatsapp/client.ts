import { getWhatsAppEnv } from "@/lib/whatsapp/env"

export async function sendWhatsAppText(toWaId: string, body: string) {
  const { token, phoneNumberId, apiVersion } = getWhatsAppEnv()
  if (!token || !phoneNumberId) {
    throw new Error(
      "WhatsApp is not configured. Set WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID in .env.local."
    )
  }

  const to = toWaId.replace(/\D/g, "")
  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { preview_url: false, body },
      }),
    }
  )

  const data = (await response.json()) as {
    error?: { message?: string }
    messages?: { id?: string }[]
  }

  if (!response.ok) {
    throw new Error(
      data.error?.message || `WhatsApp send failed (${response.status})`
    )
  }

  return data.messages?.[0]?.id ?? null
}

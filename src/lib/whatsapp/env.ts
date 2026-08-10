export function getWhatsAppEnv() {
  const env = process.env
  return {
    token: env["WHATSAPP_TOKEN"]?.trim() ?? "",
    phoneNumberId: env["WHATSAPP_PHONE_NUMBER_ID"]?.trim() ?? "",
    verifyToken: env["WHATSAPP_VERIFY_TOKEN"]?.trim() ?? "",
    appSecret: env["WHATSAPP_APP_SECRET"]?.trim() ?? "",
    apiVersion: env["WHATSAPP_API_VERSION"]?.trim() || "v21.0",
  }
}

export function normalizePhone(input: string) {
  const digits = input.replace(/\D/g, "")
  return digits
}

export function displayPhone(waId: string) {
  const digits = normalizePhone(waId)
  return digits ? `+${digits}` : waId
}

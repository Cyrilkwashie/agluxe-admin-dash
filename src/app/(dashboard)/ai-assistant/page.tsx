import type { Metadata } from "next"

import { AiAssistantChat } from "@/components/ai-assistant/ai-assistant-chat"

export const metadata: Metadata = {
  title: "AI Assistant",
}

export default function AiAssistantPage() {
  return <AiAssistantChat />
}

import type { Metadata } from "next"

import { OrderDetail } from "@/components/orders/order-detail"

export const metadata: Metadata = {
  title: "Order detail",
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <OrderDetail orderId={id} />
}

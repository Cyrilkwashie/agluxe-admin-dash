import type { Metadata } from "next"
import Link from "next/link"

import { OrderDetail } from "@/components/orders/order-detail"
import { Button } from "@/components/ui/button"
import { getOrderById } from "@/lib/mock-data"

export const metadata: Metadata = {
  title: "Order detail",
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const order = getOrderById(id)

  if (!order) {
    return (
      <div className="flex flex-col items-start gap-4 py-16">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Order not found
          </h1>
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t find an order with id{" "}
            <span className="font-medium text-foreground">{id}</span>.
          </p>
        </div>
        <Button render={<Link href="/orders" />}>Back to orders</Button>
      </div>
    )
  }

  return <OrderDetail order={order} />
}

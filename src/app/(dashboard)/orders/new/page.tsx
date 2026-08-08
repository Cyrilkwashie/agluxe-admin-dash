import type { Metadata } from "next"
import Link from "next/link"

import { CreateOrderForm } from "@/components/orders/create-order-form"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Create order",
}

export default function CreateOrderPage() {
  return (
    <div>
      <PageHeader
        title="Create order"
        description="Build a draft order with mock data — nothing is saved."
        actions={
          <Button variant="outline" render={<Link href="/orders" />}>
            Cancel
          </Button>
        }
      />
      <CreateOrderForm />
    </div>
  )
}

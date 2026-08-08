import type { Metadata } from "next"
import Link from "next/link"
import { Plus } from "lucide-react"

import { OrdersTable } from "@/components/orders/orders-table"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Orders",
}

export default function OrdersPage() {
  return (
    <div>
      <PageHeader
        title="Orders"
        description="Sales pipeline from pending to delivered."
        actions={
          <Button render={<Link href="/orders/new" />}>
            <Plus data-icon="inline-start" />
            Create order
          </Button>
        }
      />
      <OrdersTable />
    </div>
  )
}

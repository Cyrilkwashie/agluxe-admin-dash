import type { Metadata } from "next"
import Link from "next/link"

import { CustomerDetail } from "@/components/customers/customer-detail"
import { Button } from "@/components/ui/button"
import { getCustomerById } from "@/lib/mock-data"

export const metadata: Metadata = {
  title: "Customer detail",
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const customer = getCustomerById(id)

  if (!customer) {
    return (
      <div className="flex flex-col items-start gap-4 py-16">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Customer not found
          </h1>
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t find a customer with id{" "}
            <span className="font-medium text-foreground">{id}</span>.
          </p>
        </div>
        <Button render={<Link href="/customers" />}>Back to customers</Button>
      </div>
    )
  }

  return <CustomerDetail customer={customer} />
}

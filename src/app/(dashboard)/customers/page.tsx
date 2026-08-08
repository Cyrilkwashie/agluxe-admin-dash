import type { Metadata } from "next"

import { CustomersTable } from "@/components/customers/customers-table"
import { PageHeader } from "@/components/shared/page-header"

export const metadata: Metadata = {
  title: "Customers",
}

export default function CustomersPage() {
  return (
    <div>
      <PageHeader
        title="Customers"
        description="Client profiles, preferences, and purchase history."
      />
      <CustomersTable />
    </div>
  )
}

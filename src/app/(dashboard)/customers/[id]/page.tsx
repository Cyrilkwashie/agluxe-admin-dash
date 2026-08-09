import type { Metadata } from "next"

import { CustomerDetail } from "@/components/customers/customer-detail"

export const metadata: Metadata = {
  title: "Customer detail",
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <CustomerDetail customerId={id} />
}

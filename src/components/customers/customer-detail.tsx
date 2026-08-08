import type { ReactNode } from "react"
import Link from "next/link"

import { EmptyState, PageHeader, Panel } from "@/components/shared/page-header"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  SourceBadge,
} from "@/components/shared/status-badges"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  initials,
  sentenceCaseStatus,
} from "@/lib/format"
import {
  getOrdersByCustomer,
  type Customer,
} from "@/lib/mock-data"

export function CustomerDetail({ customer }: { customer: Customer }) {
  const orderHistory = getOrdersByCustomer(customer.id)

  return (
    <div className="space-y-4">
      <PageHeader
        title={customer.name}
        description={`${customer.city}, ${customer.region}`}
        actions={
          <Button variant="outline" render={<Link href="/customers" />}>
            Back to customers
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Panel>
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <Avatar size="lg">
                <AvatarFallback>{initials(customer.name)}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{customer.name}</CardTitle>
                <CardDescription>
                  Preferred {sentenceCaseStatus(customer.preferredChannel)}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-4 text-sm">
            <ProfileRow label="Phone" value={customer.phone} />
            <ProfileRow label="Email" value={customer.email} />
            <ProfileRow
              label="Address"
              value={`${customer.address}, ${customer.city}, ${customer.region}`}
            />
            <ProfileRow
              label="Channel"
              value={<SourceBadge source={customer.preferredChannel} />}
            />
            <ProfileRow
              label="Orders"
              value={String(customer.totalOrders)}
            />
            <ProfileRow
              label="Total spent"
              value={formatCurrency(customer.totalSpent)}
            />
            <ProfileRow
              label="Last order"
              value={formatDate(customer.lastOrderDate)}
            />
            {customer.notes && (
              <div className="space-y-1 border-t pt-3">
                <p className="text-muted-foreground">Notes</p>
                <p className="text-foreground">{customer.notes}</p>
              </div>
            )}
          </CardContent>
        </Panel>

        <Panel>
          <CardHeader className="border-b">
            <CardTitle>Order history</CardTitle>
            <CardDescription>
              {orderHistory.length} order
              {orderHistory.length === 1 ? "" : "s"} on record
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0 pt-0">
            {orderHistory.length === 0 ? (
              <EmptyState
                title="No orders yet"
                description="Orders for this customer will show up here."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-4">Order</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="px-4">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderHistory.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="px-4 font-medium">
                        <Link
                          href={`/orders/${order.id}`}
                          className="hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDateTime(order.createdAt)}
                      </TableCell>
                      <TableCell>
                        <SourceBadge source={order.source} />
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium">
                        {formatCurrency(order.total)}
                      </TableCell>
                      <TableCell>
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </TableCell>
                      <TableCell className="px-4">
                        <OrderStatusBadge status={order.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Panel>
      </div>
    </div>
  )
}

function ProfileRow({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right text-foreground">{value}</dd>
    </div>
  )
}

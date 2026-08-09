"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Check } from "lucide-react"
import { toast } from "sonner"

import { FadeIn, TableSkeleton } from "@/components/shared/motion"
import { PageHeader, Panel } from "@/components/shared/page-header"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  SourceBadge,
} from "@/components/shared/status-badge"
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
import { fetchCustomerById, fetchOrderById } from "@/lib/db/queries"
import {
  formatCurrency,
  formatDateTime,
  initials,
  sentenceCaseStatus,
} from "@/lib/format"
import type { Customer, Order, OrderStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const LIFECYCLE: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY",
  "DISPATCHED",
  "DELIVERED",
]

function StatusStepper({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED" || status === "REFUNDED") {
    return (
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Order lifecycle</p>
        <OrderStatusBadge status={status} />
      </div>
    )
  }

  const currentIndex = LIFECYCLE.indexOf(status)

  return (
    <ol className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-0">
      {LIFECYCLE.map((step, index) => {
        const done = index < currentIndex
        const current = index === currentIndex
        return (
          <li
            key={step}
            className="relative flex flex-1 items-start gap-3 sm:flex-col sm:items-center sm:gap-2 sm:px-1"
          >
            {index < LIFECYCLE.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-3.5 left-7 h-px w-[calc(100%-1.75rem)] max-sm:hidden",
                  done || current ? "bg-primary/50" : "bg-border"
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium ring-2 ring-background",
                done && "bg-primary text-primary-foreground",
                current && "bg-primary text-primary-foreground",
                !done && !current && "bg-muted text-muted-foreground"
              )}
            >
              {done ? <Check className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                "text-xs font-medium sm:text-center",
                current ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {sentenceCaseStatus(step)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function OrderDetailContent({
  order,
  customer,
}: {
  order: Order
  customer: Customer | null
}) {
  return (
    <FadeIn className="space-y-4">
      <PageHeader
        title={order.orderNumber}
        description={`Placed ${formatDateTime(order.createdAt)} · Updated ${formatDateTime(order.updatedAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SourceBadge source={order.source} />
            <PaymentStatusBadge status={order.paymentStatus} />
            <OrderStatusBadge status={order.status} />
            <Button variant="outline" render={<Link href="/orders" />}>
              Back to orders
            </Button>
          </div>
        }
      />

      <Panel>
        <CardHeader className="border-b">
          <CardTitle>Status</CardTitle>
          <CardDescription>Track progress through fulfillment.</CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <StatusStepper status={order.status} />
        </CardContent>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Panel>
          <CardHeader className="border-b">
            <CardTitle>Line items</CardTitle>
            <CardDescription>
              {order.items.length} product
              {order.items.length === 1 ? "" : "s"} in this order
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0 pt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit</TableHead>
                  <TableHead className="px-4 text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="px-4 font-medium">
                      {item.productName}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(item.unitPrice)}
                    </TableCell>
                    <TableCell className="px-4 text-right tabular-nums font-medium">
                      {formatCurrency(item.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <CardHeader className="border-b">
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex items-center gap-3">
                <Avatar size="lg">
                  <AvatarFallback>
                    {initials(order.customerName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  {order.customerId ? (
                    <Link
                      href={`/customers/${order.customerId}`}
                      className="font-medium text-foreground hover:underline"
                    >
                      {order.customerName}
                    </Link>
                  ) : (
                    <p className="font-medium text-foreground">
                      {order.customerName}
                    </p>
                  )}
                  <p className="truncate text-sm text-muted-foreground">
                    {order.customerEmail}
                  </p>
                </div>
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="text-right text-foreground">
                    {order.customerPhone}
                  </dd>
                </div>
                {customer && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Address</dt>
                    <dd className="text-right text-foreground">
                      {customer.address}, {customer.city}
                    </dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Panel>

          <Panel>
            <CardHeader className="border-b">
              <CardTitle>Totals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Discount</span>
                <span className="tabular-nums">
                  {order.discount > 0
                    ? `−${formatCurrency(order.discount)}`
                    : formatCurrency(0)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Delivery</span>
                <span className="tabular-nums">
                  {formatCurrency(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-t pt-2 font-medium">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </CardContent>
          </Panel>
        </div>
      </div>
    </FadeIn>
  )
}

export function OrderDetail({
  orderId,
  order: initialOrder,
}: {
  orderId?: string
  order?: Order
}) {
  const [loading, setLoading] = useState(!initialOrder)
  const [order, setOrder] = useState<Order | null>(initialOrder ?? null)
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [notFound, setNotFound] = useState(false)

  const load = useCallback(async () => {
    const id = orderId ?? initialOrder?.id
    if (!id) {
      setNotFound(true)
      setLoading(false)
      return
    }

    try {
      const nextOrder = initialOrder ?? (await fetchOrderById(id))
      if (!nextOrder) {
        setNotFound(true)
        setOrder(null)
        setCustomer(null)
        return
      }
      setOrder(nextOrder)
      if (nextOrder.customerId) {
        const nextCustomer = await fetchCustomerById(nextOrder.customerId)
        setCustomer(nextCustomer)
      } else {
        setCustomer(null)
      }
    } catch {
      toast.error("Failed to load order")
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }, [orderId, initialOrder])

  useEffect(() => {
    void load()
  }, [load])

  if (loading) {
    return <TableSkeleton rows={6} cols={4} />
  }

  if (notFound || !order) {
    const id = orderId ?? initialOrder?.id ?? "unknown"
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

  return <OrderDetailContent order={order} customer={customer} />
}

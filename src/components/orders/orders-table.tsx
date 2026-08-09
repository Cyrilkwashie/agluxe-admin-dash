"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { FadeIn, TableSkeleton } from "@/components/shared/motion"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  SourceBadge,
} from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useDashboardRealtime } from "@/hooks/use-dashboard-realtime"
import { updateOrderStatus } from "@/lib/db/mutations"
import { fetchOrders } from "@/lib/db/queries"
import { exportToCsv } from "@/lib/export-csv"
import { formatCurrency, sentenceCaseStatus } from "@/lib/format"
import type { Order, OrderStatus } from "@/lib/types"

const STATUS_FILTERS: Array<OrderStatus | "ALL"> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
]

export function OrdersTable() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const load = useCallback(async () => {
    try {
      const data = await fetchOrders()
      setOrders(data)
    } catch {
      toast.error("Failed to load orders")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useDashboardRealtime({
    onNewOrder: () => {
      void load()
    },
  })

  const filtered = useMemo(
    () =>
      statusFilter === "ALL"
        ? orders
        : orders.filter((order) => order.status === statusFilter),
    [orders, statusFilter]
  )

  const columns: DataTableColumn<Order>[] = [
    {
      id: "order",
      header: "Order",
      cell: (order) => (
        <Link
          href={`/orders/${order.id}`}
          className="font-medium text-foreground hover:underline"
        >
          {order.orderNumber}
        </Link>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      cell: (order) => (
        <Link
          href={`/customers/${order.customerId}`}
          className="hover:underline"
        >
          {order.customerName}
        </Link>
      ),
    },
    {
      id: "source",
      header: "Source",
      cell: (order) => <SourceBadge source={order.source} />,
    },
    {
      id: "items",
      header: "Items",
      headerClassName: "text-right",
      className: "text-right tabular-nums",
      cell: (order) =>
        order.items.reduce((sum, item) => sum + item.quantity, 0),
    },
    {
      id: "total",
      header: "Total",
      headerClassName: "text-right",
      className: "text-right tabular-nums font-medium",
      cell: (order) => formatCurrency(order.total),
    },
    {
      id: "payment",
      header: "Payment",
      cell: (order) => <PaymentStatusBadge status={order.paymentStatus} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (order) => <OrderStatusBadge status={order.status} />,
    },
  ]

  async function updateSelectedStatus(status: OrderStatus, label: string) {
    const ids = [...selectedIds]
    if (ids.length === 0) return
    try {
      await updateOrderStatus(ids, status)
      toast.success(
        `${label} for ${ids.length} order${ids.length === 1 ? "" : "s"}`
      )
      setSelectedIds(new Set())
      await load()
    } catch {
      toast.error("Failed to update order status")
    }
  }

  function handleExport() {
    exportToCsv(
      "orders.csv",
      filtered.map((order) => ({
        orderNumber: order.orderNumber,
        customer: order.customerName,
        source: order.source,
        items: order.items.reduce((sum, item) => sum + item.quantity, 0),
        total: order.total,
        paymentStatus: order.paymentStatus,
        status: order.status,
        createdAt: order.createdAt,
      }))
    )
    toast.success(
      `Exported ${filtered.length} order${filtered.length === 1 ? "" : "s"}`
    )
  }

  if (loading) {
    return <TableSkeleton rows={8} cols={7} />
  }

  return (
    <FadeIn className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Status</span>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            if (value) {
              setStatusFilter(value as OrderStatus | "ALL")
              setSelectedIds(new Set())
            }
          }}
        >
          <SelectTrigger className="min-w-40">
            <SelectValue>
              {(value) =>
                value === "ALL" || !value
                  ? "All statuses"
                  : sentenceCaseStatus(String(value))
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((status) => (
              <SelectItem key={status} value={status}>
                {status === "ALL" ? "All statuses" : sentenceCaseStatus(status)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        getRowLabel={(order) => order.orderNumber}
        onExport={handleExport}
        emptyTitle="No orders yet"
        emptyDescription="Try a different status filter or create a new order."
        emptyActionLabel="Create order"
        onEmptyAction={() => router.push("/orders/new")}
        bulkActions={
          <>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                void updateSelectedStatus("CONFIRMED", "Marked confirmed")
              }
            >
              Mark confirmed
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                void updateSelectedStatus("CANCELLED", "Marked cancelled")
              }
            >
              Mark cancelled
            </Button>
          </>
        }
      />
    </FadeIn>
  )
}

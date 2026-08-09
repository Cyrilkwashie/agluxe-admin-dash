"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"

import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { FadeIn, TableSkeleton } from "@/components/shared/motion"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { fetchCustomers } from "@/lib/db/queries"
import { exportToCsv } from "@/lib/export-csv"
import { formatCurrency, formatDate, initials } from "@/lib/format"
import type { Customer } from "@/lib/types"

export function CustomersTable() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const load = useCallback(async () => {
    try {
      const rows = await fetchCustomers()
      setCustomers(rows)
    } catch {
      toast.error("Failed to load customers")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const columns: DataTableColumn<Customer>[] = [
    {
      id: "name",
      header: "Name",
      cell: (customer) => (
        <Link
          href={`/customers/${customer.id}`}
          className="flex items-center gap-3 hover:underline"
        >
          <Avatar size="sm">
            <AvatarFallback>{initials(customer.name)}</AvatarFallback>
          </Avatar>
          <span className="font-medium text-foreground">{customer.name}</span>
        </Link>
      ),
    },
    {
      id: "phone",
      header: "Phone",
      className: "text-muted-foreground",
      cell: (customer) => customer.phone,
    },
    {
      id: "orders",
      header: "Orders",
      headerClassName: "text-right",
      className: "text-right tabular-nums",
      cell: (customer) => customer.totalOrders,
    },
    {
      id: "spent",
      header: "Total spent",
      headerClassName: "text-right",
      className: "text-right tabular-nums font-medium",
      cell: (customer) => formatCurrency(customer.totalSpent),
    },
    {
      id: "lastOrder",
      header: "Last order",
      className: "text-muted-foreground",
      cell: (customer) => formatDate(customer.lastOrderDate),
    },
  ]

  function exportRows(rows: Customer[], filename = "customers.csv") {
    if (rows.length === 0) {
      toast.message("Nothing to export")
      return
    }
    exportToCsv(
      filename,
      rows.map((customer) => ({
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        orders: customer.totalOrders,
        totalSpent: customer.totalSpent,
        lastOrder: customer.lastOrderDate,
        city: customer.city,
        preferredChannel: customer.preferredChannel,
      }))
    )
    toast.success(`Exported ${rows.length} customer${rows.length === 1 ? "" : "s"}`)
  }

  function handleExport() {
    exportRows(customers)
  }

  function handleExportSelected() {
    const rows = customers.filter((c) => selectedIds.has(c.id))
    exportRows(rows, "customers-selected.csv")
  }

  if (loading) {
    return <TableSkeleton rows={8} cols={5} />
  }

  return (
    <FadeIn>
      <DataTable
        columns={columns}
        data={customers}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        getRowLabel={(customer) => customer.name}
        onExport={handleExport}
        emptyTitle="No customers yet"
        emptyDescription="Customer profiles will appear here as orders come in."
        bulkActions={
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleExportSelected}
          >
            Export selected
          </Button>
        }
      />
    </FadeIn>
  )
}

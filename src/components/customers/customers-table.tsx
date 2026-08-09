"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { FadeIn, TableSkeleton } from "@/components/shared/motion"
import { PageHeader } from "@/components/shared/page-header"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { createCustomer } from "@/lib/db/mutations"
import { fetchCustomers } from "@/lib/db/queries"
import { exportToCsv } from "@/lib/export-csv"
import { formatCurrency, formatDate, initials } from "@/lib/format"
import type { Customer, OrderSource } from "@/lib/types"

const CHANNELS: { value: OrderSource; label: string }[] = [
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "INSTAGRAM", label: "Instagram" },
  { value: "WEBSITE", label: "Website" },
  { value: "WALK_IN", label: "Walk-in" },
  { value: "MANUAL", label: "Manual" },
]

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  region: "",
  notes: "",
  preferredChannel: "WHATSAPP" as OrderSource,
}

export function CustomersTable() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(emptyForm)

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
      cell: (customer) => customer.phone || "—",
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
      cell: (customer) =>
        customer.totalOrders > 0 ? formatDate(customer.lastOrderDate) : "—",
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
    toast.success(
      `Exported ${rows.length} customer${rows.length === 1 ? "" : "s"}`
    )
  }

  function openAdd() {
    setForm(emptyForm)
    setDialogOpen(true)
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault()
    if (!form.name.trim()) {
      toast.error("Name is required")
      return
    }

    setSaving(true)
    try {
      await createCustomer({
        name: form.name,
        phone: form.phone,
        email: form.email,
        address: form.address,
        city: form.city,
        region: form.region,
        notes: form.notes,
        preferredChannel: form.preferredChannel,
      })
      toast.success("Customer added")
      setDialogOpen(false)
      setForm(emptyForm)
      await load()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add customer"
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Client profiles, preferences, and purchase history."
        actions={
          <Button type="button" size="sm" onClick={openAdd}>
            <Plus data-icon="inline-start" />
            Add customer
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={8} cols={5} />
      ) : (
        <FadeIn>
          <DataTable
            columns={columns}
            data={customers}
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            getRowLabel={(customer) => customer.name}
            onExport={() => exportRows(customers)}
            emptyTitle="No customers yet"
            emptyDescription="Add your first client to start tracking orders and spend."
            emptyActionLabel="Add customer"
            onEmptyAction={openAdd}
            bulkActions={
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => {
                  const rows = customers.filter((c) => selectedIds.has(c.id))
                  exportRows(rows, "customers-selected.csv")
                }}
              >
                Export selected
              </Button>
            }
          />
        </FadeIn>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setForm(emptyForm)
        }}
      >
        <DialogContent className="sm:max-w-lg" showCloseButton>
          <DialogHeader>
            <DialogTitle>Add customer</DialogTitle>
            <DialogDescription>
              Save a client profile so you can attach orders and follow-ups.
            </DialogDescription>
          </DialogHeader>

          <form
            id="add-customer-form"
            onSubmit={(event) => void handleCreate(event)}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="customer-name">Name</Label>
              <Input
                id="customer-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g. Ama Mensah"
                required
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-phone">Phone</Label>
              <Input
                id="customer-phone"
                value={form.phone}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+233…"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-email">Email</Label>
              <Input
                id="customer-email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="name@email.com"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="customer-channel">Preferred channel</Label>
              <Select
                value={form.preferredChannel}
                onValueChange={(value) => {
                  if (value != null) {
                    setForm((prev) => ({
                      ...prev,
                      preferredChannel: value as OrderSource,
                    }))
                  }
                }}
              >
                <SelectTrigger id="customer-channel" className="w-full">
                  <SelectValue placeholder="Select channel" />
                </SelectTrigger>
                <SelectContent>
                  {CHANNELS.map((channel) => (
                    <SelectItem key={channel.value} value={channel.value}>
                      {channel.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="customer-address">Address</Label>
              <Input
                id="customer-address"
                value={form.address}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
                placeholder="Street or landmark"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-city">City</Label>
              <Input
                id="customer-city"
                value={form.city}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, city: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-region">Region</Label>
              <Input
                id="customer-region"
                value={form.region}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, region: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="customer-notes">Notes</Label>
              <Textarea
                id="customer-notes"
                value={form.notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Preferences, sizes, occasions…"
                rows={3}
              />
            </div>
          </form>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" form="add-customer-form" disabled={saving}>
              {saving ? "Saving…" : "Save customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

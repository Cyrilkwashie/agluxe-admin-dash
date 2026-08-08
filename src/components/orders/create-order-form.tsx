"use client"

import { useMemo, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { EmptyState, Panel } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency } from "@/lib/format"
import { customers, products } from "@/lib/mock-data"

type DraftLine = {
  key: string
  productId: string
  productName: string
  unitPrice: number
  quantity: number
}

const DELIVERY_FEE = 40
const activeProducts = products.filter((p) => p.status === "ACTIVE")

export function CreateOrderForm() {
  const router = useRouter()
  const [customerId, setCustomerId] = useState<string | null>(null)
  const [productId, setProductId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [lines, setLines] = useState<DraftLine[]>([])

  const selectedProduct = activeProducts.find((p) => p.id === productId)

  const subtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    [lines]
  )
  const discount = 0
  const total = subtotal - discount + (lines.length > 0 ? DELIVERY_FEE : 0)

  function addLine() {
    if (!selectedProduct || quantity < 1) return
    setLines((prev) => {
      const existing = prev.find((line) => line.productId === selectedProduct.id)
      if (existing) {
        return prev.map((line) =>
          line.productId === selectedProduct.id
            ? { ...line, quantity: line.quantity + quantity }
            : line
        )
      }
      return [
        ...prev,
        {
          key: `${selectedProduct.id}-${Date.now()}`,
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          unitPrice: selectedProduct.sellingPrice,
          quantity,
        },
      ]
    })
    setQuantity(1)
  }

  function removeLine(key: string) {
    setLines((prev) => prev.filter((line) => line.key !== key))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!customerId || lines.length === 0) return
    toast.success("Order created")
    router.push("/orders")
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Panel>
        <CardHeader className="border-b">
          <CardTitle>Customer</CardTitle>
          <CardDescription>Who is placing this order?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 pt-4">
          <Label htmlFor="customer">Customer</Label>
          <Select
            value={customerId}
            onValueChange={(value) => setCustomerId(value)}
          >
            <SelectTrigger id="customer" className="w-full min-w-0 max-w-md">
              <SelectValue placeholder="Select a customer" />
            </SelectTrigger>
            <SelectContent>
              {customers.map((customer) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Panel>

      <Panel>
        <CardHeader className="border-b">
          <CardTitle>Line items</CardTitle>
          <CardDescription>Add products and quantities.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1 space-y-2">
              <Label>Product</Label>
              <Select
                value={productId}
                onValueChange={(value) => setProductId(value)}
              >
                <SelectTrigger className="w-full min-w-0">
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent>
                  {activeProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} · {formatCurrency(product.sellingPrice)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full space-y-2 sm:w-28">
              <Label htmlFor="quantity">Qty</Label>
              <Input
                id="quantity"
                type="number"
                min={1}
                value={quantity}
                onChange={(event) =>
                  setQuantity(Math.max(1, Number(event.target.value) || 1))
                }
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={addLine}
              disabled={!productId}
            >
              <Plus data-icon="inline-start" />
              Add
            </Button>
          </div>

          {lines.length === 0 ? (
            <EmptyState
              title="No line items yet"
              description="Pick a product and quantity, then add it to the order."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line) => (
                  <TableRow key={line.key}>
                    <TableCell className="font-medium">
                      {line.productName}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {line.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(line.unitPrice)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium">
                      {formatCurrency(line.unitPrice * line.quantity)}
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeLine(line.key)}
                        aria-label={`Remove ${line.productName}`}
                      >
                        <Trash2 />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Panel>

      <Panel>
        <CardHeader className="border-b">
          <CardTitle>Totals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pt-4 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">Discount</span>
            <span className="tabular-nums">{formatCurrency(discount)}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">Delivery</span>
            <span className="tabular-nums">
              {formatCurrency(lines.length > 0 ? DELIVERY_FEE : 0)}
            </span>
          </div>
          <div className="flex justify-between gap-3 border-t pt-2 text-base font-medium">
            <span>Total</span>
            <span className="tabular-nums">{formatCurrency(total)}</span>
          </div>
        </CardContent>
      </Panel>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/orders")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={!customerId || lines.length === 0}>
          Create order
        </Button>
      </div>
    </form>
  )
}

"use client"

import { useMemo, useState, type FormEvent } from "react"
import { Package } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/shared/empty-state"
import { Panel } from "@/components/shared/kpi-card"
import { FadeIn, TableSkeleton } from "@/components/shared/motion"
import { PageHeader, ProductThumb } from "@/components/shared/page-header"
import {
  LowStockBadge,
  MovementTypeBadge,
} from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { useSimulatedLoading } from "@/hooks/use-simulated-loading"
import { formatDateTime, sentenceCaseStatus } from "@/lib/format"
import {
  businessProfile,
  inventoryMovements as initialMovements,
  products as initialProducts,
  type InventoryMovement,
  type MovementType,
  type Product,
} from "@/lib/mock-data"

const ADJUST_TYPES: MovementType[] = [
  "PURCHASE",
  "SALE",
  "RETURN",
  "DAMAGE",
  "ADJUSTMENT",
]

function signedQuantity(type: MovementType, quantity: number) {
  const abs = Math.abs(quantity)
  if (type === "SALE" || type === "DAMAGE") return -abs
  if (type === "PURCHASE" || type === "RETURN") return abs
  return quantity
}

export function InventoryView() {
  const loading = useSimulatedLoading()
  const [products, setProducts] = useState<Product[]>(() => [...initialProducts])
  const [movements, setMovements] = useState<InventoryMovement[]>(() => [
    ...initialMovements,
  ])
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState("1")
  const [movementType, setMovementType] = useState<MovementType>("PURCHASE")
  const [reason, setReason] = useState("")

  const stockRows = useMemo(() => {
    return [...products]
      .filter((p) => p.status !== "ARCHIVED")
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [products])

  const sortedMovements = useMemo(() => {
    return [...movements].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [movements])

  function openAdjust(product: Product) {
    setSelectedProduct(product)
    setQuantity("1")
    setMovementType("PURCHASE")
    setReason("")
    setAdjustOpen(true)
  }

  function handleAdjust(event: FormEvent) {
    event.preventDefault()
    if (!selectedProduct) return

    const raw = Number(quantity)
    if (!Number.isFinite(raw) || raw === 0) return

    const delta = signedQuantity(movementType, raw)
    const previousQuantity = selectedProduct.stockQuantity
    const newQuantity = Math.max(0, previousQuantity + delta)

    setProducts((prev) =>
      prev.map((product) =>
        product.id === selectedProduct.id
          ? {
              ...product,
              stockQuantity: newQuantity,
              status:
                newQuantity === 0 && product.status === "ACTIVE"
                  ? "OUT_OF_STOCK"
                  : newQuantity > 0 && product.status === "OUT_OF_STOCK"
                    ? "ACTIVE"
                    : product.status,
            }
          : product
      )
    )

    const movement: InventoryMovement = {
      id: `m${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      type: movementType,
      quantity: delta,
      previousQuantity,
      newQuantity,
      reason: reason.trim() || "Manual stock adjustment",
      userName: businessProfile.ownerName,
      createdAt: new Date().toISOString(),
    }

    setMovements((prev) => [movement, ...prev])
    setAdjustOpen(false)
    setSelectedProduct(null)
    toast.success("Stock adjusted")
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <PageHeader
        title="Inventory"
        description="Stock levels, movements, and replenishment."
      />

      {loading ? (
        <div className="space-y-4">
          <TableSkeleton rows={6} cols={6} />
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : (
        <FadeIn className="space-y-4">
          <Panel>
            <CardHeader className="border-b pb-4">
              <div className="flex items-center gap-2">
                <Package className="size-4 text-primary" />
                <CardTitle className="text-base">Stock levels</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {stockRows.length === 0 ? (
                <EmptyState
                  title="No products in stock"
                  description="Active products will appear here once they are available."
                  icon={Package}
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-4">Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>On hand</TableHead>
                      <TableHead>Threshold</TableHead>
                      <TableHead>Alert</TableHead>
                      <TableHead className="pr-4 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stockRows.map((product) => {
                      const isLow =
                        product.stockQuantity <= product.lowStockThreshold
                      return (
                        <TableRow key={product.id}>
                          <TableCell className="pl-4">
                            <div className="flex items-center gap-3">
                              <ProductThumb
                                name={product.name}
                                color={product.imageColor}
                                size="sm"
                              />
                              <span className="font-medium text-foreground">
                                {product.name}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {product.sku}
                          </TableCell>
                          <TableCell>
                            <span
                              className={
                                isLow
                                  ? "font-semibold text-amber-700 dark:text-amber-400"
                                  : "font-medium"
                              }
                            >
                              {product.stockQuantity}
                            </span>
                          </TableCell>
                          <TableCell>{product.lowStockThreshold}</TableCell>
                          <TableCell>
                            {isLow ? (
                              <LowStockBadge />
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                In range
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="pr-4 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openAdjust(product)}
                            >
                              Adjust stock
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Panel>

          <Panel>
            <CardHeader className="border-b pb-4">
              <CardTitle className="text-base">Movement history</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {sortedMovements.length === 0 ? (
                <EmptyState
                  title="No movements yet"
                  description="Stock adjustments and order activity will show up here."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-4">Product</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Previous → new</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead className="pr-4">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedMovements.map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell className="pl-4 font-medium">
                          {movement.productName}
                        </TableCell>
                        <TableCell>
                          <MovementTypeBadge type={movement.type} />
                        </TableCell>
                        <TableCell>
                          <span
                            className={
                              movement.quantity < 0
                                ? "font-medium text-rose-600 dark:text-rose-400"
                                : "font-medium text-emerald-600 dark:text-emerald-400"
                            }
                          >
                            {movement.quantity > 0 ? "+" : ""}
                            {movement.quantity}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {movement.previousQuantity} → {movement.newQuantity}
                        </TableCell>
                        <TableCell>{movement.userName}</TableCell>
                        <TableCell className="pr-4 text-muted-foreground">
                          {formatDateTime(movement.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Panel>
        </FadeIn>
      )}

      <Dialog
        open={adjustOpen}
        onOpenChange={(open) => {
          setAdjustOpen(open)
          if (!open) setSelectedProduct(null)
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>Adjust stock</DialogTitle>
            <DialogDescription>
              {selectedProduct
                ? `Update on-hand quantity for ${selectedProduct.name}. Current stock: ${selectedProduct.stockQuantity}.`
                : "Update on-hand quantity for a product."}
            </DialogDescription>
          </DialogHeader>

          <form
            id="adjust-stock-form"
            onSubmit={handleAdjust}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="adjust-quantity">Quantity</Label>
              <Input
                id="adjust-quantity"
                type="number"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder={
                  movementType === "ADJUSTMENT"
                    ? "Use signed value, e.g. -2 or 3"
                    : "Enter units"
                }
                required
              />
              <p className="text-xs text-muted-foreground">
                {movementType === "ADJUSTMENT"
                  ? "Adjustment uses the signed value as entered."
                  : movementType === "SALE" || movementType === "DAMAGE"
                    ? "This type decreases stock."
                    : "This type increases stock."}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adjust-type">Type</Label>
              <Select
                value={movementType}
                onValueChange={(value) => {
                  if (value != null) setMovementType(value as MovementType)
                }}
              >
                <SelectTrigger id="adjust-type" className="w-full">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {ADJUST_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {sentenceCaseStatus(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adjust-reason">Reason</Label>
              <Textarea
                id="adjust-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Supplier restock, cycle count, damaged unit…"
                rows={3}
              />
            </div>
          </form>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAdjustOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="adjust-stock-form">
              Apply adjustment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

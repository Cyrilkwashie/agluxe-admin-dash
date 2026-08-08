"use client"

import { useMemo, useState, type FormEvent } from "react"
import { ImageIcon, MoreHorizontal, Plus, Upload } from "lucide-react"
import { toast } from "sonner"

import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/data-table"
import { FadeIn, TableSkeleton } from "@/components/shared/motion"
import { PageHeader, ProductThumb } from "@/components/shared/page-header"
import { ProductStatusBadge } from "@/components/shared/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { useSimulatedLoading } from "@/hooks/use-simulated-loading"
import { exportToCsv } from "@/lib/export-csv"
import { formatCurrency, sentenceCaseStatus } from "@/lib/format"
import {
  categories,
  products as initialProducts,
  type Product,
  type ProductStatus,
} from "@/lib/mock-data"

const PRODUCT_STATUSES: ProductStatus[] = [
  "ACTIVE",
  "DRAFT",
  "OUT_OF_STOCK",
  "ARCHIVED",
]

const IMAGE_COLORS = [
  "#C4B5FD",
  "#93C5FD",
  "#FDE68A",
  "#A8A29E",
  "#6EE7B7",
  "#FCD34D",
  "#FDA4AF",
  "#94A3B8",
  "#DDD6FE",
]

type ProductFormState = {
  name: string
  sku: string
  categoryId: string
  description: string
  costPrice: string
  sellingPrice: string
  stockQuantity: string
  lowStockThreshold: string
  status: ProductStatus
}

const emptyForm = (): ProductFormState => ({
  name: "",
  sku: "",
  categoryId: categories[0]?.id ?? "",
  description: "",
  costPrice: "",
  sellingPrice: "",
  stockQuantity: "0",
  lowStockThreshold: "5",
  status: "DRAFT",
})

function formFromProduct(product: Product): ProductFormState {
  return {
    name: product.name,
    sku: product.sku,
    categoryId: product.categoryId,
    description: product.description,
    costPrice: String(product.costPrice),
    sellingPrice: String(product.sellingPrice),
    stockQuantity: String(product.stockQuantity),
    lowStockThreshold: String(product.lowStockThreshold),
    status: product.status,
  }
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function ProductsView() {
  const loading = useSimulatedLoading(650)
  const [products, setProducts] = useState<Product[]>(() => [...initialProducts])
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<ProductFormState>(emptyForm)

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const categoryOk =
        categoryFilter === "all" || product.categoryId === categoryFilter
      const statusOk =
        statusFilter === "all" || product.status === statusFilter
      return categoryOk && statusOk
    })
  }, [products, categoryFilter, statusFilter])

  function openAdd() {
    setEditingId(null)
    setForm(emptyForm())
    setSheetOpen(true)
  }

  function openEdit(product: Product) {
    setEditingId(product.id)
    setForm(formFromProduct(product))
    setSheetOpen(true)
  }

  function archiveProduct(id: string) {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === id ? { ...product, status: "ARCHIVED" } : product
      )
    )
    toast.success("Product archived")
  }

  function archiveSelected() {
    const ids = selectedIds
    if (ids.size === 0) return
    const count = ids.size
    setProducts((prev) =>
      prev.map((product) =>
        ids.has(product.id) ? { ...product, status: "ARCHIVED" } : product
      )
    )
    setSelectedIds(new Set())
    toast.success(`${count} products archived`)
  }

  function setSelectedActive() {
    const ids = selectedIds
    if (ids.size === 0) return
    setProducts((prev) =>
      prev.map((product) =>
        ids.has(product.id) ? { ...product, status: "ACTIVE" } : product
      )
    )
    setSelectedIds(new Set())
  }

  function handleExport() {
    exportToCsv(
      "products.csv",
      filtered.map((product) => ({
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: product.sellingPrice,
        stock: product.stockQuantity,
        status: product.status,
      }))
    )
  }

  function updateField<K extends keyof ProductFormState>(
    key: K,
    value: ProductFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!form.name.trim() || !form.sku.trim() || !form.categoryId) return

    const category = categories.find((c) => c.id === form.categoryId)
    if (!category) return

    const costPrice = Number(form.costPrice) || 0
    const sellingPrice = Number(form.sellingPrice) || 0
    const stockQuantity = Math.max(0, Math.floor(Number(form.stockQuantity) || 0))
    const lowStockThreshold = Math.max(
      0,
      Math.floor(Number(form.lowStockThreshold) || 0)
    )

    if (editingId) {
      setProducts((prev) =>
        prev.map((product) =>
          product.id === editingId
            ? {
                ...product,
                name: form.name.trim(),
                sku: form.sku.trim(),
                slug: slugify(form.name) || product.slug,
                description: form.description.trim(),
                categoryId: category.id,
                category: category.name,
                costPrice,
                sellingPrice,
                stockQuantity,
                lowStockThreshold,
                status: form.status,
              }
            : product
        )
      )
      toast.success("Product updated")
    } else {
      const newProduct: Product = {
        id: `p${Date.now()}`,
        name: form.name.trim(),
        slug: slugify(form.name) || `product-${Date.now()}`,
        sku: form.sku.trim(),
        description: form.description.trim(),
        categoryId: category.id,
        category: category.name,
        costPrice,
        sellingPrice,
        stockQuantity,
        lowStockThreshold,
        status: form.status,
        imageColor:
          IMAGE_COLORS[Math.floor(Math.random() * IMAGE_COLORS.length)] ??
          "#C4B5FD",
      }
      setProducts((prev) => [newProduct, ...prev])
      toast.success("Product added")
    }

    setSheetOpen(false)
    setEditingId(null)
    setForm(emptyForm())
  }

  const columns: DataTableColumn<Product>[] = [
    {
      id: "product",
      header: "Product",
      cell: (product) => (
        <div className="flex items-center gap-3">
          <ProductThumb name={product.name} color={product.imageColor} />
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{product.name}</p>
            <p className="text-xs text-muted-foreground">{product.sku}</p>
          </div>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      cell: (product) => product.category,
    },
    {
      id: "price",
      header: "Price",
      cell: (product) => formatCurrency(product.sellingPrice),
    },
    {
      id: "stock",
      header: "Stock",
      cell: (product) => (
        <span
          className={
            product.stockQuantity <= product.lowStockThreshold
              ? "font-medium text-amber-700 dark:text-amber-400"
              : undefined
          }
        >
          {product.stockQuantity}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (product) => <ProductStatusBadge status={product.status} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-12",
      className: "w-12",
      cell: (product) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${product.name}`}
              />
            }
          >
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => openEdit(product)}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={product.status === "ARCHIVED"}
              onClick={() => archiveProduct(product.id)}
            >
              Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  const emptyTitle =
    products.length === 0
      ? "No products yet"
      : "No products match these filters"

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <PageHeader
        title="Products"
        description="Catalog of rings, necklaces, earrings, and more."
        actions={
          <Button onClick={openAdd}>
            <Plus data-icon="inline-start" />
            Add product
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : (
        <FadeIn className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={categoryFilter}
              onValueChange={(value) => {
                if (value != null) setCategoryFilter(value)
              }}
            >
              <SelectTrigger className="w-[160px]" id="filter-category">
                <SelectValue>
                  {(value) => {
                    if (value == null || value === "all") return "All categories"
                    return (
                      categories.find((category) => category.id === value)
                        ?.name ?? "Category"
                    )
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(value) => {
                if (value != null) setStatusFilter(value)
              }}
            >
              <SelectTrigger className="w-[160px]" id="filter-status">
                <SelectValue>
                  {(value) =>
                    value == null || value === "all"
                      ? "All statuses"
                      : sentenceCaseStatus(String(value))
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {PRODUCT_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {sentenceCaseStatus(status)}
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
            getRowLabel={(product) => product.name}
            emptyTitle={emptyTitle}
            emptyActionLabel="Add product"
            onEmptyAction={openAdd}
            onExport={handleExport}
            bulkActions={
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={archiveSelected}
                >
                  Archive selected
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={setSelectedActive}
                >
                  Set status ACTIVE
                </Button>
              </>
            }
          />
        </FadeIn>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="w-full gap-0 overflow-y-auto sm:max-w-md"
        >
          <SheetHeader className="border-b">
            <SheetTitle>
              {editingId ? "Edit product" : "Add product"}
            </SheetTitle>
            <SheetDescription>
              {editingId
                ? "Update catalog details for this piece."
                : "Create a new jewelry item in your catalog."}
            </SheetDescription>
          </SheetHeader>

          <form
            id="product-form"
            onSubmit={handleSubmit}
            className="flex flex-1 flex-col gap-4 p-4"
          >
            <div className="space-y-2">
              <Label htmlFor="product-name">Name</Label>
              <Input
                id="product-name"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Aurora Diamond Pendant"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-sku">SKU</Label>
              <Input
                id="product-sku"
                value={form.sku}
                onChange={(e) => updateField("sku", e.target.value)}
                placeholder="AGL-DP-001"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-category">Category</Label>
              <Select
                value={form.categoryId}
                onValueChange={(value) => {
                  if (value != null) updateField("categoryId", value)
                }}
              >
                <SelectTrigger id="product-category" className="w-full">
                  <SelectValue>
                    {(value) =>
                      categories.find((category) => category.id === value)
                        ?.name ?? "Select category"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-description">Description</Label>
              <Textarea
                id="product-description"
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Short product description"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="product-cost">Cost price</Label>
                <Input
                  id="product-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.costPrice}
                  onChange={(e) => updateField("costPrice", e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-selling">Selling price</Label>
                <Input
                  id="product-selling"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.sellingPrice}
                  onChange={(e) => updateField("sellingPrice", e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="product-stock">Stock</Label>
                <Input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stockQuantity}
                  onChange={(e) => updateField("stockQuantity", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-threshold">Low-stock threshold</Label>
                <Input
                  id="product-threshold"
                  type="number"
                  min="0"
                  step="1"
                  value={form.lowStockThreshold}
                  onChange={(e) =>
                    updateField("lowStockThreshold", e.target.value)
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-status">Status</Label>
              <Select
                value={form.status}
                onValueChange={(value) => {
                  if (value != null) updateField("status", value as ProductStatus)
                }}
              >
                <SelectTrigger id="product-status" className="w-full">
                  <SelectValue>
                    {(value) =>
                      value
                        ? sentenceCaseStatus(String(value))
                        : "Select status"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {sentenceCaseStatus(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label id="product-image-label">Product image</Label>
              <div
                role="presentation"
                aria-labelledby="product-image-label"
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Upload className="size-4" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    Drop an image here or click to browse
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PNG or JPG up to 5MB — upload is visual only
                  </p>
                </div>
                <Badge variant="secondary" className="mt-1 gap-1 rounded-full">
                  <ImageIcon className="size-3" />
                  No file selected
                </Badge>
              </div>
            </div>
          </form>

          <SheetFooter className="border-t sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setSheetOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="product-form" className="w-full sm:w-auto">
              {editingId ? "Save changes" : "Create product"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

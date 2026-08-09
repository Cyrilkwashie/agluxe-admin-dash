"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Gem,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import {
  fetchCustomers,
  fetchOrders,
  fetchProducts,
} from "@/lib/db/queries"
import type { Customer, Order, Product } from "@/lib/types"
import { quickActions } from "@/lib/types"

type CommandPaletteProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const actionIcons: Record<string, React.ComponentType<{ className?: string }>> =
  {
    qa1: Plus,
    qa2: ShoppingBag,
    qa3: Users,
    qa4: Sparkles,
    qa5: Search,
  }

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter()
  const [products, setProducts] = React.useState<Product[]>([])
  const [orders, setOrders] = React.useState<Order[]>([])
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const loadedRef = React.useRef(false)

  const runCommand = React.useCallback(
    (href: string) => {
      onOpenChange(false)
      router.push(href)
    },
    [onOpenChange, router]
  )

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  React.useEffect(() => {
    if (!open || loadedRef.current) return
    let cancelled = false
    async function load() {
      try {
        const [p, o, c] = await Promise.all([
          fetchProducts(),
          fetchOrders(),
          fetchCustomers(),
        ])
        if (cancelled) return
        setProducts(p)
        setOrders(o)
        setCustomers(c)
        loadedRef.current = true
      } catch {
        // Keep palette usable for quick actions even if search data fails
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [open])

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command palette"
      description="Search products, orders, customers, or run a quick action"
      className="sm:max-w-xl"
    >
      <CommandInput placeholder="Search products, orders, customers..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Quick actions">
          {quickActions.map((action) => {
            const Icon = actionIcons[action.id] ?? Plus
            return (
              <CommandItem
                key={action.id}
                value={`${action.label} ${action.keywords.join(" ")}`}
                onSelect={() => runCommand(action.href)}
              >
                <Icon className="size-4 text-muted-foreground" />
                <span>{action.label}</span>
              </CommandItem>
            )
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Products">
          {products.map((product) => (
            <CommandItem
              key={product.id}
              value={`${product.name} ${product.sku} ${product.category}`}
              onSelect={() => runCommand("/products")}
            >
              <Gem className="size-4 text-muted-foreground" />
              <div className="flex min-w-0 flex-col">
                <span className="truncate">{product.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {product.sku} · {product.category}
                </span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Orders">
          {orders.map((order) => (
            <CommandItem
              key={order.id}
              value={`${order.orderNumber} ${order.customerName} ${order.status}`}
              onSelect={() => runCommand(`/orders/${order.id}`)}
            >
              <ShoppingBag className="size-4 text-muted-foreground" />
              <div className="flex min-w-0 flex-col">
                <span className="truncate">{order.orderNumber}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {order.customerName} · {order.status}
                </span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Customers">
          {customers.map((customer) => (
            <CommandItem
              key={customer.id}
              value={`${customer.name} ${customer.email}`}
              onSelect={() => runCommand(`/customers/${customer.id}`)}
            >
              <Users className="size-4 text-muted-foreground" />
              <div className="flex min-w-0 flex-col">
                <span className="truncate">{customer.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {customer.email}
                </span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}

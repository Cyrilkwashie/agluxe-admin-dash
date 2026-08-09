import {
  BarChart3,
  Boxes,
  Gem,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShoppingBag,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  badge?: number
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

/** Unread badge; live count can be wired from conversations later */
export const CONVERSATIONS_UNREAD = 0

export const navGroups: NavGroup[] = [
  {
    label: "Main",
    items: [
      {
        title: "Overview",
        href: "/overview",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Commerce",
    items: [
      {
        title: "Products",
        href: "/products",
        icon: Gem,
      },
      {
        title: "Inventory",
        href: "/inventory",
        icon: Boxes,
      },
      {
        title: "Orders",
        href: "/orders",
        icon: ShoppingBag,
      },
      {
        title: "Customers",
        href: "/customers",
        icon: Users,
      },
    ],
  },
  {
    label: "Engage",
    items: [
      {
        title: "Conversations",
        href: "/conversations",
        icon: MessageSquare,
        badge: CONVERSATIONS_UNREAD,
      },
      {
        title: "AI Assistant",
        href: "/ai-assistant",
        icon: Sparkles,
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        title: "Analytics",
        href: "/analytics",
        icon: BarChart3,
      },
      {
        title: "Settings",
        href: "/settings",
        icon: Settings,
      },
    ],
  },
]

export const flatNavItems = navGroups.flatMap((group) => group.items)

"use client"

import type { ComponentType } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useSidebar } from "@/components/layout/sidebar-context"
import { navGroups } from "@/lib/nav"
import { cn } from "@/lib/utils"

function LogoMark({ collapsed }: { collapsed?: boolean }) {
  return (
    <Link
      href="/overview"
      className={cn(
        "flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-sidebar-accent/60",
        collapsed && "justify-center px-0"
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-[11px] font-bold tracking-tight text-primary-foreground shadow-sm">
        AG
      </span>
      {!collapsed && (
        <span className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            AGLUXE
          </span>
          <span className="mt-0.5 text-[10px] text-muted-foreground">
            Jewelry admin
          </span>
        </span>
      )}
    </Link>
  )
}

function NavLink({
  href,
  title,
  icon: Icon,
  badge,
  collapsed,
  onNavigate,
}: {
  href: string
  title: string
  icon: ComponentType<{ className?: string }>
  badge?: number
  collapsed?: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const active = pathname === href || pathname.startsWith(`${href}/`)

  const linkClassName = cn(
    "group relative flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-all",
    collapsed && "justify-center px-2",
    active
      ? "bg-primary text-primary-foreground shadow-sm"
      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
  )

  const inner = (
    <>
      <Icon
        className={cn(
          "size-4 shrink-0",
          active
            ? "text-primary-foreground"
            : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
        )}
      />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{title}</span>
          {typeof badge === "number" && badge > 0 && (
            <Badge
              className={cn(
                "h-4 min-w-4 justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums",
                active
                  ? "border-transparent bg-white/20 text-primary-foreground"
                  : "border-transparent bg-primary/15 text-primary"
              )}
            >
              {badge}
            </Badge>
          )}
        </>
      )}
      {collapsed && typeof badge === "number" && badge > 0 && (
        <span className="absolute top-1 right-1 size-1.5 rounded-full bg-primary ring-2 ring-sidebar" />
      )}
    </>
  )

  if (!collapsed) {
    return (
      <Link href={href} onClick={onNavigate} className={linkClassName}>
        {inner}
      </Link>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link href={href} onClick={onNavigate} className={linkClassName} />
        }
      >
        {inner}
      </TooltipTrigger>
      <TooltipContent side="right" className="flex items-center gap-2">
        {title}
        {typeof badge === "number" && badge > 0 && (
          <Badge className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[10px]">
            {badge}
          </Badge>
        )}
      </TooltipContent>
    </Tooltip>
  )
}

export function SidebarNav({
  collapsed = false,
  onNavigate,
  showCollapseToggle = false,
}: {
  collapsed?: boolean
  onNavigate?: () => void
  showCollapseToggle?: boolean
}) {
  const { toggleCollapsed } = useSidebar()

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-12 items-center border-b border-sidebar-border px-2.5",
          collapsed && "justify-center px-2"
        )}
      >
        <LogoMark collapsed={collapsed} />
      </div>

      <nav className="flex-1 space-y-3 overflow-y-auto px-2 py-3">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-0.5">
            {!collapsed && (
              <p className="mb-1 px-2.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                {group.label}
              </p>
            )}
            {group.items.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                title={item.title}
                icon={item.icon}
                badge={item.badge}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>

      {showCollapseToggle && (
        <div
          className={cn(
            "border-t border-sidebar-border p-2",
            collapsed && "flex justify-center"
          )}
        >
          <Button
            variant="ghost"
            size={collapsed ? "icon-sm" : "sm"}
            onClick={toggleCollapsed}
            className={cn(
              "text-muted-foreground",
              !collapsed && "w-full justify-start gap-2"
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-3.5" />
            ) : (
              <>
                <PanelLeftClose className="size-3.5" />
                Collapse
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  )
}

export function AppSidebar() {
  const { collapsed } = useSidebar()

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex lg:flex-col",
        collapsed ? "w-[60px]" : "w-[220px]"
      )}
    >
      <SidebarNav collapsed={collapsed} showCollapseToggle />
    </aside>
  )
}

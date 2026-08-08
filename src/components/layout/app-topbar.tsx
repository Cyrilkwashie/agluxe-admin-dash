"use client"

import * as React from "react"
import { Menu, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CommandPalette } from "@/components/layout/command-palette"
import { NotificationsDropdown } from "@/components/layout/notifications-dropdown"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { UserMenu } from "@/components/layout/user-menu"
import { useSidebar } from "@/components/layout/sidebar-context"
import { cn } from "@/lib/utils"

export function AppTopbar() {
  const { setMobileOpen } = useSidebar()
  const [commandOpen, setCommandOpen] = React.useState(false)

  return (
    <>
      <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b border-border/80 bg-background/80 px-3 backdrop-blur-md sm:px-4">
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground lg:hidden"
          aria-label="Open navigation"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="size-4" />
        </Button>

        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className={cn(
            "flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-input bg-card px-2.5 text-left text-xs text-muted-foreground shadow-sm transition-colors",
            "hover:border-ring/40 hover:bg-muted/40",
            "max-w-md"
          )}
        >
          <Search className="size-3.5 shrink-0 opacity-70" />
          <span className="flex-1 truncate">
            Search products, orders, customers...
          </span>
          <kbd className="pointer-events-none hidden h-5 items-center gap-0.5 rounded-md border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <ThemeToggle />
          <NotificationsDropdown />
          <UserMenu />
        </div>
      </header>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </>
  )
}

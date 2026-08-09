"use client"

import type { ReactNode } from "react"

import { AppSidebar, SidebarNav } from "@/components/layout/app-sidebar"
import { AppTopbar } from "@/components/layout/app-topbar"
import {
  SidebarProvider,
  useSidebar,
} from "@/components/layout/sidebar-context"
import { DashboardRealtimeProvider } from "@/hooks/use-dashboard-realtime"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

function MobileSidebar() {
  const { mobileOpen, setMobileOpen } = useSidebar()

  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetContent
        side="left"
        className="w-[240px] p-0 sm:max-w-[240px]"
        showCloseButton={false}
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation</SheetTitle>
        </SheetHeader>
        <SidebarNav onNavigate={() => setMobileOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}

function DashboardFrame({ children }: { children: ReactNode }) {
  const { collapsed } = useSidebar()

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-md"
      >
        Skip to main content
      </a>
      <AppSidebar />
      <MobileSidebar />
      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-200",
          collapsed ? "lg:pl-[60px]" : "lg:pl-[220px]"
        )}
      >
        <AppTopbar />
        <main id="main-content" className="flex-1 p-3 sm:p-4" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  )
}

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <DashboardRealtimeProvider>
        <DashboardFrame>{children}</DashboardFrame>
      </DashboardRealtimeProvider>
    </SidebarProvider>
  )
}

"use client"

import * as React from "react"

type SidebarContextValue = {
  collapsed: boolean
  setCollapsed: (value: boolean) => void
  toggleCollapsed: () => void
  mobileOpen: boolean
  setMobileOpen: (value: boolean) => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

const COLLAPSED_KEY = "agluxe-sidebar-collapsed"

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsedState] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    const stored = window.localStorage.getItem(COLLAPSED_KEY)
    if (stored === "true") setCollapsedState(true)
    setHydrated(true)
  }, [])

  const setCollapsed = React.useCallback((value: boolean) => {
    setCollapsedState(value)
    window.localStorage.setItem(COLLAPSED_KEY, String(value))
  }, [])

  const toggleCollapsed = React.useCallback(() => {
    setCollapsed(!collapsed)
  }, [collapsed, setCollapsed])

  const value = React.useMemo(
    () => ({
      collapsed: hydrated ? collapsed : false,
      setCollapsed,
      toggleCollapsed,
      mobileOpen,
      setMobileOpen,
    }),
    [collapsed, hydrated, setCollapsed, toggleCollapsed, mobileOpen]
  )

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within SidebarProvider")
  }
  return context
}

"use client"

import type { ReactNode } from "react"
import { Download, X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"

import { EmptyState } from "@/components/shared/empty-state"
import { Panel } from "@/components/shared/kpi-card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export type DataTableColumn<T> = {
  id: string
  header: ReactNode
  cell: (row: T) => ReactNode
  className?: string
  headerClassName?: string
}

type DataTableProps<T extends { id: string }> = {
  columns: DataTableColumn<T>[]
  data: T[]
  selectedIds?: Set<string>
  onSelectionChange?: (ids: Set<string>) => void
  bulkActions?: ReactNode
  emptyTitle?: string
  emptyDescription?: string
  emptyActionLabel?: string
  onEmptyAction?: () => void
  emptyIcon?: React.ComponentType<{ className?: string }>
  onExport?: () => void
  exportLabel?: string
  className?: string
  getRowLabel?: (row: T) => string
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  selectedIds,
  onSelectionChange,
  bulkActions,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  emptyIcon,
  onExport,
  exportLabel = "Export CSV",
  className,
  getRowLabel,
}: DataTableProps<T>) {
  const selectable = Boolean(onSelectionChange && selectedIds)
  const allSelected =
    selectable && data.length > 0 && data.every((row) => selectedIds!.has(row.id))
  const someSelected =
    selectable && data.some((row) => selectedIds!.has(row.id)) && !allSelected
  const selectedCount = selectedIds?.size ?? 0

  function toggleAll(checked: boolean) {
    if (!onSelectionChange) return
    if (checked) {
      onSelectionChange(new Set(data.map((row) => row.id)))
    } else {
      onSelectionChange(new Set())
    }
  }

  function toggleRow(id: string, checked: boolean) {
    if (!onSelectionChange || !selectedIds) return
    const next = new Set(selectedIds)
    if (checked) next.add(id)
    else next.delete(id)
    onSelectionChange(next)
  }

  function clearSelection() {
    onSelectionChange?.(new Set())
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AnimatePresence initial={false}>
          {selectedCount > 0 ? (
            <motion.div
              key="bulk"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2"
              role="toolbar"
              aria-label="Bulk actions"
            >
              <span className="text-sm font-medium text-foreground">
                {selectedCount} selected
              </span>
              {bulkActions}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSelection}
                aria-label="Clear selection"
              >
                <X className="size-3.5" />
                Clear
              </Button>
            </motion.div>
          ) : (
            <motion.div key="spacer" className="h-9" />
          )}
        </AnimatePresence>

        {onExport && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExport}
            className="ml-auto"
          >
            <Download className="size-3.5" />
            {exportLabel}
          </Button>
        )}
      </div>

      <Panel className="overflow-hidden p-0">
        {data.length === 0 ? (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={emptyActionLabel}
            onAction={onEmptyAction}
            icon={emptyIcon as never}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableHead className="w-10 px-3">
                    <Checkbox
                      checked={allSelected}
                      indeterminate={someSelected}
                      onCheckedChange={(checked) => toggleAll(Boolean(checked))}
                      aria-label="Select all rows"
                    />
                  </TableHead>
                )}
                {columns.map((col) => (
                  <TableHead
                    key={col.id}
                    className={cn("px-3", col.headerClassName)}
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row) => {
                const selected = selectedIds?.has(row.id) ?? false
                return (
                  <TableRow
                    key={row.id}
                    data-state={selected ? "selected" : undefined}
                    className={cn(selected && "bg-primary/5")}
                  >
                    {selectable && (
                      <TableCell className="px-3">
                        <Checkbox
                          checked={selected}
                          onCheckedChange={(checked) =>
                            toggleRow(row.id, Boolean(checked))
                          }
                          aria-label={
                            getRowLabel
                              ? `Select ${getRowLabel(row)}`
                              : `Select row ${row.id}`
                          }
                        />
                      </TableCell>
                    )}
                    {columns.map((col) => (
                      <TableCell
                        key={col.id}
                        className={cn("px-3", col.className)}
                      >
                        {col.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </Panel>
    </div>
  )
}

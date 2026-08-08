import { cn } from "@/lib/utils"

export function ProductThumb({
  name,
  color,
  size = "md",
}: {
  name: string
  color: string
  size?: "sm" | "md" | "lg"
}) {
  const sizeClass =
    size === "sm"
      ? "size-7 text-[9px]"
      : size === "lg"
        ? "size-11 text-xs"
        : "size-8 text-[10px]"
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md font-semibold text-foreground/70",
        sizeClass
      )}
      style={{ backgroundColor: color }}
      aria-hidden
    >
      {name.slice(0, 2).toUpperCase()}
    </div>
  )
}

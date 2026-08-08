export function exportToCsv(
  filename: string,
  rows: Record<string, string | number | boolean | null | undefined>[]
) {
  if (rows.length === 0) return

  const headers = Object.keys(rows[0])
  const escape = (value: string | number | boolean | null | undefined) => {
    const raw = value == null ? "" : String(value)
    if (/[",\n]/.test(raw)) {
      return `"${raw.replace(/"/g, '""')}"`
    }
    return raw
  }

  const csv = [
    headers.join(","),
    ...rows.map((row) => headers.map((key) => escape(row[key])).join(",")),
  ].join("\n")

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

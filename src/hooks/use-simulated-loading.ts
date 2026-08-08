"use client"

import { useEffect, useState } from "react"

/** Simulates a brief async load so skeletons have a place to plug real fetches later. */
export function useSimulatedLoading(delayMs = 650) {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const id = window.setTimeout(() => setLoading(false), delayMs)
    return () => window.clearTimeout(id)
  }, [delayMs])

  return loading
}

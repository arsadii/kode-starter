'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import * as React from 'react'

import { captureAnalyticsPageView } from '@/lib/analytics'

export function AnalyticsPageView() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()

  React.useEffect(() => {
    if (!pathname) return

    const url = new URL(search ? `${pathname}?${search}` : pathname, window.location.origin).href
    captureAnalyticsPageView(url)
  }, [pathname, search])

  return null
}

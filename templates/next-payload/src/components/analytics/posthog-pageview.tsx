'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import * as React from 'react'

import { capturePostHogPageView } from '@/lib/posthog'

export function PostHogPageView() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()

  React.useEffect(() => {
    if (!pathname) return
    capturePostHogPageView(pathname, search)
  }, [pathname, search])

  return null
}

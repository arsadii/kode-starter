'use client'

import { useUser } from '@clerk/nextjs'
import * as React from 'react'

import { identifyAnalyticsUser, resetAnalyticsUser } from '@/lib/analytics'

export function AnalyticsIdentify() {
  const { isLoaded, isSignedIn, user } = useUser()

  React.useEffect(() => {
    if (!isLoaded) return

    if (isSignedIn && user) {
      identifyAnalyticsUser({
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress,
        name: user.fullName ?? undefined,
      })
      return
    }

    resetAnalyticsUser()
  }, [isLoaded, isSignedIn, user])

  return null
}

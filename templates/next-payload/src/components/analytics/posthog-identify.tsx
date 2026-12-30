'use client'

import { useUser } from '@clerk/nextjs'
import * as React from 'react'

import {
  getIdentifiedPostHogUser,
  identifyPostHogUser,
  resetPostHogUser,
} from '@/lib/posthog'

export function PostHogIdentify() {
  const { isLoaded, isSignedIn, user } = useUser()

  React.useEffect(() => {
    if (!isLoaded) return

    if (isSignedIn && user) {
      identifyPostHogUser(user.id, {
        email: user.primaryEmailAddress?.emailAddress,
        name: user.fullName ?? undefined,
      })
      return
    }

    if (getIdentifiedPostHogUser()) {
      resetPostHogUser()
    }
  }, [isLoaded, isSignedIn, user])

  return null
}

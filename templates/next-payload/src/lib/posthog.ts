import posthog from 'posthog-js'

import { posthogConfig } from '@/lib/posthog-config'

const IDENTIFIED_USER_KEY = 'kode:posthog-identified-user'

let initialized = false
let lastPageviewUrl: string | null = null

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null

  try {
    return window.localStorage
  } catch {
    return null
  }
}

function ensurePostHog(): boolean {
  if (typeof window === 'undefined' || !posthogConfig.token) return false
  if (window.location.pathname.startsWith('/admin')) return false

  if (!initialized) {
    posthog.init(posthogConfig.token, {
      api_host: posthogConfig.host,
      defaults: '2026-08-30',
      capture_pageview: false,
      person_profiles: 'identified_only',
      session_recording: {
        maskAllInputs: true,
      },
    })
    initialized = true
  }

  return true
}

export function capturePostHogPageView(pathname: string, search: string) {
  if (!ensurePostHog()) return

  const url = new URL(search ? `${pathname}?${search}` : pathname, window.location.origin).href

  if (lastPageviewUrl === url) return
  lastPageviewUrl = url

  posthog.capture('$pageview', { $current_url: url })
}

export function getIdentifiedPostHogUser(): string | null {
  return getStorage()?.getItem(IDENTIFIED_USER_KEY) ?? null
}

export function identifyPostHogUser(
  id: string,
  properties: { email?: string; name?: string } = {},
) {
  if (!ensurePostHog()) return
  if (getIdentifiedPostHogUser() === id) return

  posthog.identify(id, properties)
  getStorage()?.setItem(IDENTIFIED_USER_KEY, id)
}

export function resetPostHogUser() {
  if (!posthogConfig.token) return
  if (!getIdentifiedPostHogUser()) return
  if (!ensurePostHog()) return

  posthog.reset()
  getStorage()?.removeItem(IDENTIFIED_USER_KEY)
}

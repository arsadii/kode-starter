import { clerkMiddleware } from '@clerk/nextjs/server'
import {
  NextResponse,
  type NextFetchEvent,
  type NextMiddleware,
  type NextRequest,
} from 'next/server'

import { isClerkConfigured } from '@/lib/clerk'

let clerkHandler: NextMiddleware | undefined

// Built lazily so a project without Clerk keys never initializes Clerk at all.
function getClerkHandler() {
  clerkHandler ??= clerkMiddleware(async (auth, request) => {
    if (request.nextUrl.pathname.startsWith('/dashboard')) {
      await auth.protect()
    }
  })

  return clerkHandler
}

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  // Without keys the dashboard stays public: this is the scaffolded demo mode.
  if (!isClerkConfigured) {
    return NextResponse.next()
  }

  return getClerkHandler()(request, event)
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}

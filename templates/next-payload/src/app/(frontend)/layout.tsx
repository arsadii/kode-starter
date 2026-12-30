import { ClerkProvider } from '@clerk/nextjs'
import { shadcn } from '@clerk/ui/themes'
import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import * as React from 'react'

import { PostHogIdentify } from '@/components/analytics/posthog-identify'
import { PostHogPageView } from '@/components/analytics/posthog-pageview'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { isClerkConfigured } from '@/lib/clerk'
import { isPostHogConfigured } from '@/lib/posthog-config'
import { siteConfig } from '@/lib/site'

import '../globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  const content = (
    <ThemeProvider>
      {isPostHogConfigured ? (
        <React.Suspense fallback={null}>
          <PostHogPageView />
        </React.Suspense>
      ) : null}
      {isClerkConfigured && isPostHogConfigured ? <PostHogIdentify /> : null}
      <TooltipProvider>{children}</TooltipProvider>
      <Toaster />
    </ThemeProvider>
  )

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-background text-foreground antialiased">
        {isClerkConfigured ? (
          <ClerkProvider appearance={{ theme: shadcn }}>{content}</ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  )
}

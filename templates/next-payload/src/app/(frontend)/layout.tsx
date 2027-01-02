import { ClerkProvider } from '@clerk/nextjs'
import { shadcn } from '@clerk/ui/themes'
import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import * as React from 'react'

import { AnalyticsIdentify } from '@/components/analytics/analytics-identify'
import { AnalyticsPageView } from '@/components/analytics/analytics-pageview'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { isAnalyticsConfigured } from '@/lib/analytics/config'
import { isClerkConfigured } from '@/lib/clerk'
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
      {isAnalyticsConfigured ? (
        <React.Suspense fallback={null}>
          <AnalyticsPageView />
        </React.Suspense>
      ) : null}
      {isClerkConfigured && isAnalyticsConfigured ? <AnalyticsIdentify /> : null}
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
      <body
        className="min-h-dvh bg-background text-foreground antialiased"
        suppressHydrationWarning
      >
        {isClerkConfigured ? (
          <ClerkProvider appearance={{ theme: shadcn }}>{content}</ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  )
}

'use client'

import { UserButton } from '@clerk/nextjs'

import { ThemeSwitcher } from '@/components/theme-switcher'
import { DashboardBreadcrumbs } from '@/components/dashboard/dashboard-breadcrumbs'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { isClerkConfigured } from '@/lib/clerk'

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mr-1 h-4" />
      <DashboardBreadcrumbs />
      <div className="ml-auto flex items-center gap-1.5">
        <ThemeSwitcher />
        {isClerkConfigured ? <UserButton /> : null}
      </div>
    </header>
  )
}

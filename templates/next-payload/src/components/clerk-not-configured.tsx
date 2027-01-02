import Link from 'next/link'
import { KeyRound } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function ClerkNotConfigured() {
  return (
    <div className="mx-auto flex w-full max-w-md px-4 py-20">
      <Card className="w-full">
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-lg border bg-muted/50">
            <KeyRound className="size-5" />
          </div>
          <CardTitle>Clerk is not configured</CardTitle>
          <CardDescription>
            Add <code className="font-mono text-xs">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and
            <code className="font-mono text-xs">CLERK_SECRET_KEY</code> to your environment, then
            restart the dev server.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button
            nativeButton={false}
            render={<a href="https://dashboard.clerk.com" target="_blank" rel="noreferrer" />}
          >
            Open Clerk dashboard
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/dashboard" />}>
            Continue to the demo dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

import { SignIn } from '@clerk/nextjs'

import { ClerkNotConfigured } from '@/components/clerk-not-configured'
import { isClerkConfigured } from '@/lib/clerk'

export const metadata = {
  title: 'Sign in',
}

export default function SignInPage() {
  if (!isClerkConfigured) return <ClerkNotConfigured />

  return <SignIn />
}

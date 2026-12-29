import { SignUp } from '@clerk/nextjs'

import { ClerkNotConfigured } from '@/components/clerk-not-configured'
import { isClerkConfigured } from '@/lib/clerk'

export const metadata = {
  title: 'Sign up',
}

export default function SignUpPage() {
  if (!isClerkConfigured) return <ClerkNotConfigured />

  return <SignUp />
}

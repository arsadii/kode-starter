import type { Metadata } from 'next'

import { PricingContent } from './pricing-content'

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Simple, transparent pricing for teams of every size.',
}

export default function PricingPage() {
  return <PricingContent />
}

import { SettingsTabs } from '@/components/dashboard/settings/settings-tabs'
import { isClerkConfigured } from '@/lib/clerk'

export const metadata = {
  title: 'Settings',
}

export default function SettingsPage() {
  return <SettingsTabs clerkEnabled={isClerkConfigured} />
}

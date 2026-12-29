'use client'

import * as React from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldContent, FieldDescription, FieldTitle } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'

const defaults = {
  productUpdates: true,
  weeklyDigest: true,
  mentions: true,
  securityAlerts: true,
}

type PreferenceKey = keyof typeof defaults

const items: { key: PreferenceKey; title: string; description: string; locked?: boolean }[] = [
  {
    key: 'productUpdates',
    title: 'Product updates',
    description: 'New features, improvements, and release notes.',
  },
  {
    key: 'weeklyDigest',
    title: 'Weekly digest',
    description: 'A Monday summary of workspace activity.',
  },
  {
    key: 'mentions',
    title: 'Mentions',
    description: 'When someone mentions you in a comment.',
  },
  {
    key: 'securityAlerts',
    title: 'Security alerts',
    description: 'Important account and sign-in notifications. Always on.',
    locked: true,
  },
]

export function NotificationsForm() {
  const [preferences, setPreferences] = React.useState(defaults)

  function toggle(key: PreferenceKey, value: boolean) {
    setPreferences((current) => ({ ...current, [key]: value }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what lands in your inbox. This is mocked.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col divide-y">
          {items.map((item) => (
            <Field
              key={item.key}
              orientation="horizontal"
              className="items-center justify-between py-4 first:pt-0 last:pb-0"
            >
              <FieldContent>
                <FieldTitle>{item.title}</FieldTitle>
                <FieldDescription>{item.description}</FieldDescription>
              </FieldContent>
              <Switch
                checked={preferences[item.key]}
                onCheckedChange={(checked) => toggle(item.key, checked)}
                disabled={item.locked}
                aria-label={item.title}
              />
            </Field>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <Button onClick={() => toast.success('Preferences saved (mocked)')}>
            Save preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

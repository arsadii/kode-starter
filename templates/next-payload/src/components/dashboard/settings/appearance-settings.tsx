'use client'

import { useTheme } from 'next-themes'
import { Monitor, Moon, Sun } from 'lucide-react'

import { useMounted } from '@/hooks/use-mounted'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

const options = [
  { value: 'light', label: 'Light', description: 'Bright surfaces and dark text.', icon: Sun },
  { value: 'dark', label: 'Dark', description: 'Dim surfaces for low-light work.', icon: Moon },
  {
    value: 'system',
    label: 'System',
    description: 'Match your device appearance. This is the default.',
    icon: Monitor,
  },
] as const

export function AppearanceSettings() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const mounted = useMounted()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          Choose how the dashboard looks. System is the default and follows your device.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={mounted ? (theme ?? 'system') : 'system'}
          onValueChange={(value) => setTheme(value as string)}
          className="grid gap-3 sm:grid-cols-3"
        >
          {options.map((option) => {
            const Icon = option.icon
            const id = `appearance-${option.value}`
            return (
              <label
                key={option.value}
                htmlFor={id}
                className={cn(
                  'flex cursor-pointer flex-col gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/50',
                  mounted && theme === option.value && 'border-primary bg-primary/5',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <RadioGroupItem id={id} value={option.value} aria-label={option.label} />
                </div>
                <span className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.description}</span>
                </span>
              </label>
            )
          })}
        </RadioGroup>
        {mounted ? (
          <p className="mt-4 text-xs text-muted-foreground">
            Currently using the <span className="font-medium text-foreground">{resolvedTheme}</span>{' '}
            theme.
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}

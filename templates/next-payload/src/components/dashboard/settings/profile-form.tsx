'use client'

import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'

const profileSchema = z.object({
  firstName: z.string().trim().min(1, { message: 'First name is required.' }).max(50),
  lastName: z.string().trim().min(1, { message: 'Last name is required.' }).max(50),
})

type ProfileValues = z.infer<typeof profileSchema>

export function ProfileForm({ clerkEnabled = true }: { clerkEnabled?: boolean }) {
  if (!clerkEnabled) return <ProfileNotConfigured />

  return <ClerkProfileForm />
}

function ProfileNotConfigured() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Clerk is not configured in this environment.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY to load your profile, then
        restart the dev server.
      </CardContent>
    </Card>
  )
}

function ClerkProfileForm() {
  const { isLoaded, isSignedIn, user } = useUser()
  const [isSaving, setIsSaving] = React.useState(false)
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
    },
  })

  React.useEffect(() => {
    if (user) {
      form.reset({
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
      })
    }
  }, [form, user])

  if (!isLoaded) {
    return <Skeleton className="h-64 w-full" />
  }

  if (!isSignedIn || !user) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-muted-foreground">
          Sign in to manage your profile.
        </CardContent>
      </Card>
    )
  }

  async function onSubmit(values: ProfileValues) {
    if (!user) return
    setIsSaving(true)
    try {
      await user.update({ firstName: values.firstName, lastName: values.lastName })
      toast.success('Profile updated')
    } catch {
      toast.error('Could not update profile', {
        description: 'Check your connection and try again.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>How you appear across the workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <Avatar size="lg">
              {user.imageUrl ? <AvatarImage src={user.imageUrl} alt="" /> : null}
              <AvatarFallback>
                {(user.firstName?.[0] ?? '') + (user.lastName?.[0] ?? '') || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Avatar</p>
              <p>Managed by your Clerk account.</p>
            </div>
          </div>

          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(form.formState.errors.firstName)}>
                <FieldLabel htmlFor="profile-first-name">First name</FieldLabel>
                <Input
                  id="profile-first-name"
                  autoComplete="given-name"
                  aria-invalid={Boolean(form.formState.errors.firstName)}
                  {...form.register('firstName')}
                />
                <FieldError errors={[form.formState.errors.firstName]} />
              </Field>
              <Field data-invalid={Boolean(form.formState.errors.lastName)}>
                <FieldLabel htmlFor="profile-last-name">Last name</FieldLabel>
                <Input
                  id="profile-last-name"
                  autoComplete="family-name"
                  aria-invalid={Boolean(form.formState.errors.lastName)}
                  {...form.register('lastName')}
                />
                <FieldError errors={[form.formState.errors.lastName]} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="profile-email">Email</FieldLabel>
              <Input id="profile-email" value={user.primaryEmailAddress?.emailAddress ?? ''} disabled readOnly />
              <FieldDescription>Email is managed securely by Clerk.</FieldDescription>
            </Field>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
                {isSaving ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}


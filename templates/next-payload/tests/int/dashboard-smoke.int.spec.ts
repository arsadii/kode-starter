import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'

import { ItemsProvider } from '@/providers/items-provider'
import { DashboardOverview } from '@/components/dashboard/dashboard-overview'
import { ItemsTable } from '@/components/dashboard/items/items-table'
import { ItemDetail } from '@/components/dashboard/items/item-detail'
import { SettingsTabs } from '@/components/dashboard/settings/settings-tabs'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
  usePathname: () => '/dashboard',
  useParams: () => ({ id: 'ITM-001' }),
}))

const clerkUser = {
  id: 'user_test',
  firstName: 'Maya',
  lastName: 'Chen',
  imageUrl: '',
  primaryEmailAddress: { emailAddress: 'maya@example.com' },
  update: vi.fn().mockResolvedValue(undefined),
}

vi.mock('@clerk/nextjs', () => ({
  // A stable identity keeps effects that depend on `user` from refiring every render.
  useUser: () => ({ isLoaded: true, isSignedIn: true, user: clerkUser }),
}))

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(ItemsProvider, null, children)
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('dashboard smoke', () => {
  it('renders the overview', () => {
    vi.stubGlobal('ResizeObserver', ResizeObserverMock)
    render(createElement(DashboardOverview), { wrapper: Wrapper })
    expect(screen.getByRole('heading', { name: 'Overview' })).toBeTruthy()
    expect(screen.getByText('Total items')).toBeTruthy()
    expect(screen.getByText('Recent items')).toBeTruthy()
  })

  it('renders the items table and opens the create dialog', () => {
    vi.stubGlobal('ResizeObserver', ResizeObserverMock)
    render(createElement(ItemsTable), { wrapper: Wrapper })
    expect(screen.getByLabelText('Search items')).toBeTruthy()
    expect(screen.getByText('Ship onboarding checklist v2')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /new item/i }))
    expect(screen.getByRole('heading', { name: 'New item' })).toBeTruthy()
  })

  it('renders an existing item detail', () => {
    vi.stubGlobal('ResizeObserver', ResizeObserverMock)
    render(createElement(ItemDetail), { wrapper: Wrapper })
    expect(screen.getByRole('heading', { name: 'Ship onboarding checklist v2' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /edit/i })).toBeTruthy()
  })

  it('renders settings tabs', () => {
    vi.stubGlobal('ResizeObserver', ResizeObserverMock)
    render(createElement(SettingsTabs), { wrapper: Wrapper })
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: /profile/i })).toBeTruthy()
  })
})

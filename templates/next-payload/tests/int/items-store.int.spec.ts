import { afterEach, describe, expect, it } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'

import { ItemsProvider, useItems } from '@/providers/items-provider'
import { seededItems } from '@/lib/mock/items'
import type { ItemInput } from '@/lib/mock/items-reducer'

type Store = ReturnType<typeof useItems>

const newItem: ItemInput = {
  name: 'Audit the empty states',
  description: 'Walk every dashboard surface and confirm each empty state explains itself.',
  status: 'todo',
  category: 'Design',
  priority: 'medium',
  owner: { name: 'Maya Chen', email: 'maya@example.com' },
  dueDate: '2026-12-24',
}

function StoreProbe({ onStore }: { onStore: (store: Store) => void }) {
  const store = useItems()
  onStore(store)
  return createElement('span', { 'data-testid': 'count' }, String(store.items.length))
}

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(ItemsProvider, null, children)
}

afterEach(() => cleanup())

describe('items store session', () => {
  it('seeds exactly the shipped items', () => {
    render(createElement(StoreProbe, { onStore: () => {} }), { wrapper: Wrapper })

    expect(seededItems).toHaveLength(24)
    expect(screen.getByTestId('count').textContent).toBe('24')
  })

  it('drops writes when a fresh provider mounts, like a page reload', () => {
    let first: Store | null = null
    const firstRender = render(createElement(StoreProbe, { onStore: (store) => (first = store) }), {
      wrapper: Wrapper,
    })

    let created: ReturnType<Store['createItem']> | null = null
    act(() => {
      created = first!.createItem(newItem)
      first!.deleteItem('ITM-001')
    })
    expect(first!.getItem(created!.id)?.name).toBe(newItem.name)
    expect(first!.getItem('ITM-001')).toBeUndefined()
    expect(screen.getByTestId('count').textContent).toBe('24')

    firstRender.unmount()

    let second: Store | null = null
    render(createElement(StoreProbe, { onStore: (store) => (second = store) }), { wrapper: Wrapper })

    expect(screen.getByTestId('count').textContent).toBe('24')
    expect(second!.getItem(created!.id)).toBeUndefined()
    expect(second!.getItem('ITM-001')?.id).toBe('ITM-001')
  })

  it('restores the seed data through resetItems', () => {
    let store: Store | null = null
    render(createElement(StoreProbe, { onStore: (value) => (store = value) }), { wrapper: Wrapper })

    act(() => store!.deleteItem('ITM-002'))
    expect(store!.items).toHaveLength(23)

    act(() => store!.resetItems())

    expect(store!.items).toHaveLength(24)
    expect(store!.getItem('ITM-002')?.id).toBe('ITM-002')
  })
})

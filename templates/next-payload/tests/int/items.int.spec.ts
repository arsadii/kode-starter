import { describe, expect, it } from 'vitest'

import {
  filterItems,
  getItemStats,
  getRecentItems,
  isItemOverdue,
  paginateItems,
  seededItems,
  statusMeta,
} from '@/lib/mock/items'
import {
  createItemsState,
  initialItemsState,
  itemsReducer,
  nextItemId,
  type ItemInput,
} from '@/lib/mock/items-reducer'

const NOW = new Date('2026-12-02T12:00:00.000Z')

const sampleInput: ItemInput = {
  name: 'Write integration tests',
  description: 'Cover the reducer and the filtering helpers for the dashboard.',
  status: 'todo',
  category: 'Engineering',
  priority: 'high',
  owner: { name: 'Maya Chen', email: 'maya@example.com' },
  dueDate: '2026-12-20',
}

describe('seeded items', () => {
  it('provides 24 deterministic items with unique ids', () => {
    expect(seededItems).toHaveLength(24)
    expect(new Set(seededItems.map((item) => item.id)).size).toBe(24)
    expect(seededItems[0].id).toBe('ITM-001')
  })

  it('covers every status and priority', () => {
    expect(new Set(seededItems.map((item) => item.status)).size).toBe(5)
    expect(new Set(seededItems.map((item) => item.priority)).size).toBe(4)
    expect(statusMeta.in_progress.label).toBe('In progress')
  })
})

describe('filterItems', () => {
  it('matches by name, description, owner, and id', () => {
    expect(filterItems(seededItems, { search: 'onboarding' })).toHaveLength(1)
    expect(filterItems(seededItems, { search: 'clerk' }).length).toBeGreaterThan(0)
    expect(filterItems(seededItems, { search: 'ITM-001' })).toHaveLength(1)
    expect(filterItems(seededItems, { search: 'maya@example.com' }).length).toBeGreaterThan(0)
  })

  it('filters by status and category', () => {
    const done = filterItems(seededItems, { status: 'done' })
    expect(done.length).toBeGreaterThan(0)
    expect(done.every((item) => item.status === 'done')).toBe(true)

    const design = filterItems(seededItems, { category: 'Design' })
    expect(design.length).toBeGreaterThan(0)
    expect(design.every((item) => item.category === 'Design')).toBe(true)
  })

  it('combines search, status, and category', () => {
    const result = filterItems(seededItems, {
      search: 'item',
      status: 'in_progress',
      category: 'Engineering',
    })
    expect(result.every((item) => item.status === 'in_progress')).toBe(true)
    expect(result.every((item) => item.category === 'Engineering')).toBe(true)
  })

  it('treats all/empty filters as no filter', () => {
    expect(filterItems(seededItems, { status: 'all', category: 'all', search: '' })).toHaveLength(24)
  })
})

describe('getItemStats', () => {
  it('computes totals from the seeded items', () => {
    const stats = getItemStats(seededItems, NOW)
    expect(stats.total).toBe(24)
    expect(stats.inProgress).toBe(
      seededItems.filter((item) => item.status === 'in_progress' || item.status === 'in_review').length,
    )
    expect(stats.completed).toBe(seededItems.filter((item) => item.status === 'done').length)
    expect(stats.overdue).toBeGreaterThan(0)
  })

  it('does not count completed items as overdue', () => {
    const doneOverdueSeed = seededItems.filter(
      (item) => item.status === 'done' && new Date(item.dueDate) < NOW,
    )
    expect(doneOverdueSeed.length).toBeGreaterThan(0)
    expect(doneOverdueSeed.some((item) => isItemOverdue(item, NOW))).toBe(false)
  })
})

describe('derived data helpers', () => {
  it('returns recent items ordered by updated date', () => {
    const recent = getRecentItems(seededItems, 5)
    expect(recent).toHaveLength(5)
    const timestamps = recent.map((item) => new Date(item.updatedAt).getTime())
    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps)
  })

  it('paginates items', () => {
    const page = paginateItems(seededItems, 1, 8)
    expect(page).toHaveLength(8)
    expect(page[0]).toBe(seededItems[8])
    expect(paginateItems(seededItems, 99, 8)).toHaveLength(0)
  })
})

describe('itemsReducer', () => {
  it('creates an item at the top and advances the id counter', () => {
    const before = createItemsState(seededItems.slice(0, 2))
    const id = nextItemId(before)
    const state = itemsReducer(before, {
      type: 'create',
      item: sampleInput,
      id,
      timestamp: NOW.toISOString(),
    })
    expect(state.items).toHaveLength(3)
    expect(state.items[0].id).toBe('ITM-003')
    expect(state.items[0].owner.initials).toBe('MC')
    expect(state.idCounter).toBe(3)
  })

  it('updates an item and bumps updatedAt', () => {
    const state = itemsReducer(initialItemsState, {
      type: 'update',
      id: 'ITM-001',
      item: { name: 'Renamed item', status: 'blocked' },
      timestamp: '2026-12-02T15:00:00.000Z',
    })
    const updated = state.items.find((item) => item.id === 'ITM-001')
    expect(updated?.name).toBe('Renamed item')
    expect(updated?.status).toBe('blocked')
    expect(updated?.updatedAt).toBe('2026-12-02T15:00:00.000Z')
  })

  it('deletes an item', () => {
    const state = itemsReducer(initialItemsState, { type: 'delete', id: 'ITM-001' })
    expect(state.items).toHaveLength(23)
    expect(state.items.find((item) => item.id === 'ITM-001')).toBeUndefined()
  })

  it('resets to the seeded state', () => {
    const mutated = itemsReducer(initialItemsState, { type: 'delete', id: 'ITM-001' })
    const reset = itemsReducer(mutated, { type: 'reset' })
    expect(reset.items).toHaveLength(seededItems.length)
    expect(reset.items[0].id).toBe(seededItems[0].id)
  })
})

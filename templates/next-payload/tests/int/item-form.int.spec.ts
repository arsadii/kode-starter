import { describe, expect, it } from 'vitest'

import { itemFormSchema, itemToFormValues } from '@/lib/mock/item-schema'
import { seededItems } from '@/lib/mock/items'

const validValues = {
  name: 'Ship dashboard polish',
  description: 'Tighten spacing, confirm dark mode tokens, and ship the dashboard.',
  status: 'in_progress' as const,
  category: 'Engineering' as const,
  priority: 'high' as const,
  ownerName: 'Maya Chen',
  ownerEmail: 'maya@example.com',
  dueDate: '2026-12-20',
}

describe('itemFormSchema', () => {
  it('accepts valid values', () => {
    const result = itemFormSchema.safeParse(validValues)
    expect(result.success).toBe(true)
  })

  it('trims string values', () => {
    const result = itemFormSchema.parse({ ...validValues, name: '  Trimmed  ' })
    expect(result.name).toBe('Trimmed')
  })

  it('rejects names shorter than 2 characters or longer than 80', () => {
    expect(itemFormSchema.safeParse({ ...validValues, name: 'a' }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, name: 'x'.repeat(81) }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, name: 'x'.repeat(80) }).success).toBe(true)
  })

  it('rejects descriptions outside 10–500 characters', () => {
    expect(itemFormSchema.safeParse({ ...validValues, description: 'short' }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, description: 'x'.repeat(501) }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, description: 'x'.repeat(500) }).success).toBe(true)
  })

  it('rejects invalid emails', () => {
    expect(itemFormSchema.safeParse({ ...validValues, ownerEmail: 'not-an-email' }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, ownerEmail: 'a@b.co' }).success).toBe(true)
  })

  it('rejects invalid due dates', () => {
    expect(itemFormSchema.safeParse({ ...validValues, dueDate: '' }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, dueDate: '12/20/2026' }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, dueDate: '2026-02-31' }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, dueDate: '2028-02-29' }).success).toBe(true)
  })

  it('rejects unknown enum values', () => {
    expect(itemFormSchema.safeParse({ ...validValues, status: 'archived' }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, category: 'Legal' }).success).toBe(false)
    expect(itemFormSchema.safeParse({ ...validValues, priority: 'critical' }).success).toBe(false)
  })
})

describe('itemToFormValues', () => {
  it('maps an existing item to form values', () => {
    const item = seededItems[0]
    const values = itemToFormValues(item)
    expect(values.name).toBe(item.name)
    expect(values.ownerName).toBe(item.owner.name)
    expect(values.ownerEmail).toBe(item.owner.email)
    expect(values.dueDate).toBe(item.dueDate)
    expect(itemFormSchema.safeParse(values).success).toBe(true)
  })

  it('provides sensible defaults for a new item', () => {
    const values = itemToFormValues(null)
    expect(values.status).toBe('todo')
    expect(values.priority).toBe('medium')
    expect(values.category).toBe('Engineering')
    expect(values.name).toBe('')
  })
})

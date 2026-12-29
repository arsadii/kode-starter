import { ItemsTable } from '@/components/dashboard/items/items-table'

export const metadata = {
  title: 'Items',
}

export default function ItemsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Items</h1>
        <p className="text-sm text-muted-foreground">
          Browse, filter, and manage every work item in the workspace.
        </p>
      </div>
      <ItemsTable />
    </div>
  )
}

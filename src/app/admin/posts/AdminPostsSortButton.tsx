'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ActionIcon } from '@mantine/core'
import { IconSortAscending, IconSortDescending } from '@tabler/icons-react'
import { UI_CONSTANTS } from '@/const/ui'

type SortField = 'title' | 'author' | 'createdAt' | 'updatedAt'

type AdminPostsSortButtonProps = {
  field: SortField
}

export function AdminPostsSortButton({ field }: AdminPostsSortButtonProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentSortField = searchParams.get('sortField') || 'createdAt'
  const currentSortOrder = searchParams.get('sortOrder') || 'desc'

  const handleSort = () => {
    const params = new URLSearchParams(searchParams.toString())

    if (currentSortField === field) {
      // 同じフィールドの場合は順序を反転
      params.set('sortOrder', currentSortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      // 別のフィールドの場合は昇順でセット
      params.set('sortField', field)
      params.set('sortOrder', 'asc')
    }

    // ページをリセット
    params.delete('page')

    // biome-ignore lint/suspicious/noExplicitAny: Next.js router type limitation with dynamic query params
    router.push(`?${params.toString()}` as any)
  }

  const isActive = currentSortField === field

  return (
    <ActionIcon variant="subtle" size="sm" onClick={handleSort}>
      {isActive && currentSortOrder === 'asc' ? (
        <IconSortAscending size={UI_CONSTANTS.ICON_SIZE.DEFAULT} />
      ) : (
        <IconSortDescending size={UI_CONSTANTS.ICON_SIZE.DEFAULT} />
      )}
    </ActionIcon>
  )
}

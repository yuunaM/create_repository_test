'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ActionIcon } from '@mantine/core'
import { IconSortAscending, IconSortDescending } from '@tabler/icons-react'
import { UI_CONSTANTS } from '@/const/ui'

type SortField = 'title' | 'createdAt' | 'updatedAt'

type PostsSortButtonProps = {
  field: SortField
}

export function PostsSortButton({ field }: PostsSortButtonProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentSortField = searchParams.get('sortField') || 'createdAt'
  const currentSortOrder = searchParams.get('sortOrder') || 'desc'

  const handleSort = () => {
    const params = new URLSearchParams(searchParams.toString())

    if (currentSortField === field) {
      params.set('sortOrder', currentSortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      params.set('sortField', field)
      params.set('sortOrder', 'asc')
    }

    params.delete('page')
    // biome-ignore lint/suspicious/noExplicitAny: Next.js router type limitation with dynamic query params
    router.push(`?${params.toString()}` as any, { scroll: false })
  }

  const isActive = currentSortField === field

  return (
    <ActionIcon variant="subtle" size="xs" onClick={handleSort}>
      {isActive && currentSortOrder === 'desc' ? (
        <IconSortDescending size={UI_CONSTANTS.ICON_SIZE.MEDIUM} />
      ) : (
        <IconSortAscending size={UI_CONSTANTS.ICON_SIZE.MEDIUM} />
      )}
    </ActionIcon>
  )
}

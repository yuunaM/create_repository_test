'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Pagination, Flex, Text } from '@mantine/core'

type AdminPostsPaginationProps = {
  currentPage: number
  pageSize: number
  total: number
  totalPages: number
}

export function AdminPostsPagination({
  currentPage,
  pageSize,
  total,
  totalPages
}: AdminPostsPaginationProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(page))
    // biome-ignore lint/suspicious/noExplicitAny: Next.js router type limitation with dynamic query params
    router.push(`?${params.toString()}` as any)
  }

  if (totalPages <= 1) return null

  return (
    <Flex justify="space-between" align="center" mt="md">
      <Text size="sm" c="dimmed">
        全{total}件中 {(currentPage - 1) * pageSize + 1}-
        {Math.min(currentPage * pageSize, total)}
        件を表示
      </Text>
      <Pagination
        value={currentPage}
        onChange={handlePageChange}
        total={totalPages}
        size="sm"
      />
    </Flex>
  )
}

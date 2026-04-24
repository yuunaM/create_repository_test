import { Realtime } from './Realtime'
import { serverApi } from '~/lib/trpc/server-api'
import { Flex } from '@mantine/core'

export const dynamic = 'force-dynamic'

export default async function RealtimePage() {
  const api = await serverApi()
  const realtimeRows = await api.dev.realtime.list()

  return (
    <Flex
      direction="column"
      justify="center"
      align="center"
      p="6rem"
      mih="100vh"
    >
      <Realtime realtimeRows={realtimeRows} />
    </Flex>
  )
}

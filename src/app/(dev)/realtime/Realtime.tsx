'use client'

import {
  Button,
  Checkbox,
  Container,
  Input,
  LoadingOverlay,
  Table
} from '@mantine/core'
import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { supabase } from '~/lib/supabase/client-browser'
import { clientApi } from '~/lib/trpc/client-api'
import { getUtcToJst, toStringDateTime } from '~/util/date'

type RealtimeProps = {
  realtimeRows: RealtimeRow[]
}

const CHANNEL_NAME = 'realtime'

type RealtimeRow = {
  id: string
  string: string
  number: number
  boolean: boolean
  createdAt: Date
  updatedAt: Date
}

type RealtimeReducerState = {
  rows: RealtimeRow[]
}

type RealtimeReducerAction =
  | {
      type: 'SETROW' | 'ADDROW' | 'DELETEROW'
      payload: RealtimeRow
    }
  | {
      type: 'SETALL'
      payload: RealtimeRow[]
    }

function realtimeReducer(
  state: RealtimeReducerState,
  action: RealtimeReducerAction
) {
  switch (action.type) {
    case 'SETROW':
      return {
        rows: state.rows.map((row) =>
          row.id === (action.payload as RealtimeRow).id ? action.payload : row
        )
      }

    case 'ADDROW':
      return {
        rows: [...state.rows, action.payload as RealtimeRow]
      }

    case 'DELETEROW':
      return {
        rows: state.rows.filter(
          (row) => row.id !== (action.payload as RealtimeRow).id
        )
      }

    case 'SETALL':
      return {
        rows: action.payload
      }
  }
}

export const Realtime = ({ realtimeRows }: RealtimeProps) => {
  const [realtimeState, realtimeDispatch] = useReducer(realtimeReducer, {
    rows: []
  })

  const createRealtime = clientApi.dev.realtime.create.useMutation()
  const updateRealtime = clientApi.dev.realtime.update.useMutation()
  const deleteRealtime = clientApi.dev.realtime.delete.useMutation()

  // 各ミューテーションのローディング状態を統合
  const isLoading =
    createRealtime.isPending ||
    updateRealtime.isPending ||
    deleteRealtime.isPending

  useEffect(() => {
    subscribeRealtime()

    realtimeDispatch({
      type: 'SETALL',
      payload: realtimeRows ?? []
    })

    // WSチャネルをすべて閉じる(removeChannelでは閉じられない症状があるため、removeAllChannelsを使用)
    return () => {
      supabase.removeAllChannels()
    }
  }, [])

  const handleOnChangeString = useCallback(
    (row: RealtimeRow, value: string) => {
      realtimeDispatch({
        type: 'SETROW',
        payload: { ...row, string: value }
      })
    },
    []
  )

  const handleOnChangeNumber = useCallback(
    (row: RealtimeRow, value: number) => {
      realtimeDispatch({
        type: 'SETROW',
        payload: { ...row, number: value }
      })
    },
    []
  )

  const handleOnKeyDownSubmit = useCallback(
    async (row: RealtimeRow) => {
      if (updateRealtime.isPending) return
      await updateRealtime.mutateAsync({
        id: row.id,
        data: row
      })
    },
    [updateRealtime]
  )

  const handleOnChangeBoolean = useCallback(
    async (row: RealtimeRow, value: boolean) => {
      if (updateRealtime.isPending) return
      await updateRealtime.mutateAsync({
        id: row.id,
        data: { ...row, boolean: value }
      })
    },
    [updateRealtime]
  )

  const handleOnClickDelete = useCallback(
    async (id: string) => {
      if (deleteRealtime.isPending) return
      await deleteRealtime.mutateAsync({ id })
    },
    [deleteRealtime]
  )

  const tableRows = useMemo(() => {
    return realtimeState.rows.map((row) => (
      <Table.Tr key={row.id}>
        <Table.Td>{row.id}</Table.Td>
        <Table.Td>
          <Input
            type="text"
            value={row.string}
            onChange={(e) => handleOnChangeString(row, e.target.value)}
            onKeyDown={(e) =>
              e.key === 'Enter' ? handleOnKeyDownSubmit(row) : undefined
            }
            disabled={isLoading}
          />
        </Table.Td>
        <Table.Td>
          <Input
            type="number"
            value={row.number}
            onChange={(e) => handleOnChangeNumber(row, Number(e.target.value))}
            onKeyDown={(e) =>
              e.key === 'Enter' ? handleOnKeyDownSubmit(row) : undefined
            }
            disabled={isLoading}
          />
        </Table.Td>
        <Table.Td>
          <Checkbox
            checked={row.boolean}
            onChange={(e) => handleOnChangeBoolean(row, e.target.checked)}
            disabled={isLoading}
          />
        </Table.Td>
        <Table.Td>{toStringDateTime(row.createdAt)}</Table.Td>
        <Table.Td>{toStringDateTime(row.updatedAt)}</Table.Td>
        <Table.Td>
          <Button
            color="red"
            onClick={() => handleOnClickDelete(row.id)}
            disabled={isLoading}
          >
            削除
          </Button>
        </Table.Td>
      </Table.Tr>
    ))
  }, [realtimeState])

  const subscribeRealtime = useCallback(() => {
    supabase
      .channel(CHANNEL_NAME)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'Realtime' },
        (payload) => {
          console.log(payload)
          switch (payload.eventType) {
            case 'INSERT':
              realtimeDispatch({
                type: 'ADDROW',
                payload: {
                  ...payload.new,
                  createdAt: getUtcToJst(payload.new.createdAt),
                  updatedAt: getUtcToJst(payload.new.updatedAt)
                } as RealtimeRow
              })
              break
            case 'UPDATE':
              realtimeDispatch({
                type: 'SETROW',
                payload: {
                  ...payload.new,
                  createdAt: getUtcToJst(payload.new.createdAt),
                  updatedAt: getUtcToJst(payload.new.updatedAt)
                } as RealtimeRow
              })
              break
            case 'DELETE':
              realtimeDispatch({
                type: 'DELETEROW',
                payload: payload.old as RealtimeRow
              })
              break
          }
        }
      )
      .subscribe()
  }, [])

  const handleAddRow = useCallback(async () => {
    if (createRealtime.isPending) return
    await createRealtime.mutateAsync()
  }, [createRealtime])

  return (
    <Container>
      <LoadingOverlay visible={isLoading} />
      <Button onClick={handleAddRow} disabled={isLoading}>
        追加
      </Button>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>ID</Table.Th>
            <Table.Th>文字列</Table.Th>
            <Table.Th>数値</Table.Th>
            <Table.Th>真偽値</Table.Th>
            <Table.Th>作成日</Table.Th>
            <Table.Th>更新日</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>{tableRows}</Table.Tbody>
      </Table>
    </Container>
  )
}

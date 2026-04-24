import { router } from '~/lib/trpc/trpc'
import { realtimeRepository } from '../../repository/realtime'
import { userProcedure } from '../../middleware'
import { z } from 'zod'
import type { inferProcedureOutput } from '@trpc/server'

export const realtimeRouter = router({
  create: userProcedure.mutation(async () => {
    return await realtimeRepository.create()
  }),
  list: userProcedure.query(async () => {
    return await realtimeRepository.findMany()
  }),
  update: userProcedure
    .input(
      z.object({
        id: z.string(),
        data: z.object({
          string: z.string().optional(),
          number: z.number().optional(),
          boolean: z.boolean().optional()
        })
      })
    )
    .mutation(async ({ input }) => {
      return await realtimeRepository.update(input)
    }),
  delete: userProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      return await realtimeRepository.delete(input)
    })
})

export type RealtimeListReturnType = inferProcedureOutput<
  typeof realtimeRouter.list
>

import { router } from '~/lib/trpc/trpc'
import { publicProcedure } from '../../middleware'
import {
  chatMessageSchema,
  chatMessageListInputSchema,
  chatMessageLatestInputSchema
} from '~/schema/chatMessage'
import { chatMessageRepository } from '../../repository/chatMessage'

export const chatRouter = router({
  // メッセージ一覧を取得
  list: publicProcedure
    .input(chatMessageListInputSchema)
    .query(async ({ input }) => {
      return await chatMessageRepository.findMany(input)
    }),

  // メッセージを送信
  send: publicProcedure.input(chatMessageSchema).mutation(async ({ input }) => {
    return await chatMessageRepository.create(input)
  }),

  // 最新のメッセージを取得（ポーリング用）
  getLatest: publicProcedure
    .input(chatMessageLatestInputSchema)
    .query(async ({ input }) => {
      return await chatMessageRepository.findLatest(input)
    })
})

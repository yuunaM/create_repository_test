import type { Prisma } from '@prisma/client'
import { prisma } from '~/prisma/prismaClient'
import { nowDateTime } from '~/util/date'
import { withNotFoundHandler } from '../lib/errors'

export const realtimeRepository = {
  async create() {
    const now = nowDateTime()

    return prisma.realtime.create({
      data: {
        createdAt: now,
        updatedAt: now
      }
    })
  },
  async findMany() {
    return prisma.realtime.findMany({
      orderBy: { id: 'asc' }
    })
  },
  async update({ id, data }: { id: string; data: Prisma.RealtimeUpdateInput }) {
    return withNotFoundHandler('リアルタイムデータ', () =>
      prisma.realtime.update({
        where: { id },
        data: {
          string: data.string,
          number: data.number,
          boolean: data.boolean,
          updatedAt: nowDateTime()
        }
      })
    )
  },
  async delete({ id }: { id: string }) {
    return withNotFoundHandler('リアルタイムデータ', () =>
      prisma.realtime.delete({
        where: { id }
      })
    )
  }
}

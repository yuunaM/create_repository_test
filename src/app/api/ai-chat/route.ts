import { openai } from '@ai-sdk/openai'
import { streamText, type UIMessage, convertToModelMessages } from 'ai'

export const maxDuration = 30

export const POST = async (req: Request) => {
  const { messages } = (await req.json()) as {
    messages: UIMessage[]
  }

  const result = streamText({
    model: openai('gpt-4.1-nano'),
    system: 'あなたは親切なアシスタントです。日本語で回答してください。',
    messages: await convertToModelMessages(messages)
  })

  return result.toUIMessageStreamResponse()
}

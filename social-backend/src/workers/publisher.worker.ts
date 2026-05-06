import { publishPost } from '../services/publish.service'

export default {
  async queue(batch: any, env: any) {
    for (const message of batch.messages) {
      const data = message.body

      console.log('Processing job:', data)

      await publishPost(data, env)
    }
  },
}
import { getScheduledPosts, removePost } from '../utils/scheduler.store'
import { publishPost } from '../services/publish.service'

export const runScheduler = async (env: any) => {
  const posts = getScheduledPosts()
  const now = Date.now()

  for (let i = 0; i < posts.length; i++) {
    const post = posts[i]
    const scheduledTime = new Date(post.scheduled_at).getTime()

    if (scheduledTime <= now) {
      console.log("Publishing scheduled post")

      // ✅ Step 1: publish
      await publishPost(post, env)

      // ✅ Step 2: update DB status
      await env.DB.prepare(
        `UPDATE posts SET status = 'posted' WHERE content = ?`
      )
        .bind(post.content)
        .run()

      // ✅ Step 3: remove from memory
      removePost(i)
    }
  }
}
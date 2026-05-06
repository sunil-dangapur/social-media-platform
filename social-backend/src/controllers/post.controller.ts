import { Context } from 'hono'
import { sendToQueue } from '../queue/producer'
import { addScheduledPost } from '../utils/scheduler.store'
import { createPostInDB, getPostsFromDB } from '../services/post.service'

// ✅ CREATE POST
export const createPost = async (c: Context) => {
  try {
    const body = await c.req.json()
    const user: any = c.get('user')

    // 🔒 safety check
    if (!user || !user.userId) {
      return c.json({
        success: false,
        error: "Unauthorized"
      }, 401)
    }

    // validate input
    if (!body.content || typeof body.content !== 'string') {
      return c.json({
        success: false,
        error: "content is required"
      }, 400)
    }

    if (!body.platforms || !Array.isArray(body.platforms)) {
      return c.json({
        success: false,
        error: "platforms array required"
      }, 400)
    }

    // attach user_id
    const postData = {
      ...body,
      user_id: user.userId
    }

    // save in DB
    await createPostInDB(c.env, postData)

    // schedule logic
    if (body.scheduled_at) {
      const scheduledTime = new Date(body.scheduled_at).getTime()
      const now = Date.now()

      if (scheduledTime > now) {
        addScheduledPost(postData)

        return c.json({
          success: true,
          message: "Stored for scheduling ⏳"
        })
      }
    }

    // send immediately
    const result = await sendToQueue(c.env, postData)

    return c.json({
      success: true,
      data: result
    })

  } catch (error: any) {
    return c.json({
      success: false,
      error: error?.message || error
    }, 500)
  }
}

// ✅ GET POSTS (only current user)
export const getPosts = async (c: Context) => {
  try {
    const user: any = c.get('user')
    const status = c.req.query('status')

    if (!user || !user.userId) {
      return c.json({
        success: false,
        error: "Unauthorized"
      }, 401)
    }

    const posts = await getPostsFromDB(c.env, user.userId, status)

    return c.json({
      success: true,
      data: posts
    })

  } catch (error: any) {
    return c.json({
      success: false,
      error: error?.message || error
    }, 500)
  }
}

// ✅ RETRY POST
export const retryPost = async (c: Context) => {
  try {
    const user: any = c.get('user')
    const { id } = await c.req.json()

    if (!user || !user.userId) {
      return c.json({
        success: false,
        error: "Unauthorized"
      }, 401)
    }

    const post = await c.env.DB.prepare(
      `SELECT * FROM posts WHERE id = ? AND user_id = ?`
    )
      .bind(id, user.userId)
      .first()

    if (!post) {
      return c.json({
        success: false,
        error: "Post not found or not yours"
      }, 404)
    }

    await sendToQueue(c.env, {
      content: post.content,
      platforms: JSON.parse(post.platforms),
      user_id: user.userId
    })

    return c.json({
      success: true,
      message: "Retry triggered 🚀"
    })

  } catch (error: any) {
    return c.json({
      success: false,
      error: error?.message || error
    }, 500)
  }
}
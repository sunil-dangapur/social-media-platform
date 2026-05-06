import { TelegramPlatform } from './platform/telegram.platform'

export const publishPost = async (body: any, env: any) => {
  const results: any[] = []

  try {
    const telegram = new TelegramPlatform(env)

    await telegram.authenticate()

    const result = await telegram.publish({
      content: body.content,
    })

    results.push(result)

    // ✅ success
    if (result.success) {
      await env.DB.prepare(
        `UPDATE posts SET status = 'posted', error = NULL WHERE content = ?`
      )
        .bind(body.content)
        .run()
    } else {
      // ❌ failure
      await env.DB.prepare(
        `UPDATE posts SET status = 'failed', error = ? WHERE content = ?`
      )
        .bind(JSON.stringify(result.error), body.content)
        .run()
    }

  } catch (error: any) {
    results.push({
      success: false,
      platform: 'telegram',
      error: error?.message || error,
    })

    await env.DB.prepare(
      `UPDATE posts SET status = 'failed', error = ? WHERE content = ?`
    )
      .bind(error?.message || "Unknown error", body.content)
      .run()
  }

  return results
}
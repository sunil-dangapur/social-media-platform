export const createPostInDB = async (env: any, post: any) => {
  await env.DB.prepare(
    `INSERT INTO posts (user_id, content, platforms, status, scheduled_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(
      post.user_id,
      post.content,
      JSON.stringify(post.platforms),
      post.scheduled_at ? 'scheduled' : 'posted',
      post.scheduled_at || null,
      new Date().toISOString()
    )
    .run()
}

export const getPostsFromDB = async (env: any, userId: number) => {
  const result = await env.DB.prepare(
    `SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC`
  )
    .bind(userId)
    .all()

  return result.results.map((row: any) => ({
    ...row,
    platforms: JSON.parse(row.platforms || '[]'),
  }))
}
export const sendToQueue = async (env: any, data: any) => {
  if (!env.POST_QUEUE) {
    console.log("Queue not available → running directly")

    // fallback (direct execution)
    const { publishPost } = await import('../services/publish.service')
    return await publishPost(data, env)
  }

  await env.POST_QUEUE.send({
    type: 'publish_post',
    payload: data,
  })
}
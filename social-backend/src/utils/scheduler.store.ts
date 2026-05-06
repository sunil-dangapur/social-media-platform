let scheduledPosts: any[] = []

export const addScheduledPost = (post: any) => {
  scheduledPosts.push(post)
}

export const getScheduledPosts = () => {
  return scheduledPosts
}

export const removePost = (index: number) => {
  scheduledPosts.splice(index, 1)
}
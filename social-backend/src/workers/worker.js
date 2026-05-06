import cron from "node-cron"
import axios from "axios"

const TOKEN = "YOUR_TELEGRAM_BOT_TOKEN"
const CHAT_ID = "YOUR_CHAT_ID"

// run every 1 minute
cron.schedule("* * * * *", async () => {
  console.log("Checking scheduled posts...")

  try {
    const res = await axios.get("http://localhost:8787/api/posts/pending")
    const posts = res.data.data

    for (const post of posts) {
      const now = new Date()
      const scheduled = new Date(post.scheduledTime)

      if (scheduled <= now) {

        // send to telegram
        await axios.post(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
          chat_id: CHAT_ID,
          text: post.content
        })

        // update status
        await axios.put(`http://localhost:8787/api/posts/${post.id}`, {
          status: "posted"
        })

        console.log("Posted:", post.id)
      }
    }

  } catch (err) {
    console.log("Worker error:", err.message)
  }
})
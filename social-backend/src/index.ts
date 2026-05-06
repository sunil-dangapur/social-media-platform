import { Hono } from "hono";
import { cors } from "hono/cors";
import postRoutes from "./routes/post.routes";
import authRoutes from "./routes/auth.routes";

const app = new Hono();

// ==============================
// ✅ FIXED CORS (IMPORTANT)
// ==============================
app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

// ✅ FIX: handle preflight explicitly
app.options("*", (c) => {
  return c.body(null, 204);
});

// ==============================
// ROUTES
// ==============================
app.route("/api/posts", postRoutes);
app.route("/api/auth", authRoutes);

app.get("/health", (c) => c.json({ status: "ok" }));

// ==============================
// TELEGRAM SENDER (NO CHANGE)
// ==============================
async function sendToTelegram(post: any, env: any) {
  const BOT_TOKEN = env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = env.TELEGRAM_CHAT_ID;

  if (post.media_url) {
    if (post.media_type?.startsWith("image")) {
      return fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          photo: post.media_url,
          caption: post.content || "",
        }),
      });
    }

    if (post.media_type?.startsWith("video")) {
      return fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendVideo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          video: post.media_url,
          caption: post.content || "",
        }),
      });
    }

    if (post.media_type?.startsWith("audio")) {
      return fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendAudio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          audio: post.media_url,
          caption: post.content || "",
        }),
      });
    }
  }

  // fallback → text
  return fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text: post.content,
    }),
  });
}

// ==============================
// QUEUE (NO CHANGE)
// ==============================
export default {
  fetch: app.fetch,

  async queue(batch: any, env: any) {
    for (const message of batch.messages) {
      const post = message.body;

      try {
        await sendToTelegram(post, env);
        console.log("✅ Sent (queue):", post.content);
      } catch (err) {
        console.error("❌ Queue failed:", err);
        throw err;
      }
    }
  },

  // ==============================
  // CRON (NO CHANGE)
  // ==============================
  async scheduled(event: any, env: any) {
    console.log("⏰ Cron running...");

    const now = new Date().toISOString();

    const result = await env.DB.prepare(`
      SELECT * FROM posts 
      WHERE scheduled_at IS NOT NULL 
      AND scheduled_at <= ? 
      AND status = 'pending'
    `)
      .bind(now)
      .all();

    const posts = result.results;

    for (const post of posts) {
      try {
        await env.DB.prepare(`
          UPDATE posts SET status = 'processing' WHERE id = ?
        `).bind(post.id).run();

        await sendToTelegram(post, env);

        console.log("✅ Sent (scheduled):", post.id);

        await env.DB.prepare(`
          UPDATE posts SET status = 'posted' WHERE id = ?
        `).bind(post.id).run();

      } catch (err) {
        console.log("❌ Cron failed:", err);

        await env.DB.prepare(`
          UPDATE posts SET status = 'pending' WHERE id = ?
        `).bind(post.id).run();
      }
    }
  },
};
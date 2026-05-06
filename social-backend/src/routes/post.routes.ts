import { Hono } from "hono";
import { authMiddleware } from "../middleware/auth.middleware";

const router = new Hono();

// =======================
// CREATE POST
// =======================
router.post("/", authMiddleware, async (c) => {
  try {
    const user: any = c.get("user");

    const body = await c.req.json();
    const content = body.content;
    const mediaUrl = body.media_url;
    const mediaType = body.media_type;
    const scheduledAt = body.scheduled_at;

    if (!content && !mediaUrl) {
      return c.json({ error: "Content or media required" }, 400);
    }

    // ✅ SAVE POST
    await c.env.DB.prepare(
      "INSERT INTO posts (content, media_url, media_type, user_id, scheduled_at, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    )
      .bind(
        content,
        mediaUrl || null,
        mediaType || null,
        user.id,
        scheduledAt || null,
        new Date().toISOString()
      )
      .run();

    // =======================
    // SCHEDULE
    // =======================
    if (scheduledAt) {
      await c.env.POST_QUEUE.send({
        content,
        mediaUrl,
        mediaType,
        userId: user.id,
        scheduledAt,
      });

      return c.json({ message: "Post scheduled ⏰" });
    }

    // =======================
    // TELEGRAM SEND
    // =======================
    const BOT_TOKEN = c.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = c.env.TELEGRAM_CHAT_ID;

    if (mediaUrl) {
      const fileRes = await fetch(mediaUrl);
      const blob = await fileRes.blob();

      const formData = new FormData();
      formData.append("chat_id", CHAT_ID);

      if (mediaType?.startsWith("image")) {
        formData.append("photo", blob, "image.jpg");
      } else if (mediaType?.startsWith("video")) {
        formData.append("video", blob, "video.mp4");
      } else if (mediaType?.startsWith("audio")) {
        formData.append("audio", blob, "audio.mp3");
      }

      formData.append("caption", content || "");

      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: "POST",
        body: formData,
      });

    } else {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: content,
        }),
      });
    }

    return c.json({ message: "Post sent to Telegram 🚀" });

  } catch (err: any) {
    return c.json({ error: err.message || "Error" }, 500);
  }
});


// =======================
// GET POSTS
// =======================
router.get("/", authMiddleware, async (c) => {
  try {
    const user: any = c.get("user");

    const result = await c.env.DB.prepare(
      "SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC"
    )
      .bind(user.id)
      .all();

    return c.json({ data: result.results });

  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});


// =======================
// FILE UPLOAD (R2)
// =======================
router.post("/upload", authMiddleware, async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return c.json({ error: "No file uploaded" }, 400);
    }

    const fileName = `${Date.now()}-${file.name}`;

    await c.env.R2.put(fileName, file.stream(), {
      httpMetadata: { contentType: file.type },
    });

    const fileUrl = `http://127.0.0.1:8787/api/posts/files/${fileName}`;

    return c.json({
      message: "File uploaded",
      url: fileUrl,
      type: file.type,
    });

  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});


// =======================
// SERVE FILE
// =======================
router.get("/files/:key", async (c) => {
  const key = c.req.param("key");

  const object = await c.env.R2.get(key);

  if (!object) {
    return c.text("File not found", 404);
  }

  return new Response(object.body, {
    headers: {
      "Content-Type":
        object.httpMetadata?.contentType || "application/octet-stream",
    },
  });
});

export default router;
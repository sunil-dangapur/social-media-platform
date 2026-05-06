import { Context, Next } from "hono";
import { verify } from "hono/jwt";

export const authMiddleware = async (c: Context, next: Next) => {
  try {
    const authHeader = c.req.header("Authorization");

    if (!authHeader) {
      return c.json({ error: "Unauthorized - No token" }, 401);
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return c.json({ error: "Unauthorized - Invalid token format" }, 401);
    }

    // ✅ FIX: ADD ALGORITHM
    const decoded = await verify(token, "secret123", "HS256");

    c.set("user", decoded);

    await next();

  } catch (err) {
    console.log("JWT ERROR:", err);
    return c.json({ error: "Unauthorized - Token invalid" }, 401);
  }
};
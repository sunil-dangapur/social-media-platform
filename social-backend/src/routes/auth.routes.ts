import { Hono } from "hono";
import { sign } from "hono/jwt";

const auth = new Hono();

// =======================
// REGISTER
// =======================
auth.post("/register", async (c) => {
  try {
    const body = await c.req.json();
    const email = body.email;
    const password = body.password;

    // validation
    if (!email || !password) {
      return c.json(
        { success: false, error: "Email and password required" },
        400
      );
    }

    // check existing user
    const existing = await c.env.DB
      .prepare("SELECT * FROM users WHERE email = ?")
      .bind(email)
      .first();

    if (existing) {
      return c.json(
        { success: false, error: "User already exists" },
        400
      );
    }

    // insert user
    const result = await c.env.DB
      .prepare("INSERT INTO users (email, password) VALUES (?, ?)")
      .bind(email, password)
      .run();

    // ✅ FIX: add algorithm
    const token = await sign(
      {
        id: result.meta.last_row_id,
        email,
      },
      "secret123",
      "HS256"
    );

    return c.json({
      success: true,
      token,
    });

  } catch (err: any) {
    return c.json(
      {
        success: false,
        error: err.message || "Registration failed",
      },
      500
    );
  }
});

// =======================
// LOGIN
// =======================
auth.post("/login", async (c) => {
  try {
    const body = await c.req.json();
    const email = body.email;
    const password = body.password;

    if (!email || !password) {
      return c.json(
        { success: false, error: "Email and password required" },
        400
      );
    }

    const user: any = await c.env.DB
      .prepare("SELECT * FROM users WHERE email = ?")
      .bind(email)
      .first();

    if (!user) {
      return c.json(
        { success: false, error: "User not found" },
        401
      );
    }

    if (user.password !== password) {
      return c.json(
        { success: false, error: "Wrong password" },
        401
      );
    }

    // ✅ FIX: add algorithm
    const token = await sign(
      {
        id: user.id,
        email: user.email,
      },
      "secret123",
      "HS256"
    );

    return c.json({
      success: true,
      token,
    });

  } catch (err) {
    return c.json(
      { success: false, error: "Login failed" },
      500
    );
  }
});

export default auth;
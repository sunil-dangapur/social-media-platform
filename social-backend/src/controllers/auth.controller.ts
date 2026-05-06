import { Context } from "hono";
import { sign } from "hono/jwt";
import { registerUser, loginUser } from "../services/auth.service";

// 🚀 REGISTER
export const register = async (c: Context) => {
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

    // ✅ call service (it only inserts user)
    const result = await registerUser(c.env, email, password);

    // ✅ manually create token (FIX)
    const token = await sign(
      {
        email,
      },
      "secret123"
    );

    return c.json(
      {
        success: true,
        token: token,     // ✅ now always exists
        message: result.message || "User registered",
      },
      201
    );

  } catch (error: any) {
    return c.json(
      {
        success: false,
        error: error.message || "Registration failed",
      },
      500
    );
  }
};


// 🚀 LOGIN
export const login = async (c: Context) => {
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

    const result = await loginUser(c.env, email, password);

    // ✅ loginUser likely returns token already
    return c.json(
      {
        success: true,
        token: result.token,
      },
      200
    );

  } catch (error: any) {
    return c.json(
      {
        success: false,
        error: error.message || "Login failed",
      },
      401
    );
  }
};
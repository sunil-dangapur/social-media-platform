import jwt from 'jsonwebtoken'

const SECRET = 'MY_SECRET_KEY'

// ✅ REGISTER
export const registerUser = async (env: any, email: string, password: string) => {
  await env.DB.prepare(
    `INSERT INTO users (email, password, created_at)
     VALUES (?, ?, ?)`
  )
    .bind(email, password, new Date().toISOString())
    .run()

  return { message: "User registered" }
}

// ✅ LOGIN (FIXED)
export const loginUser = async (env: any, email: string, password: string) => {
  const db = env.DB

  // 🔍 find user using SQL
  const user = await db
    .prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first()

  console.log("LOGIN USER:", user)

  // ❌ no user
  if (!user) {
    throw new Error("User not found")
  }

  // ❌ wrong password
  if (user.password !== password) {
    throw new Error("Invalid password")
  }

  // ✅ generate JWT token
  const token = jwt.sign(
    { id: user.id, email: user.email },
    SECRET,
    { expiresIn: "1h" }
  )

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
    },
  }
}

// ✅ VERIFY TOKEN
export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    throw new Error("Unauthorized")
  }
}
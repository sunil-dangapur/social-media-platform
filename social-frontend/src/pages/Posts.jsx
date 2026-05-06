import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

function Posts() {
  const [posts, setPosts] = useState([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const token = localStorage.getItem("token")

        if (!token) {
          navigate("/")
          return
        }

        const res = await fetch("http://127.0.0.1:8787/api/posts", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        let data = {}
        try {
          data = await res.json()
        } catch {
          throw new Error("Invalid server response")
        }

        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch posts")
        }

        setPosts(data.data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  const formatDate = (date) => {
    if (!date) return "—"
    return new Date(date).toLocaleString()
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">📄 Your Posts</h1>

        <button
          onClick={() => navigate("/dashboard")}
          className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-700"
        >
          ← Back
        </button>
      </div>

      {/* States */}
      {loading && <p className="text-gray-400">Loading posts...</p>}

      {error && (
        <p className="text-red-400 bg-red-500/10 p-3 rounded">
          {error}
        </p>
      )}

      {!loading && posts.length === 0 && (
        <p className="text-gray-400">No posts found.</p>
      )}

      {/* Posts List */}
      <div className="space-y-4 mt-4">
        {posts.map((p) => {
          const isScheduled = p.scheduledTime && new Date(p.scheduledTime) > new Date()

          return (
            <div
              key={p.id}
              className="bg-white/10 p-4 rounded-lg border border-white/10"
            >
              <p className="text-lg mb-2">{p.content}</p>

              <div className="text-sm text-gray-400 flex justify-between">

                {/* Status */}
                <span>
                  {isScheduled ? "⏰ Scheduled" : "✅ Posted"}
                </span>

                {/* Time */}
                <span>
                  {isScheduled
                    ? formatDate(p.scheduledTime)
                    : formatDate(p.createdAt)}
                </span>

              </div>
            </div>
          )
        })}
      </div>

    </div>
  )
}

export default Posts
import { useNavigate } from "react-router-dom"
import { useEffect } from "react"

function Dashboard() {
  const navigate = useNavigate()

  // ✅ protect route (fallback if ProtectedRoute fails)
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/")
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("token")
    navigate("/")
  }

  const goToCreate = (schedule = false) => {
    if (schedule) {
      navigate("/create?schedule=true")
    } else {
      navigate("/create")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 text-white p-6">

      {/* 🔝 Navbar */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold tracking-wide">
          🚀 Social Dashboard
        </h1>

        <div className="flex gap-3 flex-wrap">

          <button
            onClick={() => goToCreate(false)}
            className="bg-indigo-500 px-4 py-2 rounded-lg hover:bg-indigo-600 transition"
          >
            ➕ Create Post
          </button>

          <button
            onClick={() => goToCreate(true)}
            className="bg-yellow-500 px-4 py-2 rounded-lg hover:bg-yellow-600 transition"
          >
            ⏰ Schedule Post
          </button>

          <button
            onClick={() => navigate("/posts")}
            className="bg-green-500 px-4 py-2 rounded-lg hover:bg-green-600 transition"
          >
            📄 View Posts
          </button>

          <button
            onClick={handleLogout}
            className="bg-red-500 px-4 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>

        </div>
      </div>

      {/* 📊 Main Card */}
      <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20 shadow-xl">

        <h2 className="text-2xl font-semibold mb-4">
          Welcome to your dashboard 🎯
        </h2>

        <p className="text-gray-300 mb-6">
          Manage posts, schedule content, and track your activity.
        </p>

        {/* 📌 Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div
            onClick={() => goToCreate(false)}
            className="cursor-pointer p-5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/40 transition border border-indigo-500"
          >
            <h3 className="text-lg font-semibold">➕ Create Post</h3>
            <p className="text-sm text-gray-300 mt-1">
              Post instantly
            </p>
          </div>

          <div
            onClick={() => goToCreate(true)}
            className="cursor-pointer p-5 rounded-xl bg-yellow-500/20 hover:bg-yellow-500/40 transition border border-yellow-400"
          >
            <h3 className="text-lg font-semibold">⏰ Schedule Post</h3>
            <p className="text-sm text-gray-300 mt-1">
              Choose date & time
            </p>
          </div>

          <div
            onClick={() => navigate("/posts")}
            className="cursor-pointer p-5 rounded-xl bg-green-500/20 hover:bg-green-500/40 transition border border-green-400"
          >
            <h3 className="text-lg font-semibold">📄 View Posts</h3>
            <p className="text-sm text-gray-300 mt-1">
              See all your posts
            </p>
          </div>

        </div>

      </div>
    </div>
  )
}

export default Dashboard
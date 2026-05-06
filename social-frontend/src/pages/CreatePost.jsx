import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

function CreatePost() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isScheduleMode = searchParams.get("schedule") === "true";

  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [scheduledTime, setScheduledTime] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔒 redirect if no token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, []);

  const toISO = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d.toISOString();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() && !file) {
      return alert("Post content or file required");
    }

    if (isScheduleMode && !scheduledTime) {
      return alert("Please select date & time");
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        alert("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      // =========================
      // STEP 1: UPLOAD FILE
      // =========================
      let media_url = null;
      let media_type = null;

      if (file) {
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch(
          "https://social-backend.sunil-app.workers.dev/api/posts/upload", // ✅ FIXED
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          }
        );

        const uploadData = await uploadRes.json();

        if (!uploadRes.ok) {
          throw new Error(uploadData.error || "File upload failed");
        }

        media_url = uploadData.url;
        media_type = uploadData.type;
      }

      // =========================
      // STEP 2: CREATE POST
      // =========================
      const payload = {
        content: content.trim(),
        media_url,
        media_type,
        scheduled_at: isScheduleMode ? toISO(scheduledTime) : null,
      };

      const res = await fetch(
        "https://social-backend.sunil-app.workers.dev/api/posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // ✅ IMPORTANT
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Post failed");
      }

      alert(isScheduleMode ? "⏰ Post scheduled!" : "✅ Post sent!");
      navigate("/dashboard");

    } catch (err) {
      console.error(err);
      alert(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white p-6">
      <div className="w-full max-w-xl bg-white/10 p-6 rounded-xl backdrop-blur border border-white/20">
        <h1 className="text-2xl font-bold mb-4">
          {isScheduleMode ? "⏰ Schedule Post" : "➕ Create Post"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* CONTENT */}
          <textarea
            placeholder="Write your post..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full p-3 rounded bg-white/20 outline-none"
            rows={4}
          />

          {/* FILE */}
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full p-2 bg-white/20 rounded"
          />

          {/* SCHEDULE */}
          {isScheduleMode && (
            <div>
              <label className="text-sm">Select Date & Time</label>
              <input
                type="datetime-local"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full mt-1 p-2 rounded bg-white/20"
              />
            </div>
          )}

          {/* BUTTONS */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-500 px-4 py-2 rounded hover:bg-indigo-600 disabled:opacity-60"
            >
              {loading
                ? "Processing..."
                : isScheduleMode
                ? "Schedule Post"
                : "Post Now"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-700"
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default CreatePost;
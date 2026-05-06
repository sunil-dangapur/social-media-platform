function Button({ children, loading, ...props }) {
  return (
    <button
      {...props}
      className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:scale-105 transition transform p-3 rounded-lg font-semibold shadow-lg disabled:opacity-50"
    >
      {loading ? "Processing..." : children}
    </button>
  )
}

export default Button
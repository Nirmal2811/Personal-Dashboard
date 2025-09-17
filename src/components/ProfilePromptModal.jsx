import React, { useState } from "react";

function ProfilePromptModal({ isOpen, onSave, onClose, loading }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) {
      setError("Please enter both name and role.");
      return;
    }
    setError("");
    onSave({ name: name.trim(), role: role.trim() });
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-xs flex flex-col items-center border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Complete Your Profile</h3>
        <form className="flex flex-col gap-4 w-full" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white/60 dark:bg-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm"
            autoFocus
          />
          <input
            type="text"
            placeholder="Your Role (e.g. Developer)"
            value={role}
            onChange={e => setRole(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white/60 dark:bg-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm"
          />
          {error && <div className="text-red-500 text-xs text-center">{error}</div>}
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold shadow transition-colors" disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ProfilePromptModal;

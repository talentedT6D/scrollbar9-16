"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ADMIN_NAME = "Varun";
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "admin123";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (trimmed.toLowerCase() === ADMIN_NAME.toLowerCase()) {
      setShowPassword(true);
      setError("");
    } else {
      // Store audience name and redirect
      localStorage.setItem("user-name", trimmed);
      localStorage.setItem(
        "user-id",
        `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      );
      router.push("/audience");
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem("user-name", ADMIN_NAME);
      localStorage.setItem("user-role", "admin");
      router.push("/admin");
    } else {
      setError("Incorrect password");
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Live Video Rating
          </h1>
          <p className="text-gray-400">Enter your name to join the session</p>
        </div>

        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
          {!showPassword ? (
            <form onSubmit={handleNameSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  autoFocus
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white
                             placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500
                             focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={!name.trim()}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700
                           disabled:text-gray-500 text-white font-medium rounded-lg
                           transition-colors"
              >
                Join Session
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-2 bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full text-sm">
                  Welcome, {ADMIN_NAME}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Admin Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter password"
                  autoFocus
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white
                             placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500
                             focus:border-transparent"
                />
                {error && (
                  <p className="text-red-400 text-sm mt-2">{error}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={!password}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700
                           disabled:text-gray-500 text-white font-medium rounded-lg
                           transition-colors"
              >
                Enter as Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPassword(false);
                  setPassword("");
                  setError("");
                  setName("");
                }}
                className="w-full py-2 text-gray-400 hover:text-gray-300 text-sm transition-colors"
              >
                Go back
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

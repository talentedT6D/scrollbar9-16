"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useVideoSync } from "@/hooks/useVideoSync";
import { useAdminRatings } from "@/hooks/useRatings";
import VideoPlayer from "@/components/VideoPlayer";
import AdminControls from "@/components/AdminControls";
import { PLAYLIST } from "@/lib/videos";

export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("user-role");
    if (role !== "admin") {
      router.replace("/");
    } else {
      setAuthorized(true);
    }
  }, [router]);

  const {
    videoState,
    currentVideo,
    nextVideo,
    prevVideo,
    togglePlay,
    totalVideos,
  } = useVideoSync();

  const { averageRating, totalVotes } = useAdminRatings(currentVideo?.id || "");

  const handleLogout = () => {
    localStorage.removeItem("user-role");
    localStorage.removeItem("user-name");
    router.replace("/");
  };

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Logged in as Varun
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
        >
          Logout
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Video Player */}
        <VideoPlayer
          videoUrl={currentVideo?.url || ""}
          videoTitle={currentVideo?.title || ""}
          playing={videoState.playing}
          isAdmin
          onTogglePlay={togglePlay}
        />

        {/* Controls */}
        <div className="flex items-center justify-center">
          <AdminControls
            videoIndex={videoState.videoIndex}
            totalVideos={totalVideos}
            playing={videoState.playing}
            onNext={nextVideo}
            onPrev={prevVideo}
            onTogglePlay={togglePlay}
          />
        </div>

        {/* Live Ratings Panel */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h3 className="text-lg font-semibold mb-4">Live Audience Ratings</h3>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-400">Average Rating</p>
              <p className="text-4xl font-bold text-blue-400 tabular-nums">
                {averageRating.toFixed(1)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Votes</p>
              <p className="text-4xl font-bold text-purple-400 tabular-nums">
                {totalVotes}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="w-full bg-gray-800 rounded-full h-4">
              <div
                className="h-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                style={{ width: `${(averageRating / 10) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">0</span>
              <span className="text-xs text-gray-500">10</span>
            </div>
          </div>
        </div>

        {/* Playlist */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h3 className="text-lg font-semibold mb-4">Playlist</h3>
          <div className="space-y-2">
            {PLAYLIST.map((video, index) => (
              <div
                key={video.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  index === videoState.videoIndex
                    ? "bg-blue-600/20 border border-blue-500/30"
                    : "bg-gray-800/50 hover:bg-gray-800"
                }`}
              >
                <span className="text-sm font-mono text-gray-500 w-6">
                  {index + 1}
                </span>
                <span
                  className={
                    index === videoState.videoIndex
                      ? "text-blue-300"
                      : "text-gray-300"
                  }
                >
                  {video.title}
                </span>
                {index === videoState.videoIndex && (
                  <span className="ml-auto text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">
                    Now Playing
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

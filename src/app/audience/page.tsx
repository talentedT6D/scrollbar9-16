"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useVideoSync } from "@/hooks/useVideoSync";
import { useAudienceRating } from "@/hooks/useRatings";
import VideoPlayer from "@/components/VideoPlayer";
import RatingSlider from "@/components/RatingSlider";

export default function AudiencePage() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState("");

  useEffect(() => {
    const name = localStorage.getItem("user-name");
    const id = localStorage.getItem("user-id");
    if (!name) {
      router.replace("/");
      return;
    }
    setUserName(name);
    setUserId(id || name);
  }, [router]);

  const { videoState, currentVideo } = useVideoSync();
  const { rating, submitRating } = useAudienceRating(
    currentVideo?.id || "",
    userId
  );

  const handleLogout = () => {
    localStorage.removeItem("user-name");
    localStorage.removeItem("user-id");
    router.replace("/");
  };

  if (!userName) return null;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Live Session</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Welcome, {userName}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
        >
          Leave
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-8">
        {/* Video Player */}
        <VideoPlayer
          videoUrl={currentVideo?.url || ""}
          videoTitle={currentVideo?.title || ""}
          playing={videoState.playing}
        />

        {/* Rating Section */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 flex flex-col items-center">
          <RatingSlider
            rating={rating}
            onRatingChange={submitRating}
            disabled={!currentVideo?.id}
          />
          {!currentVideo?.id && (
            <p className="text-sm text-gray-500 mt-4">
              Waiting for the admin to start a video...
            </p>
          )}
        </div>

        <div className="text-center text-sm text-gray-600">
          <p>Move the slider to rate. Your rating updates in real-time.</p>
        </div>
      </main>
    </div>
  );
}

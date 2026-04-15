"use client";

import { useRef, useEffect } from "react";

interface VideoPlayerProps {
  videoUrl: string;
  videoTitle: string;
  playing?: boolean;
  isAdmin?: boolean;
  onTogglePlay?: () => void;
}

export default function VideoPlayer({
  videoUrl,
  videoTitle,
  playing = true,
  isAdmin = false,
  onTogglePlay,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Load new video when URL changes
  useEffect(() => {
    if (videoRef.current && videoUrl) {
      videoRef.current.load();
    }
  }, [videoUrl]);

  // Sync play/pause state from Firebase
  useEffect(() => {
    if (!videoRef.current || !videoUrl) return;

    if (playing) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [playing, videoUrl]);

  if (!videoUrl) {
    return (
      <div className="aspect-video bg-gray-900 rounded-xl flex items-center justify-center">
        <p className="text-gray-400 text-lg">
          Waiting for admin to start a video...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {videoTitle && (
        <h2 className="text-xl font-semibold text-white mb-3">{videoTitle}</h2>
      )}
      <video
        ref={videoRef}
        className="w-full aspect-video rounded-xl bg-black"
        controls={isAdmin}
        playsInline
        onClick={() => {
          if (isAdmin && onTogglePlay) onTogglePlay();
        }}
      >
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}

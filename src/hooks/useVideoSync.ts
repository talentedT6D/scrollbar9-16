"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { PLAYLIST } from "@/lib/videos";

export interface VideoState {
  videoIndex: number;
  playing: boolean;
}

const SESSION_ID = "session-1";

export function useVideoSync() {
  const [videoState, setVideoState] = useState<VideoState>({
    videoIndex: 0,
    playing: true,
  });

  // Fetch current state on mount
  useEffect(() => {
    async function fetchState() {
      const { data } = await supabase
        .from("video_state")
        .select("*")
        .eq("session_id", SESSION_ID)
        .single();

      if (data) {
        setVideoState({
          videoIndex: data.video_index,
          playing: data.playing,
        });
      } else {
        // Create initial state if none exists
        await supabase.from("video_state").upsert({
          session_id: SESSION_ID,
          video_index: 0,
          playing: true,
        });
      }
    }
    fetchState();
  }, []);

  // Listen for real-time changes
  useEffect(() => {
    const channel = supabase
      .channel("video-state-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "video_state",
          filter: `session_id=eq.${SESSION_ID}`,
        },
        (payload) => {
          const data = payload.new as Record<string, unknown>;
          if (data) {
            setVideoState({
              videoIndex: data.video_index as number,
              playing: data.playing as boolean,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateState = useCallback(async (index: number, playing: boolean) => {
    await supabase.from("video_state").upsert({
      session_id: SESSION_ID,
      video_index: index,
      playing,
    });
  }, []);

  const nextVideo = useCallback(() => {
    const next = videoState.videoIndex + 1;
    if (next < PLAYLIST.length) updateState(next, true);
  }, [videoState.videoIndex, updateState]);

  const prevVideo = useCallback(() => {
    const prev = videoState.videoIndex - 1;
    if (prev >= 0) updateState(prev, true);
  }, [videoState.videoIndex, updateState]);

  const togglePlay = useCallback(() => {
    updateState(videoState.videoIndex, !videoState.playing);
  }, [videoState, updateState]);

  const currentVideo = PLAYLIST[videoState.videoIndex] || PLAYLIST[0];

  return {
    videoState,
    currentVideo,
    nextVideo,
    prevVideo,
    togglePlay,
    totalVideos: PLAYLIST.length,
  };
}

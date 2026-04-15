"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

const SESSION_ID = "session-1";

// Audience: submit rating for current video
export function useAudienceRating(videoId: string, userId: string) {
  const [rating, setRatingLocal] = useState(0);

  // Reset when video changes
  useEffect(() => {
    setRatingLocal(0);
  }, [videoId]);

  const submitRating = useCallback(
    async (value: number) => {
      const clamped = Math.min(10, Math.max(0, Math.round(value * 10) / 10));
      setRatingLocal(clamped);

      if (videoId && userId) {
        await supabase.from("ratings").upsert({
          video_id: videoId,
          user_id: userId,
          session_id: SESSION_ID,
          rating: clamped,
        });
      }
    },
    [videoId, userId]
  );

  return { rating, submitRating };
}

// Admin: listen to aggregate ratings for current video
export function useAdminRatings(videoId: string) {
  const [aggregate, setAggregate] = useState({
    averageRating: 0,
    totalVotes: 0,
  });

  const fetchRatings = useCallback(async () => {
    if (!videoId) {
      setAggregate({ averageRating: 0, totalVotes: 0 });
      return;
    }

    const { data } = await supabase
      .from("ratings")
      .select("rating")
      .eq("video_id", videoId)
      .eq("session_id", SESSION_ID);

    if (data && data.length > 0) {
      const sum = data.reduce((acc, r) => acc + r.rating, 0);
      setAggregate({
        averageRating: Math.round((sum / data.length) * 10) / 10,
        totalVotes: data.length,
      });
    } else {
      setAggregate({ averageRating: 0, totalVotes: 0 });
    }
  }, [videoId]);

  // Fetch on mount and when video changes
  useEffect(() => {
    fetchRatings();
  }, [fetchRatings]);

  // Listen for real-time rating changes
  useEffect(() => {
    if (!videoId) return;

    const channel = supabase
      .channel(`ratings-${videoId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "ratings",
          filter: `video_id=eq.${videoId}`,
        },
        () => {
          fetchRatings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [videoId, fetchRatings]);

  return aggregate;
}

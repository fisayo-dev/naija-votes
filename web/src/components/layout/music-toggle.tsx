"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MusicNote, VolumeOff } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { MUSIC_PREF_KEY, MUSIC_VOLUME, track } from "@/configs/music";

const FADE_MS = 600;

/**
 * Background music that starts once the visitor starts moving around the page.
 * Browsers only allow audio after a real gesture (tap, click, key), so the first
 * one of those after a scroll starts it. A visitor who turns it off stays off.
 * Floats bottom-left from the root layout, so it keeps playing across navigation.
 */
export function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number>(0);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  const fadeTo = useCallback((target: number, done?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    cancelAnimationFrame(fadeRef.current);
    const from = audio.volume;
    const start = performance.now();
    const step = (now: number) => {
      // rAF's timestamp is the frame start, which can precede `start`: clamp both ends.
      const t = Math.min(1, Math.max(0, (now - start) / FADE_MS));
      audio.volume = Math.min(1, Math.max(0, from + (target - from) * t));
      if (t < 1) fadeRef.current = requestAnimationFrame(step);
      else done?.();
    };
    fadeRef.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      // Still fading out from a pause: turn it back up instead.
      setPlaying(true);
      fadeTo(MUSIC_VOLUME);
      return;
    }
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        setPlaying(true);
        fadeTo(MUSIC_VOLUME);
      })
      .catch(() => {
        // Blocked until a gesture, or the file is missing: wait for the next one.
      });
  }, [fadeTo]);

  const pause = useCallback(() => {
    setPlaying(false);
    fadeTo(0, () => audioRef.current?.pause());
  }, [fadeTo]);

  useEffect(() => {
    const audio = new Audio(track.src);
    audio.preload = "none";
    audio.loop = true;
    audioRef.current = audio;

    // Hide the toggle if the track can't load.
    const onError = () => {
      setAvailable(false);
      setPlaying(false);
    };
    audio.addEventListener("error", onError);

    const optedOut = localStorage.getItem(MUSIC_PREF_KEY) === "off";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let scrolled = false;
    const onScroll = () => {
      scrolled = true;
      play(); // works when the page already has a gesture behind it
    };
    const onGesture = () => {
      if (scrolled) play();
    };
    const cleanupAuto = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      window.removeEventListener("touchend", onGesture);
    };
    if (!optedOut && !reduced) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointerdown", onGesture);
      window.addEventListener("keydown", onGesture);
      window.addEventListener("touchend", onGesture, { passive: true });
    }
    const onPlay = () => cleanupAuto();
    audio.addEventListener("playing", onPlay);

    return () => {
      cleanupAuto();
      cancelAnimationFrame(fadeRef.current);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("playing", onPlay);
      audio.pause();
      audioRef.current = null;
    };
  }, [play]);

  const toggle = (e: React.MouseEvent) => {
    // Keep this click from also counting as the auto-start gesture.
    e.stopPropagation();
    if (playing) {
      localStorage.setItem(MUSIC_PREF_KEY, "off");
      pause();
    } else {
      localStorage.removeItem(MUSIC_PREF_KEY);
      play();
    }
  };

  if (!available) return null;

  return (
    <Button
      variant="outline"
      className="fixed right-4 bottom-4 z-50 max-w-[calc(100vw-2rem)] bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 sm:right-6 sm:bottom-6"
      aria-label={playing ? `Turn music off: ${track.title}` : `Turn music on: ${track.title}`}
      aria-pressed={playing}
      onClick={toggle}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {playing ? <MusicNote className="size-[18px]" /> : <VolumeOff className="size-[18px]" />}
      <span className={playing ? "truncate" : "truncate text-muted-foreground"}>{track.title}</span>
    </Button>
  );
}

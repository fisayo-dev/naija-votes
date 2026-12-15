"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DropdownMenu } from "radix-ui";
import { Check, MusicNote, PlaylistIcon, VolumeOff } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MUSIC_PREF_KEY, MUSIC_VOLUME, playlist } from "@/configs/music";

const FADE_MS = 600;
const floating = "bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70";

/**
 * Background music, on by default. Browsers may hold sound back until a real
 * gesture, so it starts on load where allowed, else on the first tap, click or key.
 * A visitor who turns it off stays off.
 * Floats bottom-right from the root layout, so it keeps playing across navigation.
 * The playlist button next to it lists the songs and plays the one picked.
 */
export function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number>(0);
  const currentRef = useRef(0);
  /** Whether music should be on: lets a skipped or finished track carry on. */
  const wantRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);
  const [index, setIndex] = useState(0);
  const track = playlist[index];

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
    wantRef.current = true;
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
    wantRef.current = false;
    setPlaying(false);
    fadeTo(0, () => audioRef.current?.pause());
  }, [fadeTo]);

  /** Load track `next` (wrapping) and keep playing if music is meant to be on. */
  const loadTrack = useCallback((next: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const i = ((next % playlist.length) + playlist.length) % playlist.length;
    currentRef.current = i;
    setIndex(i);
    cancelAnimationFrame(fadeRef.current);
    audio.src = playlist[i].src;
    if (!wantRef.current) return;
    audio.volume = MUSIC_VOLUME;
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, []);

  useEffect(() => {
    const audio = new Audio(playlist[0].src);
    audio.preload = "auto";
    audio.loop = playlist.length === 1;
    audioRef.current = audio;

    let failures = 0;
    const onEnded = () => loadTrack(currentRef.current + 1);
    // Skip a track that can't load; hide the player once none of them can.
    const onError = () => {
      failures += 1;
      if (failures >= playlist.length) {
        setAvailable(false);
        setPlaying(false);
        return;
      }
      loadTrack(currentRef.current + 1);
    };
    const onLoaded = () => {
      failures = 0;
    };
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    audio.addEventListener("loadeddata", onLoaded);

    const optedOut = localStorage.getItem(MUSIC_PREF_KEY) === "off";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Plays by default. Browsers may block sound until the first gesture, so if the
    // attempt on load fails, the first tap, click, key or scroll tries again.
    const onGesture = () => play();
    const cleanupAuto = () => {
      window.removeEventListener("scroll", onGesture);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      window.removeEventListener("touchend", onGesture);
    };
    if (!optedOut && !reduced) {
      window.addEventListener("scroll", onGesture, { passive: true });
      window.addEventListener("pointerdown", onGesture);
      window.addEventListener("keydown", onGesture);
      window.addEventListener("touchend", onGesture, { passive: true });
      play();
    }
    const onPlay = () => cleanupAuto();
    audio.addEventListener("playing", onPlay);

    return () => {
      cleanupAuto();
      cancelAnimationFrame(fadeRef.current);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("loadeddata", onLoaded);
      audio.removeEventListener("playing", onPlay);
      audio.pause();
      audioRef.current = null;
    };
  }, [play, loadTrack]);

  const toggle = () => {
    if (playing) {
      localStorage.setItem(MUSIC_PREF_KEY, "off");
      pause();
    } else {
      localStorage.removeItem(MUSIC_PREF_KEY);
      play();
    }
  };

  const choose = (value: string) => {
    const i = Number(value);
    localStorage.removeItem(MUSIC_PREF_KEY);
    if (i === currentRef.current) return play();
    wantRef.current = true;
    loadTrack(i);
  };

  if (!available) return null;

  return (
    // Stop pointer/key events here (the menu portal included: React bubbles through
    // portals) so using the player never counts as the auto-start gesture.
    <div
      className="fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-1.5 sm:right-6 sm:bottom-6"
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <Button
        variant="outline"
        className={cn("min-w-0", floating)}
        aria-label={playing ? `Turn music off: ${track.title}` : `Turn music on: ${track.title}`}
        aria-pressed={playing}
        onClick={toggle}
      >
        {playing ? <MusicNote className="size-[18px]" /> : <VolumeOff className="size-[18px]" />}
        <span className={playing ? "truncate" : "truncate text-muted-foreground"}>{track.title}</span>
      </Button>

      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger asChild>
          <Button variant="outline" size="icon" className={floating} aria-label="Choose a song">
            <PlaylistIcon className="size-[18px]" />
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          {/* Panel and rows match SelectContent / SelectItem. */}
          <DropdownMenu.Content
            side="top"
            align="end"
            sideOffset={8}
            className="z-50 min-w-[14rem] overflow-hidden rounded-[2rem] border bg-background p-2 text-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
          >
            <DropdownMenu.RadioGroup value={String(index)} onValueChange={choose}>
              {playlist.map((song, i) => (
                <DropdownMenu.RadioItem
                  key={song.src}
                  value={String(i)}
                  className="relative flex w-full cursor-default items-center rounded-full py-2.5 pr-10 pl-4 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[state=checked]:font-medium"
                >
                  {song.title}
                  <span className="absolute right-4 flex size-4 items-center justify-center">
                    <DropdownMenu.ItemIndicator>
                      <Check className="size-4" />
                    </DropdownMenu.ItemIndicator>
                  </span>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}

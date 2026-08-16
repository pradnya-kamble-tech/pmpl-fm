"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import useSpotifyPlayer from "@/lib/spotify-player";

import {
  getPlaylistForContext,
  type JourneyContext,
} from "@/lib/music-context";

import {
  playPlaylistOnDevice,
} from "@/lib/spotify-api";

export type { JourneyContext };

interface MusicPlayerProps {
  context: JourneyContext;
}

function formatTime(
  milliseconds: number
): string {
  const totalSeconds =
    Math.floor(
      milliseconds / 1000
    );

  const minutes =
    Math.floor(
      totalSeconds / 60
    );

  const seconds =
    totalSeconds % 60;

  return `${minutes}:${String(
    seconds
  ).padStart(2, "0")}`;
}

export default function MusicPlayer({
  context,
}: MusicPlayerProps) {
  const {
    state,
    actions,
  } = useSpotifyPlayer();

  const selectedPlaylist =
    useMemo(
      () =>
        getPlaylistForContext(
          context
        ),
      [context]
    );

  const [
    playbackError,
    setPlaybackError,
  ] = useState<string | null>(
    null
  );

  const [
    starting,
    setStarting,
  ] = useState(false);

  const startJourney =
    async () => {
      if (
        !state.deviceId ||
        !state.isReady
      ) {
        setPlaybackError(
          "Spotify player is still connecting. Please wait a moment."
        );

        return;
      }

      try {
        setStarting(true);

        setPlaybackError(null);

        /*
         * User interaction activates
         * browser audio playback.
         */
        await actions.activateElement();

        await playPlaylistOnDevice(
          state.deviceId,
          selectedPlaylist.uri
        );
      } catch (error) {
        console.error(
          "PMPL FM playback error:",
          error
        );

        setPlaybackError(
          error instanceof Error
            ? error.message
            : "Could not start PMPL FM playback."
        );
      } finally {
        setStarting(false);
      }
    };

  const togglePlay =
    async () => {
      if (
        !state.currentTrack
      ) {
        await startJourney();

        return;
      }

      await actions.togglePlay();
    };

  const displayError =
    playbackError ||
    state.error;

  return (
    <div className="w-full">
      {/* Playlist identity */}

      <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/45">
          PMPL FM CURATED SOURCE
        </p>

        <p className="mt-2 text-lg font-semibold text-white">
          {selectedPlaylist.name}
        </p>

        <p className="mt-1 text-xs text-white/45">
          Pune-first • curated playlist • no random search
        </p>
      </div>

      {/* Album art */}

      <div className="mx-auto mb-6 aspect-square w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl">
        {state.currentTrack?.albumArt ? (
          <img
            src={
              state.currentTrack
                .albumArt
            }
            alt={
              state.currentTrack
                .name
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-black/30">
            <div className="text-center">
              <div className="text-6xl">
                🎧
              </div>

              <p className="mt-4 text-sm text-white/50">
                Your Pune soundtrack
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Track information */}

      <div className="text-center">
        <h2 className="truncate text-2xl font-bold text-white">
          {state.currentTrack?.name ||
            "Ready for your journey"}
        </h2>

        <p className="mt-2 truncate text-sm text-white/55">
          {state.currentTrack?.artist ||
            "Press Start Journey"}
        </p>
      </div>

      {/* Progress */}

      <div className="mt-7">
        <input
          type="range"
          min="0"
          max={
            state.duration ||
            1
          }
          value={Math.min(
            state.position,
            state.duration ||
              1
          )}
          onChange={(event) =>
            actions.seek(
              Number(
                event.target.value
              )
            )
          }
          className="w-full accent-white"
        />

        <div className="mt-1 flex justify-between text-[11px] text-white/40">
          <span>
            {formatTime(
              state.position
            )}
          </span>

          <span>
            {formatTime(
              state.duration
            )}
          </span>
        </div>
      </div>

      {/* Controls */}

      <div className="mt-7 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() =>
            actions.previousTrack()
          }
          disabled={
            !state.isReady
          }
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-xl text-white transition hover:bg-white/20 disabled:opacity-30"
        >
          ⏮
        </button>

        <button
          type="button"
          onClick={
            togglePlay
          }
          disabled={
            starting ||
            !state.isReady
          }
          className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl text-black shadow-xl transition hover:scale-105 disabled:opacity-50"
        >
          {starting
            ? "…"
            : state.isPlaying
            ? "❚❚"
            : "▶"}
        </button>

        <button
          type="button"
          onClick={() =>
            actions.nextTrack()
          }
          disabled={
            !state.isReady
          }
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-xl text-white transition hover:bg-white/20 disabled:opacity-30"
        >
          ⏭
        </button>
      </div>

      {/* Explicit start button */}

      {!state.currentTrack &&
        state.isReady && (
          <button
            type="button"
            onClick={
              startJourney
            }
            disabled={starting}
            className="mt-6 w-full rounded-2xl bg-white px-5 py-4 font-bold text-black transition hover:bg-white/90 disabled:opacity-50"
          >
            {starting
              ? "STARTING YOUR PUNE SOUNDTRACK..."
              : "🎵 START MY PUNE SOUNDTRACK"}
          </button>
        )}

      {/* Connection state */}

      <div className="mt-5 text-center">
        {state.isReady ? (
          <p className="text-xs text-white/40">
            ● Spotify player connected
          </p>
        ) : (
          <p className="text-xs text-white/40">
            Connecting to Spotify player...
          </p>
        )}
      </div>

      {/* Error */}

      {displayError && (
        <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-center">
          <p className="text-sm text-red-200">
            {displayError}
          </p>

          <Link
            href="/"
            className="mt-3 inline-block rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            Return Home
          </Link>
        </div>
      )}

      {/* Spotify attribution */}

      {state.currentTrack && (
        <p className="mt-6 text-center text-[11px] text-white/30">
          Playing from Spotify • PMPL FM
        </p>
      )}
    </div>
  );
}
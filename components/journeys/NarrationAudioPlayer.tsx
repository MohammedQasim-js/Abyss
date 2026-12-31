'use client';

import * as React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  hasLoadedNarration,
  isNarrationBusy,
  useNarrationPlayback,
  type NarrationPlaybackStatus,
} from '@/hooks/useNarrationPlayback';
import type { NarrationSource } from '@/lib/audio/narration-source';
import { cn } from '@/lib/utils';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2] as const;

export function formatPlaybackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

function getStatusLabel(
  status: NarrationPlaybackStatus,
  errorMessage: string | null,
  hasConfiguredSources: boolean
): string {
  switch (status) {
    case 'idle':
      return hasConfiguredSources
        ? 'Narration ready'
        : 'Narration not available for this stage';
    case 'checking':
      return 'Checking audio source…';
    case 'loading-local':
      return 'Loading local audio…';
    case 'generating':
      return 'Generating audio…';
    case 'ready':
      return 'Audio ready — press play';
    case 'playing':
      return 'Playing narration';
    case 'paused':
      return 'Narration paused';
    case 'completed':
      return 'Narration complete';
    case 'error':
      return errorMessage ?? 'Narration unavailable';
  }
}

export interface NarrationAudioPlayerProps {
  journeyId: string;
  stageId: string;
  narrationText: string;
  sources: readonly NarrationSource[];
  /** Host pause (for example Journey Pause). Never auto-resumes playback. */
  paused?: boolean;
}

function NarrationAudioPlayerInstance({
  journeyId,
  stageId,
  narrationText,
  sources,
  paused = false,
}: NarrationAudioPlayerProps) {
  const {
    status,
    currentTime,
    duration,
    volume,
    playbackRate,
    errorMessage,
    togglePlayPause,
    restart,
    seek,
    setVolume,
    setPlaybackRate,
  } = useNarrationPlayback({
    journeyId,
    stageId,
    narrationText,
    sources,
    paused,
  });

  const idPrefix = React.useId();
  const volumeId = `${idPrefix}-volume`;
  const speedId = `${idPrefix}-speed`;

  const busy = isNarrationBusy(status);
  const playing = status === 'playing';
  const loaded = hasLoadedNarration(status);
  const hasConfiguredSources = sources.length > 0;
  const playDisabled = busy || !hasConfiguredSources;
  const restartDisabled = busy || !loaded;
  const progressDisabled = busy || !loaded || duration <= 0;
  const statusLabel = getStatusLabel(status, errorMessage, hasConfiguredSources);

  const playLabel = busy
    ? 'Loading narration'
    : playing
      ? 'Pause narration'
      : status === 'completed'
        ? 'Replay narration'
        : status === 'paused'
          ? 'Resume narration'
          : 'Play narration';

  return (
    <section
      aria-label="Narration audio player"
      aria-busy={busy}
      data-testid="narration-audio-player"
      data-status={status}
      data-stage-id={stageId}
      className="mt-5 rounded-[2px] border border-[#f1e9d8]/12 bg-[#080c10] p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              void togglePlayPause();
            }}
            disabled={playDisabled}
            aria-label={playLabel}
            className={cn(
              'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-200 disabled:pointer-events-none disabled:opacity-45',
              playing
                ? 'border-[#62c7d6]/55 bg-[#62c7d6]/10 text-[#8ad6e2]'
                : 'border-[#e3a64b] bg-[#e3a64b] text-[#0b0f13] hover:bg-[#f0b964]'
            )}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : playing ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              void restart();
            }}
            disabled={restartDisabled}
            aria-label="Restart narration from beginning"
            title="Restart from beginning"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[#f1e9d8]/14 text-[#96a1aa] transition-colors hover:border-[#f1e9d8]/30 hover:text-[#f1e9d8] disabled:pointer-events-none disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-w-[200px] flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
            <div
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={cn(
                'flex min-w-0 items-center gap-1.5 text-[11px] leading-snug',
                status === 'error'
                  ? 'text-rose-200'
                  : playing
                    ? 'text-[#8ad6e2]'
                    : 'text-[#c9c6b8]'
              )}
            >
              {status === 'error' ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : status === 'completed' ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#8ad6e2]" aria-hidden="true" />
              ) : playing ? (
                <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{statusLabel}</span>
            </div>

            <span
              className="shrink-0 font-mono text-[11px] text-[#96a1aa] tabular-nums"
              aria-hidden="true"
            >
              {formatPlaybackTime(currentTime)} / {formatPlaybackTime(duration)}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={duration > 0 ? duration : 1}
            step={0.1}
            value={duration > 0 ? Math.min(currentTime, duration) : 0}
            disabled={progressDisabled}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Narration playback position"
            aria-valuetext={`${formatPlaybackTime(currentTime)} of ${formatPlaybackTime(duration)}`}
            className="mt-0.5"
          />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#f1e9d8]/10 pt-2">
        <div className="flex min-w-0 items-center gap-2">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#96a1aa]" aria-hidden="true" />
          <label htmlFor={volumeId} className="sr-only">
            Narration volume
          </label>
          <input
            id={volumeId}
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-valuetext={`${Math.round(volume * 100)}%`}
            className="w-20 sm:w-24"
          />
          <span
            className="w-8 font-mono text-[11px] text-[#96a1aa] tabular-nums"
            aria-hidden="true"
          >
            {Math.round(volume * 100)}%
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <label
            htmlFor={speedId}
            className="font-mono text-[11px] tracking-[0.08em] text-[#96a1aa] uppercase"
          >
            Speed
          </label>
          <select
            id={speedId}
            value={playbackRate}
            onChange={(event) => setPlaybackRate(Number(event.target.value))}
            className="h-8 cursor-pointer rounded-[2px] border border-[#f1e9d8]/14 bg-[#0d1319] px-2 text-[11px] text-[#f1e9d8] focus-visible:border-[#62c7d6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#62c7d6]"
          >
            {SPEED_OPTIONS.map((rate) => (
              <option key={rate} value={rate} className="bg-[#11171e] text-[#f1e9d8]">
                {rate}×
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}

export default function NarrationAudioPlayer(props: NarrationAudioPlayerProps) {
  return (
    <NarrationAudioPlayerInstance
      key={JSON.stringify([
        props.journeyId,
        props.stageId,
        props.narrationText,
      ])}
      {...props}
    />
  );
}

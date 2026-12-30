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
      className="abyss-neumo-inset mt-4 rounded-2xl p-3 sm:p-4"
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
              'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#F5F4FF] transition-all duration-200 disabled:pointer-events-none disabled:opacity-45',
              playing
                ? 'border border-[#50C6E8]/50 bg-[#50C6E8]/15 text-[#50C6E8] shadow-[inset_0_2px_6px_rgba(3,5,14,0.45)]'
                : 'abyss-liquid hover:-translate-y-0.5'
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
            className="abyss-neumo abyss-neumo-hover inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#A5A7C4] hover:text-[#F5F4FF]"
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
                    ? 'text-[#7FD8F0]'
                    : 'text-[#C9CBE0]'
              )}
            >
              {status === 'error' ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : status === 'completed' ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#50C6E8]" aria-hidden="true" />
              ) : playing ? (
                <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{statusLabel}</span>
            </div>

            <span
              className="shrink-0 font-mono text-[10.5px] text-[#A5A7C4] tabular-nums"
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

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#A5A7C4]/10 pt-2">
        <div className="flex min-w-0 items-center gap-2">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#A5A7C4]" aria-hidden="true" />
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
            className="w-8 font-mono text-[10px] text-[#A5A7C4] tabular-nums"
            aria-hidden="true"
          >
            {Math.round(volume * 100)}%
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <label
            htmlFor={speedId}
            className="font-mono text-[10px] tracking-[0.08em] text-[#A5A7C4] uppercase"
          >
            Speed
          </label>
          <select
            id={speedId}
            value={playbackRate}
            onChange={(event) => setPlaybackRate(Number(event.target.value))}
            className="abyss-field h-7 cursor-pointer rounded-lg px-2 text-[11px] text-[#F5F4FF]"
          >
            {SPEED_OPTIONS.map((rate) => (
              <option key={rate} value={rate} className="bg-[#101329] text-[#F5F4FF]">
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

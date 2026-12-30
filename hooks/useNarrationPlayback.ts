'use client';

import * as React from 'react';
import { hashNarrationText } from '@/lib/audio/narration-hash';
import {
  findNextUsableNarrationSource,
  type NarrationSource,
} from '@/lib/audio/narration-source';

export type NarrationPlaybackStatus =
  | 'idle'
  | 'checking'
  | 'loading-local'
  | 'generating'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'completed'
  | 'error';

export interface UseNarrationPlaybackOptions {
  journeyId: string;
  stageId: string;
  narrationText: string;
  sources: readonly NarrationSource[];
  /** When true, active playback pauses and pending loads wait at ready without auto-starting. */
  paused?: boolean;
}

export interface NarrationPlaybackController {
  status: NarrationPlaybackStatus;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  errorMessage: string | null;
  play: () => Promise<void>;
  pause: () => void;
  togglePlayPause: () => Promise<void>;
  restart: () => Promise<void>;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  setPlaybackRate: (rate: number) => void;
}

const BUSY_STATUSES: ReadonlySet<NarrationPlaybackStatus> = new Set([
  'checking',
  'loading-local',
  'generating',
]);

const LOADED_STATUSES: ReadonlySet<NarrationPlaybackStatus> = new Set([
  'ready',
  'playing',
  'paused',
  'completed',
]);

export function isNarrationBusy(status: NarrationPlaybackStatus): boolean {
  return BUSY_STATUSES.has(status);
}

export function hasLoadedNarration(status: NarrationPlaybackStatus): boolean {
  return LOADED_STATUSES.has(status);
}

function isPlaybackBlockedError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: unknown }).name === 'NotAllowedError'
  );
}

export function useNarrationPlayback({
  journeyId,
  stageId,
  narrationText,
  sources,
  paused = false,
}: UseNarrationPlaybackOptions): NarrationPlaybackController {
  const [status, setStatus] = React.useState<NarrationPlaybackStatus>('idle');
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [volume, setVolumeState] = React.useState(1);
  const [playbackRate, setPlaybackRateState] = React.useState(1);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const statusRef = React.useRef<NarrationPlaybackStatus>('idle');
  const pausedRef = React.useRef(paused);
  const runIdRef = React.useRef(0);
  const abortRef = React.useRef<AbortController | null>(null);
  const activeSourceRef = React.useRef<{
    index: number;
    objectUrl: string | null;
  } | null>(null);

  const updateStatus = React.useCallback((next: NarrationPlaybackStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const releaseActiveSource = React.useCallback(() => {
    if (activeSourceRef.current?.objectUrl) {
      URL.revokeObjectURL(activeSourceRef.current.objectUrl);
    }
    activeSourceRef.current = null;
  }, []);

  React.useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const handleDurationChange = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const handlePlaying = () => updateStatus('playing');
    const handlePause = () => {
      if (statusRef.current === 'playing' && !audio.ended) {
        updateStatus('paused');
      }
    };
    const handleEnded = () => {
      setCurrentTime(
        Number.isFinite(audio.duration) ? audio.duration : audio.currentTime || 0
      );
      updateStatus('completed');
    };
    const handleError = () => {
      const current = statusRef.current;
      if (current === 'playing' || current === 'paused' || current === 'ready') {
        setErrorMessage('Narration audio could not be played.');
        updateStatus('error');
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audioRef.current = audio;

    return () => {
      runIdRef.current += 1;
      abortRef.current?.abort();
      abortRef.current = null;
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      releaseActiveSource();
      if (audioRef.current === audio) audioRef.current = null;
    };
  }, [releaseActiveSource, updateStatus]);

  React.useEffect(() => {
    pausedRef.current = paused;
    if (paused) audioRef.current?.pause();
  }, [paused]);

  React.useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  React.useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  const playLoadedAudio = React.useCallback(
    async (fromBeginning: boolean) => {
      const audio = audioRef.current;
      if (!audio || !activeSourceRef.current) return;
      const runId = runIdRef.current;
      const previousStatus = statusRef.current;
      setErrorMessage(null);
      if (fromBeginning) {
        audio.currentTime = 0;
        setCurrentTime(0);
      }
      updateStatus('playing');
      try {
        await audio.play();
        if (runId !== runIdRef.current) {
          audio.pause();
          return;
        }
        updateStatus('playing');
      } catch (error) {
        if (runId !== runIdRef.current) return;
        if (statusRef.current !== 'playing') return;
        if (pausedRef.current) {
          updateStatus(
            fromBeginning || previousStatus === 'ready' ? 'ready' : 'paused'
          );
          return;
        }
        if (isPlaybackBlockedError(error)) {
          updateStatus(
            fromBeginning || previousStatus === 'ready' ? 'ready' : 'paused'
          );
          setErrorMessage(
            'Playback was blocked by your browser. Press play to try again.'
          );
          return;
        }
        setErrorMessage('Narration audio could not be played.');
        updateStatus('error');
      }
    },
    [updateStatus]
  );

  const startPlayback = React.useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    const runId = ++runIdRef.current;
    abortRef.current?.abort();
    abortRef.current = null;
    setErrorMessage(null);
    updateStatus('checking');

    let textHash: string;
    try {
      textHash = await hashNarrationText(narrationText);
    } catch {
      if (runId !== runIdRef.current) return;
      setErrorMessage('Narration audio could not be verified for this scene.');
      updateStatus('error');
      return;
    }
    if (runId !== runIdRef.current) return;

    let lastGeneratedErrorMessage: string | null = null;
    const attemptSource = async (startIndex: number): Promise<void> => {
      if (runId !== runIdRef.current) return;
      const match = findNextUsableNarrationSource(sources, startIndex, textHash);
      if (!match) {
        const hadMatchingSource =
          findNextUsableNarrationSource(sources, 0, textHash) !== null;
        setErrorMessage(
          lastGeneratedErrorMessage ??
            (startIndex > 0 && hadMatchingSource
              ? 'Narration audio could not be loaded for this scene.'
              : 'Narration audio is not available for the current scene text yet.')
        );
        updateStatus('error');
        return;
      }

      const { index, source } = match;
      audio.pause();
      audio.removeAttribute('src');
      releaseActiveSource();

      let objectUrl: string | null = null;
      let src: string;

      if (source.type === 'generated') {
        updateStatus('generating');
        const controller = new AbortController();
        abortRef.current = controller;
        try {
          const blob = await source.generate({
            journeyId,
            stageId,
            narration: narrationText,
            narrationHash: textHash,
            signal: controller.signal,
          });
          if (runId !== runIdRef.current) return;
          if (!blob || blob.size === 0) {
            throw new Error('Narration audio generation returned no data.');
          }
          objectUrl = URL.createObjectURL(blob);
          src = objectUrl;
        } catch (error) {
          if (runId !== runIdRef.current) return;
          abortRef.current = null;
          if (error instanceof Error && error.message.trim()) {
            lastGeneratedErrorMessage = error.message;
          }
          await attemptSource(index + 1);
          return;
        }
        abortRef.current = null;
      } else {
        updateStatus('loading-local');
        src = source.src;
      }

      activeSourceRef.current = { index, objectUrl };
      audio.src = src;
      setCurrentTime(0);
      setDuration(0);

      if (pausedRef.current) {
        updateStatus('ready');
        return;
      }

      try {
        await audio.play();
        if (runId !== runIdRef.current) {
          audio.pause();
          return;
        }
        updateStatus('playing');
      } catch (error) {
        if (runId !== runIdRef.current) return;
        if (pausedRef.current) {
          updateStatus(audio.currentTime > 0 ? 'paused' : 'ready');
          return;
        }
        if (isPlaybackBlockedError(error)) {
          updateStatus('ready');
          return;
        }
        audio.pause();
        audio.removeAttribute('src');
        activeSourceRef.current = null;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        await attemptSource(index + 1);
      }
    };

    await attemptSource(0);
  }, [
    journeyId,
    releaseActiveSource,
    narrationText,
    sources,
    stageId,
    updateStatus,
  ]);

  const play = React.useCallback(async () => {
    const current = statusRef.current;
    if (current === 'playing' || isNarrationBusy(current)) return;
    if (current === 'error') {
      await startPlayback();
      return;
    }
    if (activeSourceRef.current) {
      await playLoadedAudio(current === 'completed');
      return;
    }
    await startPlayback();
  }, [playLoadedAudio, startPlayback]);

  const pause = React.useCallback(() => {
    if (statusRef.current !== 'playing') return;
    audioRef.current?.pause();
    updateStatus('paused');
  }, [updateStatus]);

  const togglePlayPause = React.useCallback(async () => {
    if (statusRef.current === 'playing') {
      pause();
    } else {
      await play();
    }
  }, [pause, play]);

  const restart = React.useCallback(async () => {
    const current = statusRef.current;
    if (isNarrationBusy(current)) return;
    if (current === 'error') {
      await startPlayback();
      return;
    }
    if (activeSourceRef.current) {
      await playLoadedAudio(true);
      return;
    }
    await startPlayback();
  }, [playLoadedAudio, startPlayback]);

  const seek = React.useCallback(
    (time: number) => {
      const audio = audioRef.current;
      if (!audio || !activeSourceRef.current) return;
      const maxDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (maxDuration <= 0) return;
      const clamped = Math.min(maxDuration, Math.max(0, time));
      audio.currentTime = clamped;
      setCurrentTime(clamped);
      if (statusRef.current === 'completed' && clamped < maxDuration) {
        updateStatus('paused');
      }
    },
    [updateStatus]
  );

  const setVolume = React.useCallback((nextVolume: number) => {
    if (!Number.isFinite(nextVolume)) return;
    setVolumeState(Math.min(1, Math.max(0, nextVolume)));
  }, []);

  const setPlaybackRate = React.useCallback((nextRate: number) => {
    if (!Number.isFinite(nextRate)) return;
    setPlaybackRateState(Math.min(2, Math.max(0.5, nextRate)));
  }, []);

  return {
    status,
    currentTime,
    duration,
    volume,
    playbackRate,
    errorMessage,
    play,
    pause,
    togglePlayPause,
    restart,
    seek,
    setVolume,
    setPlaybackRate,
  };
}

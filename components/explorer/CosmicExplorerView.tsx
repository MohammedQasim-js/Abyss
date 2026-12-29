'use client';

import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Database,
  Eye,
  EyeOff,
  FlaskConical,
  Info,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import CosmicCanvas from './CosmicCanvas';
import { useAbyssMotionPreference } from '@/components/motion/Reveal';
import { fetchNasaJson } from '@/lib/nasa/client-cache';
import {
  getObjectById,
  getObjectsForScene,
  getSceneById,
  SCENE_ENVIRONMENTS,
} from '@/lib/data/celestial-catalog';
import type {
  CelestialObject,
  CompanionContextPayload,
  ExoplanetRecord,
  PhysicsLabId,
  SceneId,
} from '@/lib/types';

interface CosmicExplorerViewProps {
  activeSceneId: SceneId;
  selectedObjectId: string;
  bookmarkedIds: string[];
  onChangeScene: (sceneId: SceneId, focusObjectId?: string) => void;
  onSelectObject: (objectId: string) => void;
  onToggleBookmark: (objectId: string) => void;
  onOpenLab: (labId: PhysicsLabId, presetId?: string) => void;
  onAskCompanion: (ctx: CompanionContextPayload) => void;
}

export default function CosmicExplorerView({
  activeSceneId,
  selectedObjectId,
  bookmarkedIds,
  onChangeScene,
  onSelectObject,
  onToggleBookmark,
  onOpenLab,
  onAskCompanion,
}: CosmicExplorerViewProps) {
  const reducedMotion = useAbyssMotionPreference();
  const [isPlaying, setIsPlaying] = useState(true);
  const [timeScale, setTimeScale] = useState<number>(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [resetCameraTrigger, setResetCameraTrigger] = useState(0);

  // NASA Exoplanet Archive state
  const [exoplanets, setExoplanets] = useState<ExoplanetRecord[]>([]);
  const [exoSourceLabel, setExoSourceLabel] = useState<string>('');
  const [exoLoading, setExoLoading] = useState(false);
  const [exoError, setExoError] = useState<string | null>(null);

  const activeScene = getSceneById(activeSceneId);
  const sceneObjects = getObjectsForScene(activeSceneId);
  const selectedObject: CelestialObject =
    getObjectById(selectedObjectId) ?? sceneObjects[0];

  const isBookmarked = selectedObject
    ? bookmarkedIds.includes(selectedObject.id)
    : false;

  // Keyboard shortcut H to toggle Cinema / Zen mode HUD dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadExoplanetArchive = async () => {
    setArchiveOpen(true);
    if (exoplanets.length > 0) return;
    setExoLoading(true);
    setExoError(null);
    try {
      const data = await fetchNasaJson<{
        sourceLabel: string;
        records: ExoplanetRecord[];
      }>('/api/nasa/exoplanets');
      setExoplanets(data.records);
      setExoSourceLabel(data.sourceLabel);
    } catch {
      setExoError('Could not retrieve exoplanet records right now.');
    } finally {
      setExoLoading(false);
    }
  };

  const handleSelectAndFocus = (objectId: string, openPanel = true) => {
    onSelectObject(objectId);
    setFocusTrigger((n) => n + 1);
    if (openPanel) setDossierOpen(true);
  };

  const handleAskAboutObject = () => {
    if (!selectedObject) return;
    onAskCompanion({
      sourceModule: 'explorer',
      title: selectedObject.name,
      summary: selectedObject.summary,
      scientificFacts: [
        ...selectedObject.metrics.map(
          (m) => `${m.label}: ${m.value} ${m.unit ?? ''} (${m.basis})`
        ),
        selectedObject.scientificNote,
      ],
      suggestedPrompts: selectedObject.suggestedQuestions,
    });
  };

  return (
    <section
      aria-label="Cosmic Explorer 3D Observatory"
      className="relative h-[calc(100vh-7rem)] min-h-[540px] w-full overflow-hidden bg-[#090B1B] lg:h-[calc(100vh-4rem)] lg:min-h-[600px]"
    >
      {/* Full-bleed WebGL 3D Viewport */}
      <CosmicCanvas
        sceneId={activeSceneId}
        selectedObjectId={selectedObject?.id ?? null}
        focusTrigger={focusTrigger}
        resetCameraTrigger={resetCameraTrigger}
        isPlaying={isPlaying}
        timeScale={timeScale}
        showOrbits={showOrbits}
        onSelectObject={(id) => {
          onSelectObject(id);
          setDossierOpen(true);
        }}
      />

      {/* Top-Left Minimal Observatory Title & Active Scene Header (no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-5 left-5 z-10 max-w-md sm:left-7">
        <p className="abyss-eyebrow drop-shadow-[0_1px_8px_rgba(1,3,10,0.95)]">
          {activeScene.region}
        </p>
        <h1
          data-testid="explorer-scene-title"
          className="abyss-hero-title mt-2 text-[clamp(1.9rem,3.4vw,2.75rem)] text-[#F5F4FF] drop-shadow-[0_2px_16px_rgba(1,3,10,0.95)]"
        >
          {activeScene.name}
        </h1>
        <p className="mt-2 hidden text-sm leading-relaxed text-[#C9CBE0] drop-shadow-[0_1px_10px_rgba(1,3,10,0.95)] sm:block">
          {activeScene.tagline}
        </p>
        <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDossierOpen((v) => !v)}
            className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#F5F4FF] whitespace-nowrap shrink-0"
          >
            <Info className="h-3.5 w-3.5 text-[#50C6E8]" />
            {dossierOpen ? 'Hide Object Dossier' : `Inspect ${selectedObject?.name}`}
          </button>
          <button
            type="button"
            onClick={loadExoplanetArchive}
            className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#C9CBE0] hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
          >
            <Database className="h-3.5 w-3.5 text-[#A78BFA]" />
            NASA Exoplanet Data
          </button>
        </div>
      </div>

      {/* On-Demand Right-Side Object Dossier Drawer (solid rgba surface, no backdrop-filter) */}
      {dossierOpen && selectedObject && (
        <aside
          aria-label="Celestial Object Scientific Dossier"
          className="absolute top-4 right-4 bottom-40 z-30 flex w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-[24px] border border-white/12 bg-[#0E1126]/97 shadow-[0_40px_90px_-30px_rgba(1,3,10,0.98),0_0_60px_-34px_rgba(109,74,255,0.55)] sm:top-5 sm:right-6"
        >
          <div className="flex items-start justify-between gap-3 border-b border-white/10 bg-gradient-to-b from-[#1D2038]/70 to-transparent px-5 py-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#A5A7C4]">
                <span>{selectedObject.classification}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate font-mono text-[11px] tracking-[0.06em] text-[#7FD8F0]">
                  {selectedObject.constellationOrRegion}
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                {selectedObject.name}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label={
                  isBookmarked
                    ? `Remove ${selectedObject.name} from bookmarks`
                    : `Bookmark ${selectedObject.name}`
                }
                onClick={() => onToggleBookmark(selectedObject.id)}
                className={`abyss-neumo abyss-neumo-hover rounded-xl p-2 ${
                  isBookmarked ? 'text-[#F0C377]' : 'text-[#A5A7C4] hover:text-[#F5F4FF]'
                }`}
              >
                <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                aria-label="Close Object Dossier"
                onClick={() => setDossierOpen(false)}
                className="abyss-neumo abyss-neumo-hover rounded-xl p-2 text-[#A5A7C4] hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            <p className="text-sm leading-relaxed text-[#F5F4FF]/90">
              {selectedObject.summary}
            </p>

            {/* Tabular Scientific Metrics Grid */}
            <div>
              <div className="mb-2.5 flex items-center justify-between text-xs text-[#A5A7C4]">
                <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-[#F5F4FF] uppercase">
                  Measured Parameters
                </span>
                <span className="font-mono text-[11px]">{selectedObject.distanceLabel}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {selectedObject.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="abyss-neumo-inset rounded-xl px-3 py-2.5"
                  >
                    <p className="text-[11px] text-[#A5A7C4]">{metric.label}</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                      {metric.value}
                      {metric.unit ? (
                        <span className="ml-1 text-[11px] font-normal text-[#A5A7C4]">
                          {metric.unit}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#7FD8F0]">
                      {metric.basis === 'observed' ? 'Observed data' : 'Model-derived'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4">
              <h3 className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[#F5F4FF] uppercase">
                Astrophysical Context
              </h3>
              <p className="text-xs leading-relaxed text-[#A5A7C4]">
                {selectedObject.scientificNote}
              </p>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-[#E5A952]/20 bg-[#E5A952]/[0.06] p-3.5">
              <p className="text-[11px] font-medium text-[#F0C377]">
                Visualization vs. Observation Note
              </p>
              <p className="text-[11px] leading-relaxed text-[#A5A7C4]">
                {selectedObject.visualizationNote}
              </p>
              <p className="pt-1 text-[11px] text-[#A5A7C4]/80">
                Source: {selectedObject.sourceCitation}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-white/10 bg-[#090B1B]/80 px-5 py-4">
            {selectedObject.relatedLab && (
              <button
                type="button"
                onClick={() =>
                  onOpenLab(
                    selectedObject.relatedLab!.labId,
                    selectedObject.relatedLab!.presetId
                  )
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#50C6E8]/35 bg-[#50C6E8]/12 px-4 py-2.5 text-xs font-medium text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/60 hover:bg-[#50C6E8]/20"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                {selectedObject.relatedLab.label}
              </button>
            )}
            <button
              type="button"
              onClick={handleAskAboutObject}
              className="abyss-liquid inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Ask Companion about {selectedObject.name}
            </button>
          </div>
        </aside>
      )}

      {/* On-Demand NASA Exoplanet Archive Modal */}
      {archiveOpen && (
        <div
          role="dialog"
          aria-label="NASA Exoplanet Archive Telemetry"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#090B1B]/85 p-4"
        >
          <div className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border border-white/12 bg-[#101329] shadow-[0_50px_120px_-36px_rgba(1,3,10,0.98),0_0_80px_-40px_rgba(109,74,255,0.5)]">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-gradient-to-b from-[#1D2038]/70 to-transparent px-6 py-4">
              <div>
                <p className="abyss-eyebrow">NASA Archive Telemetry</p>
                <h2 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#F5F4FF]">
                  Confirmed Exoplanet Archive
                </h2>
                <p className="mt-1 text-xs text-[#A5A7C4]">
                  {exoSourceLabel || 'Querying NASA Exoplanet Archive (Caltech/IPAC)...'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close Exoplanet Archive"
                onClick={() => setArchiveOpen(false)}
                className="abyss-neumo abyss-neumo-hover shrink-0 rounded-xl p-2 text-[#A5A7C4] hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              {exoLoading && (
                <p className="py-10 text-center text-sm text-[#A5A7C4]">
                  Retrieving confirmed planetary system parameters...
                </p>
              )}
              {exoError && (
                <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                  {exoError}
                </p>
              )}
              {!exoLoading && !exoError && exoplanets.length > 0 && (
                <div className="abyss-neumo-inset overflow-x-auto rounded-[18px]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-[#0D1024]/80 font-mono text-[11px] text-[#A5A7C4]">
                        <th className="py-3 pr-4 pl-4 font-medium">Planet</th>
                        <th className="py-3 pr-4 font-medium">Period (d)</th>
                        <th className="py-3 pr-4 font-medium">Orbit (AU)</th>
                        <th className="py-3 pr-4 font-medium">Radius (R⊕)</th>
                        <th className="py-3 pr-4 font-medium">Eq. Temp (K)</th>
                        <th className="py-3 pr-4 font-medium">Method</th>
                        <th className="py-3 pr-4 font-medium">Year</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8 font-mono tabular-nums text-[#F5F4FF]">
                      {exoplanets.map((p) => (
                        <tr key={p.name} className="transition-colors hover:bg-[#17182B]/70">
                          <td className="py-3 pr-4 pl-4 font-sans font-medium text-[#F5F4FF]">
                            {p.name}
                          </td>
                          <td className="py-3 pr-4 text-[#7FD8F0]">
                            {p.orbitalPeriodDays.toFixed(2)}
                          </td>
                          <td className="py-3 pr-4">
                            {p.semiMajorAxisAu !== null ? p.semiMajorAxisAu.toFixed(4) : '—'}
                          </td>
                          <td className="py-3 pr-4">
                            {p.radiusEarth !== null ? p.radiusEarth.toFixed(2) : '—'}
                          </td>
                          <td className="py-3 pr-4">
                            {p.equilibriumTempK !== null ? `${p.equilibriumTempK}` : '—'}
                          </td>
                          <td className="py-3 pr-4 font-sans text-[#A5A7C4]">
                            {p.discoveryMethod}
                          </td>
                          <td className="py-3 pr-4 text-[#A5A7C4]">{p.discoveryYear}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Center Viewport Occlusion) */}
      <div className="pointer-events-none absolute right-0 bottom-4 left-0 z-20 flex flex-col items-center px-3 sm:bottom-5">
        <button
          type="button"
          onClick={() => setDockExpanded((prev) => !prev)}
          aria-expanded={dockExpanded}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-xl border border-b-0 border-white/12 bg-[#101329]/96 px-4 py-1.5 text-[11px] font-medium text-[#C9CBE0] shadow-[0_-10px_30px_-18px_rgba(1,3,10,0.9)] transition-colors hover:text-white"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-[#50C6E8]" />
              Hide Controls
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-[#50C6E8]" />
              Show Controls
            </>
          )}
        </button>

        {dockExpanded && (
          <div className="pointer-events-auto w-full max-w-[820px] rounded-[22px] border border-white/12 bg-[#101329]/96 px-4 py-3.5 shadow-[0_30px_70px_-24px_rgba(1,3,10,0.98),0_0_50px_-30px_rgba(109,74,255,0.5)]">
            {/* Row 1: Scene Environment Selector + Playback/Camera Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="3D Celestial Environments"
                className="abyss-neumo-inset flex flex-wrap items-center gap-1 rounded-[14px] p-1"
              >
                {SCENE_ENVIRONMENTS.map((env) => {
                  const active = env.id === activeSceneId;
                  return (
                    <button
                      key={env.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeScene(env.id, env.defaultFocusId)}
                      className={`rounded-[10px] px-3 py-1.5 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
                        active
                          ? 'abyss-liquid text-[#F5F4FF]'
                          : 'text-[#A5A7C4] hover:bg-[#17182B] hover:text-[#F5F4FF]'
                      }`}
                    >
                      {env.shortName}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  disabled={reducedMotion}
                  aria-label={
                    reducedMotion
                      ? 'Orbital auto-motion reduced by motion preference'
                      : isPlaying
                        ? 'Pause orbital motion'
                        : 'Resume orbital motion'
                  }
                  title={reducedMotion ? 'Auto-motion reduced. Drag to orbit manually.' : undefined}
                  className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#F5F4FF] whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPlaying && !reducedMotion ? (
                    <Pause className="h-3.5 w-3.5 text-[#50C6E8]" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-[#50C6E8]" />
                  )}
                  {reducedMotion ? 'Reduced' : isPlaying ? 'Pause' : 'Play'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTimeScale((prev) => (prev === 0.5 ? 1 : prev === 1 ? 2.5 : 0.5))
                  }
                  aria-label="Cycle orbital speed"
                  className="abyss-neumo abyss-neumo-hover rounded-xl px-2.5 py-1.5 font-mono text-xs text-[#7FD8F0] tabular-nums whitespace-nowrap shrink-0"
                >
                  {timeScale}×
                </button>

                <button
                  type="button"
                  onClick={() => setShowOrbits((v) => !v)}
                  aria-label={showOrbits ? 'Hide orbital paths' : 'Show orbital paths'}
                  className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs text-[#C9CBE0] hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
                >
                  {showOrbits ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  Orbits
                </button>

                <button
                  type="button"
                  onClick={() => setResetCameraTrigger((n) => n + 1)}
                  aria-label="Reset 3D camera"
                  className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs text-[#C9CBE0] hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Row 2: Focusable Objects in Current Scene + Scientific Scale Note */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-mono text-[10px] tracking-[0.08em] text-[#A5A7C4] uppercase">Focus body:</span>
                {sceneObjects.map((obj) => {
                  const isSelected = obj.id === selectedObject?.id;
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => handleSelectAndFocus(obj.id, true)}
                      className={`rounded-lg border px-2.5 py-1 text-xs transition-all duration-200 whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'border-[#50C6E8]/60 bg-[#50C6E8]/15 font-medium text-[#F5F4FF] shadow-[0_0_18px_-8px_rgba(80,198,232,0.7)]'
                          : 'border-[#A5A7C4]/15 bg-[#090B1B]/70 text-[#A5A7C4] hover:border-[#A78BFA]/40 hover:text-[#F5F4FF]'
                      }`}
                    >
                      {obj.name}
                    </button>
                  );
                })}
              </div>

              <p className="hidden max-w-md truncate text-[11px] text-[#A5A7C4]/80 lg:block">
                {activeScene.scaleDisclaimer}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

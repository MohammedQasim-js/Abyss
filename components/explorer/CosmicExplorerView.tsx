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
      const res = await fetch('/api/nasa/exoplanets');
      if (!res.ok) throw new Error('Unable to load NASA Exoplanet Archive');
      const data = (await res.json()) as {
        sourceLabel: string;
        records: ExoplanetRecord[];
      };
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
        <p className="font-mono text-xs tracking-wide text-[#50C6E8]">
          {activeScene.region}
        </p>
        <h1
          data-testid="explorer-scene-title"
          className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF] sm:text-3xl"
        >
          {activeScene.name}
        </h1>
        <p className="mt-1.5 hidden text-sm leading-relaxed text-[#A5A7C4] sm:block">
          {activeScene.tagline}
        </p>
        <div className="pointer-events-auto mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDossierOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#A5A7C4]/25 bg-[#101329]/95 px-3.5 py-2 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] hover:bg-[#17182B] whitespace-nowrap shrink-0"
          >
            <Info className="h-3.5 w-3.5 text-[#50C6E8]" />
            {dossierOpen ? 'Hide Object Dossier' : `Inspect ${selectedObject?.name}`}
          </button>
          <button
            type="button"
            onClick={loadExoplanetArchive}
            className="inline-flex items-center gap-2 rounded-lg border border-[#A5A7C4]/20 bg-[#101329]/95 px-3.5 py-2 text-xs font-medium text-[#A5A7C4] transition-colors hover:border-[#50C6E8]/50 hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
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
          className="absolute top-4 right-4 bottom-40 z-30 flex w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/20 bg-[#101329]/96 shadow-2xl sm:top-5 sm:right-6"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#A5A7C4]/15 px-5 py-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#A5A7C4]">
                <span>{selectedObject.classification}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate font-mono text-[#50C6E8]">
                  {selectedObject.constellationOrRegion}
                </span>
              </div>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#F5F4FF]">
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
                className={`rounded-lg border p-2 transition-colors ${
                  isBookmarked
                    ? 'border-[#E5A952]/60 bg-[#E5A952]/15 text-[#E5A952]'
                    : 'border-[#A5A7C4]/20 bg-[#17182B] text-[#A5A7C4] hover:text-[#F5F4FF]'
                }`}
              >
                <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                aria-label="Close Object Dossier"
                onClick={() => setDossierOpen(false)}
                className="rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] p-2 text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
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
                <span className="font-medium text-[#F5F4FF]">Measured Parameters</span>
                <span className="font-mono text-[11px]">{selectedObject.distanceLabel}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {selectedObject.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-[#A5A7C4]/12 bg-[#17182B] px-3 py-2.5"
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
                    <p className="mt-0.5 text-[10px] text-[#50C6E8]">
                      {metric.basis === 'observed' ? 'Observed data' : 'Model-derived'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-[#A5A7C4]/12 pt-4">
              <h3 className="text-xs font-semibold text-[#F5F4FF]">Astrophysical Context</h3>
              <p className="text-xs leading-relaxed text-[#A5A7C4]">
                {selectedObject.scientificNote}
              </p>
            </div>

            <div className="space-y-1.5 rounded-lg border border-[#A5A7C4]/12 bg-[#090B1B]/70 p-3">
              <p className="text-[11px] font-medium text-[#E5A952]">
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

          <div className="flex flex-col gap-2 border-t border-[#A5A7C4]/15 bg-[#090B1B]/80 px-5 py-3.5">
            {selectedObject.relatedLab && (
              <button
                type="button"
                onClick={() =>
                  onOpenLab(
                    selectedObject.relatedLab!.labId,
                    selectedObject.relatedLab!.presetId
                  )
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/12 px-4 py-2 text-xs font-medium text-[#50C6E8] transition-colors hover:bg-[#50C6E8]/20"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                {selectedObject.relatedLab.label}
              </button>
            )}
            <button
              type="button"
              onClick={handleAskAboutObject}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#6D4AFF] px-4 py-2 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5B38EE]"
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
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#090B1B]/80 p-4"
        >
          <div className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#A5A7C4]/20 bg-[#101329] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#A5A7C4]/15 px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F5F4FF]">
                  Confirmed Exoplanet Archive
                </h2>
                <p className="mt-0.5 text-xs text-[#A5A7C4]">
                  {exoSourceLabel || 'Querying NASA Exoplanet Archive (Caltech/IPAC)...'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close Exoplanet Archive"
                onClick={() => setArchiveOpen(false)}
                className="rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] p-2 text-[#A5A7C4] hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              {exoLoading && (
                <p className="py-8 text-center text-sm text-[#A5A7C4]">
                  Retrieving confirmed planetary system parameters...
                </p>
              )}
              {exoError && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                  {exoError}
                </p>
              )}
              {!exoLoading && !exoError && exoplanets.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#A5A7C4]/20 text-[#A5A7C4]">
                        <th className="py-2.5 pr-4 font-medium">Planet</th>
                        <th className="py-2.5 pr-4 font-medium">Period (d)</th>
                        <th className="py-2.5 pr-4 font-medium">Orbit (AU)</th>
                        <th className="py-2.5 pr-4 font-medium">Radius (R⊕)</th>
                        <th className="py-2.5 pr-4 font-medium">Eq. Temp (K)</th>
                        <th className="py-2.5 pr-4 font-medium">Method</th>
                        <th className="py-2.5 font-medium">Year</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#A5A7C4]/10 font-mono tabular-nums text-[#F5F4FF]">
                      {exoplanets.map((p) => (
                        <tr key={p.name} className="hover:bg-[#17182B]/70">
                          <td className="py-2.5 pr-4 font-sans font-medium text-[#F5F4FF]">
                            {p.name}
                          </td>
                          <td className="py-2.5 pr-4 text-[#50C6E8]">
                            {p.orbitalPeriodDays.toFixed(2)}
                          </td>
                          <td className="py-2.5 pr-4">
                            {p.semiMajorAxisAu !== null ? p.semiMajorAxisAu.toFixed(4) : '—'}
                          </td>
                          <td className="py-2.5 pr-4">
                            {p.radiusEarth !== null ? p.radiusEarth.toFixed(2) : '—'}
                          </td>
                          <td className="py-2.5 pr-4">
                            {p.equilibriumTempK !== null ? `${p.equilibriumTempK}` : '—'}
                          </td>
                          <td className="py-2.5 pr-4 font-sans text-[#A5A7C4]">
                            {p.discoveryMethod}
                          </td>
                          <td className="py-2.5 text-[#A5A7C4]">{p.discoveryYear}</td>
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
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#A5A7C4]/20 bg-[#101329]/95 px-3.5 py-1 text-[11px] font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              Hide Controls
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              Show Controls
            </>
          )}
        </button>

        {dockExpanded && (
          <div className="pointer-events-auto w-full max-w-[820px] rounded-xl border border-[#A5A7C4]/20 bg-[#101329]/95 px-4 py-3 shadow-2xl">
            {/* Row 1: Scene Environment Selector + Playback/Camera Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="3D Celestial Environments"
                className="flex flex-wrap items-center gap-1"
              >
                {SCENE_ENVIRONMENTS.map((env) => {
                  const active = env.id === activeSceneId;
                  return (
                    <button
                      key={env.id}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => onChangeScene(env.id, env.defaultFocusId)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                          : 'bg-[#17182B] text-[#A5A7C4] hover:text-[#F5F4FF]'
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
                  aria-label={isPlaying ? 'Pause orbital motion' : 'Resume orbital motion'}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] px-2.5 py-1.5 text-xs font-medium text-[#F5F4FF] hover:border-[#6D4AFF]/60 whitespace-nowrap shrink-0"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTimeScale((prev) => (prev === 0.5 ? 1 : prev === 1 ? 2.5 : 0.5))
                  }
                  aria-label="Cycle orbital speed"
                  className="rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] px-2.5 py-1.5 font-mono text-xs text-[#50C6E8] tabular-nums hover:border-[#50C6E8]/60 whitespace-nowrap shrink-0"
                >
                  {timeScale}×
                </button>

                <button
                  type="button"
                  onClick={() => setShowOrbits((v) => !v)}
                  aria-label={showOrbits ? 'Hide orbital paths' : 'Show orbital paths'}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] px-2.5 py-1.5 text-xs text-[#A5A7C4] hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
                >
                  {showOrbits ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  Orbits
                </button>

                <button
                  type="button"
                  onClick={() => setResetCameraTrigger((n) => n + 1)}
                  aria-label="Reset 3D camera"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] px-2.5 py-1.5 text-xs text-[#A5A7C4] hover:text-[#F5F4FF] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Row 2: Focusable Objects in Current Scene + Scientific Scale Note */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#A5A7C4]/12 pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] text-[#A5A7C4]">Focus body:</span>
                {sceneObjects.map((obj) => {
                  const isSelected = obj.id === selectedObject?.id;
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => handleSelectAndFocus(obj.id, true)}
                      className={`rounded-md border px-2.5 py-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'border-[#50C6E8]/60 bg-[#50C6E8]/15 font-medium text-[#F5F4FF]'
                          : 'border-[#A5A7C4]/15 bg-[#090B1B]/60 text-[#A5A7C4] hover:text-[#F5F4FF]'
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

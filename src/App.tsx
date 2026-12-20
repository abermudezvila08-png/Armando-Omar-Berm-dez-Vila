/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomDock } from './components/BottomDock';
import { DeliverablesModal, ModalTab } from './components/DeliverablesModal';
import { KatedralEngineApi, KatedralViewport } from './components/KatedralViewport';
import { KatedralAudioEngine } from './katedral/audio/cinematicAudio';
import { CINEMATIC_ACTS } from './katedral/data/cinematicActs';
import {
  clearDiscoveryLog,
  DropQuestEventBus,
  getClueById,
  loadDiscoveryLog,
  saveDiscoveryEntry,
} from './katedral/data/dropQuestData';
import {
  CameraPresetId,
  ClueId,
  DropQuestDiscoveryEntry,
  QualityProfile,
  SceneRuntimeSnapshot,
} from './katedral/types';

export default function App() {
  const engineRef = useRef<KatedralEngineApi | null>(null);
  const timelineSecRef = useRef<number>(0);
  const eventBus = useMemo(() => new DropQuestEventBus(), []);
  const audioEngine = useMemo(() => new KatedralAudioEngine(), []);

  const [isPlaying, setIsPlaying] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [activeActIndex, setActiveActIndex] = useState(0);
  const [explodeOverride, setExplodeOverride] = useState<number | null>(null);
  const [showMarkers, setShowMarkers] = useState(true);
  const [showFrameGuide, setShowFrameGuide] = useState(false);
  const [selectedClue, setSelectedClue] = useState<ClueId | null>(null);
  const [discoveryLog, setDiscoveryLog] = useState<DropQuestDiscoveryEntry[]>(() =>
    loadDiscoveryLog(),
  );
  const [qualityProfile, setQualityProfile] = useState<QualityProfile>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'studio',
  );
  const [fpsTarget, setFpsTarget] = useState<24 | 30>(24);
  const [snapshot, setSnapshot] = useState<SceneRuntimeSnapshot | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<ModalTab>('exports');
  const [modalKey, setModalKey] = useState(0);

  const observedIds = useMemo(
    () => new Set<ClueId>(discoveryLog.map((d) => d.clueId)),
    [discoveryLog],
  );

  // Keyboard shortcuts: H hides/shows controls, Space pauses/resumes sequence
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.code === 'Space' && !modalOpen) {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (e.key === 'Escape' && modalOpen) {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  useEffect(() => {
    return () => {
      audioEngine.dispose();
    };
  }, [audioEngine]);

  const handleToggleAudio = useCallback(async () => {
    const next = await audioEngine.toggle();
    setAudioEnabled(next);
  }, [audioEngine]);

  const openDeliverables = useCallback((tab: ModalTab) => {
    setModalTab(tab);
    setModalKey((k) => k + 1);
    setModalOpen(true);
  }, []);

  const handleTimelineTick = useCallback(
    (timeSec: number, actIdx: number) => {
      setCurrentTimeSec(timeSec);
      setActiveActIndex(actIdx);
      audioEngine.updateForTime(timeSec, actIdx, isPlaying);
    },
    [audioEngine, isPlaying],
  );

  const handleSeek = useCallback((sec: number) => {
    timelineSecRef.current = sec;
    setCurrentTimeSec(sec);
    setCinemaMode(true);
    setSelectedClue(null);
  }, []);

  const handleUserCameraTakeover = useCallback(() => {
    setCinemaMode(false);
  }, []);

  const handleSelectClue = useCallback(
    (clueId: ClueId, source: 'raycast' | 'camera' | 'manual' = 'manual') => {
      setSelectedClue(clueId);
      setCinemaMode(false);
      engineRef.current?.focusClue(clueId);

      const clue = getClueById(clueId);
      const entry: DropQuestDiscoveryEntry = {
        clueId,
        observedAt: new Date().toISOString(),
        source,
        note: `Inspección iniciada en ${clue.architecturalLocation}.`,
      };
      const updated = saveDiscoveryEntry(entry);
      setDiscoveryLog(updated);
      eventBus.emit('clue:selected', { clueId, source });
      eventBus.emit('clue:observed', entry);
    },
    [eventBus],
  );

  const handleSelectCameraPreset = useCallback((preset: CameraPresetId) => {
    if (preset === 'cinema') {
      setCinemaMode(true);
      setSelectedClue(null);
      return;
    }
    setCinemaMode(false);
    setSelectedClue(null);
    engineRef.current?.focusPreset(preset);
  }, []);

  const handleExplodeChange = useCallback(
    (val: number | null) => {
      setExplodeOverride(val);
      if (val !== null) {
        eventBus.emit('core:explodedChanged', { value: val });
      }
    },
    [eventBus],
  );

  const handleClearLog = useCallback(() => {
    clearDiscoveryLog();
    setDiscoveryLog([]);
  }, []);

  const handleStartFull60s = useCallback(() => {
    timelineSecRef.current = 0;
    setCurrentTimeSec(0);
    setActiveActIndex(0);
    setExplodeOverride(null);
    setCinemaMode(true);
    setIsPlaying(true);
    setSelectedClue(null);
    setDockCollapsed(true);
    setModalOpen(false);
  }, []);

  const activeAct = CINEMATIC_ACTS[activeActIndex] ?? CINEMATIC_ACTS[0];
  const isActVI = cinemaMode && currentTimeSec >= 53;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0a0b0e] text-[#e9e6f2]">
      {/* Isolated Full-Viewport 3D Stage */}
      <KatedralViewport
        ref={engineRef}
        eventBus={eventBus}
        isPlaying={isPlaying}
        cinemaMode={cinemaMode}
        timelineSecRef={timelineSecRef}
        explodeOverride={explodeOverride}
        selectedClue={selectedClue}
        showMarkers={showMarkers}
        qualityProfile={qualityProfile}
        fpsTarget={fpsTarget}
        onTimelineTick={handleTimelineTick}
        onUserCameraTakeover={handleUserCameraTakeover}
        onClueSelect={handleSelectClue}
        onReady={setSnapshot}
      />

      {/* Optional subtle 16:9 composition frame guide */}
      {showFrameGuide && (
        <div
          className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center p-4"
          aria-hidden="true"
        >
          <div className="w-full max-w-[1600px] aspect-video border border-[#f0b429]/30" />
        </div>
      )}

      {/* Clean 3-Zone Top Header Bar (solid dark translucent scrim, zero backdrop blur) */}
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-8 px-6 py-4 bg-gradient-to-b from-[#0a0b0e]/90 via-[#0a0b0e]/45 to-transparent">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelectCameraPreset('overview')}
          className="font-display text-base font-semibold tracking-[0.22em] text-[#e9e6f2] hover:text-[#f0b429] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          KATEDRAL
        </button>

        {/* Zone 2: Concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#a49ec2]">
          <button
            type="button"
            onClick={() => openDeliverables('clues')}
            className="hover:text-[#e9e6f2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pistas
          </button>
          <button
            type="button"
            onClick={() => openDeliverables('provenance')}
            className="hover:text-[#e9e6f2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Procedencia
          </button>
          <button
            type="button"
            onClick={() => openDeliverables('exports')}
            className="hover:text-[#e9e6f2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Entregables
          </button>
          <button
            type="button"
            onClick={handleStartFull60s}
            className="hover:text-[#f0b429] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Secuencia 60s
          </button>
        </nav>

        {/* Zone 3: Primary premiere launch control */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setQualityProfile((p) => (p === 'studio' ? 'mobile' : 'studio'))
            }
            className="hidden sm:inline-flex rounded-md border border-[#262233] bg-[#0f0d14]/92 px-3 py-1.5 text-xs font-medium text-[#a49ec2] hover:border-[#f0b429]/60 hover:text-[#e9e6f2] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {qualityProfile === 'studio' ? 'Estudio' : 'Móvil'}
          </button>
          <button
            type="button"
            onClick={handleStartFull60s}
            className="rounded-md bg-[#f0b429] px-3.5 py-1.5 text-xs font-semibold text-[#0a0b0e] hover:bg-[#ffbe42] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Estreno 60s
          </button>
        </div>
      </header>

      {/* Quiet Act Narration Label (top-center subtle fade during Acts I–V, hidden in Zen dock collapse) */}
      {cinemaMode && !isActVI && !dockCollapsed && (
        <div className="pointer-events-none fixed left-1/2 top-16 z-10 -translate-x-1/2 text-center px-4">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#f0b429]/90">
            ACTO {activeAct.roman} · {activeAct.title.toUpperCase()}
          </p>
          <p className="mt-1 hidden sm:block max-w-lg text-xs text-[#e9e6f2]/80">
            {activeAct.description}
          </p>
        </div>
      )}

      {/* Monumental Act VI Title Card (53s–60s) */}
      <div
        className={`pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center text-center px-6 transition-opacity duration-1000 ${
          isActVI ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden={!isActVI}
      >
        <div className="bg-gradient-to-b from-transparent via-[#0a0b0e]/55 to-transparent px-10 py-8 rounded-xl">
          <h1
            className="font-display font-semibold tracking-[0.34em] text-[#e9e6f2]"
            style={{ fontSize: 'clamp(2.4rem, 6.2vw, 4.8rem)', textWrap: 'balance' }}
          >
            KATEDRAL
          </h1>
          <p className="mt-2 font-mono text-xs sm:text-sm tracking-[0.34em] text-[#f0b429]">
            VERBUM TECH SOLUTION
          </p>
          <div className="mx-auto my-4 h-px w-28 bg-[#f0b429]/55" />
          <p className="text-xs sm:text-sm tracking-[0.24em] text-[#a49ec2]">
            CADA CONEXIÓN ABRE UNA POSIBILIDAD.
          </p>
        </div>
      </div>

      {/* Unified Collapsible Bottom Dock */}
      <BottomDock
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((c) => !c)}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        cinemaMode={cinemaMode}
        onToggleCinemaMode={() => setCinemaMode((m) => !m)}
        currentTimeSec={currentTimeSec}
        activeActIndex={activeActIndex}
        onSeek={handleSeek}
        explodeOverride={explodeOverride}
        onExplodeChange={handleExplodeChange}
        showMarkers={showMarkers}
        onToggleMarkers={() => setShowMarkers((m) => !m)}
        showFrameGuide={showFrameGuide}
        onToggleFrameGuide={() => setShowFrameGuide((g) => !g)}
        selectedClue={selectedClue}
        observedIds={observedIds}
        onSelectClue={(id) => handleSelectClue(id, 'camera')}
        onClearClue={() => setSelectedClue(null)}
        onSelectCameraPreset={handleSelectCameraPreset}
        onOpenDeliverables={openDeliverables}
      />

      {/* Deliverables, Clue Map & Provenance Overlay */}
      <DeliverablesModal
        key={modalKey}
        open={modalOpen}
        initialTab={modalTab}
        onClose={() => setModalOpen(false)}
        engineRef={engineRef}
        snapshot={snapshot}
        discoveryLog={discoveryLog}
        onClearDiscoveryLog={handleClearLog}
        onInspectClue={(id) => handleSelectClue(id, 'manual')}
        fpsTarget={fpsTarget}
        onChangeFpsTarget={setFpsTarget}
        onStartFull60sPlayback={handleStartFull60s}
      />
    </div>
  );
}

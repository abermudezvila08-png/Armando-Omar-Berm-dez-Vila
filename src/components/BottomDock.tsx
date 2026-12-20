import {
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Film,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import { CINEMATIC_ACTS, TOTAL_DURATION_SEC } from '../katedral/data/cinematicActs';
import { DROP_QUEST_CLUES } from '../katedral/data/dropQuestData';
import { CAMERA_PRESETS } from '../katedral/scene/cinematicTimeline';
import { CameraPresetId, ClueId } from '../katedral/types';

type DockTab = 'timeline' | 'scene' | 'clues';

interface BottomDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  cinemaMode: boolean;
  onToggleCinemaMode: () => void;
  currentTimeSec: number;
  activeActIndex: number;
  onSeek: (sec: number) => void;
  explodeOverride: number | null;
  onExplodeChange: (val: number | null) => void;
  showMarkers: boolean;
  onToggleMarkers: () => void;
  showFrameGuide: boolean;
  onToggleFrameGuide: () => void;
  selectedClue: ClueId | null;
  observedIds: Set<ClueId>;
  onSelectClue: (clueId: ClueId) => void;
  onClearClue: () => void;
  onSelectCameraPreset: (preset: CameraPresetId) => void;
  onOpenDeliverables: (initialTab: 'exports' | 'clues' | 'provenance') => void;
}

function formatTime(sec: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC, sec));
  const whole = Math.floor(clamped);
  const s = whole < 10 ? `0${whole}` : `${whole}`;
  return `00:${s}`;
}

export function BottomDock({
  collapsed,
  onToggleCollapse,
  isPlaying,
  onTogglePlay,
  audioEnabled,
  onToggleAudio,
  cinemaMode,
  onToggleCinemaMode,
  currentTimeSec,
  activeActIndex,
  onSeek,
  explodeOverride,
  onExplodeChange,
  showMarkers,
  onToggleMarkers,
  showFrameGuide,
  onToggleFrameGuide,
  selectedClue,
  observedIds,
  onSelectClue,
  onClearClue,
  onSelectCameraPreset,
  onOpenDeliverables,
}: BottomDockProps) {
  const [tab, setTab] = useState<DockTab>('timeline');
  const activeClueObj = selectedClue
    ? DROP_QUEST_CLUES.find((c) => c.id === selectedClue) ?? null
    : null;
  const activeAct = CINEMATIC_ACTS[activeActIndex] ?? CINEMATIC_ACTS[0];
  const displayExplode = explodeOverride !== null ? explodeOverride : activeAct.defaultExplode;

  return (
    <div
      className={`fixed bottom-4 left-1/2 z-30 w-[min(940px,94vw)] -translate-x-1/2 transition-transform duration-300 ease-out ${
        collapsed ? 'translate-y-[calc(100%-2.1rem)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand toggle tab */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          className="inline-flex items-center gap-2 rounded-t-md border border-b-0 border-[#262233] bg-[#0f0d14]/95 px-4 py-1 text-[11px] font-medium tracking-wide text-[#a49ec2] hover:text-[#e9e6f2] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f0b429] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>{collapsed ? 'Mostrar controles (H)' : 'Ocultar controles (H)'}</span>
        </button>
      </div>

      {/* Main Dock Body (solid obsidian, NO backdrop-filter over WebGL) */}
      <div className="rounded-xl border border-[#262233] bg-[#0f0d14]/96 shadow-[0_18px_48px_rgba(0,0,0,0.68)] overflow-hidden">
        {/* Selected clue detail strip when inspecting a KAT marker */}
        {activeClueObj && !collapsed && (
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#262233] bg-[#131118] px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#a49ec2]">
                <span className="font-mono font-semibold text-[#f0b429]">{activeClueObj.id}</span>
                <span aria-hidden="true">·</span>
                <span>{activeClueObj.resourceGroup}</span>
                <span aria-hidden="true">·</span>
                <span>Estado narrativo: {activeClueObj.narrativeStatus}</span>
                <span aria-hidden="true">·</span>
                <span>Clasificación {activeClueObj.provenance}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-[#e9e6f2]">{activeClueObj.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#a49ec2]">
                {activeClueObj.observableHint}
              </p>
              <p className="mt-1 text-[11px] text-[#7c7596]">{activeClueObj.disclaimer}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenDeliverables('clues')}
                className="rounded-md border border-[#262233] bg-[#0f0d14] px-3 py-1.5 text-xs font-medium text-[#e9e6f2] hover:border-[#f0b429]/60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ver mapa completo
              </button>
              <button
                type="button"
                onClick={onClearClue}
                className="rounded-md px-2.5 py-1.5 text-xs text-[#a49ec2] hover:text-[#e9e6f2] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        {/* Top tab bar inside dock */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262233] px-3 py-2">
          <div className="flex items-center gap-1" role="tablist" aria-label="Paneles de control">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'timeline'}
              onClick={() => setTab('timeline')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'timeline'
                  ? 'bg-[#262233] text-[#f0b429]'
                  : 'text-[#a49ec2] hover:text-[#e9e6f2]'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              <span>Secuencia</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'scene'}
              onClick={() => setTab('scene')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'scene'
                  ? 'bg-[#262233] text-[#f0b429]'
                  : 'text-[#a49ec2] hover:text-[#e9e6f2]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Núcleo y cámaras</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'clues'}
              onClick={() => setTab('clues')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'clues'
                  ? 'bg-[#262233] text-[#f0b429]'
                  : 'text-[#a49ec2] hover:text-[#e9e6f2]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Pistas ({observedIds.size}/6)</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#a49ec2] font-mono tabular-nums">
            <button
              type="button"
              onClick={() => onOpenDeliverables('exports')}
              className="md:hidden rounded border border-[#262233] bg-[#131118] px-2 py-1 font-sans text-[11px] font-medium text-[#e9e6f2] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Entregables
            </button>
            <span className="hidden sm:inline">Acto {activeAct.roman}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">{activeAct.title}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-[#e9e6f2]">
              {formatTime(currentTimeSec)} / 01:00
            </span>
          </div>
        </div>

        {/* Active Tab Content */}
        <div className="px-4 py-3">
          {tab === 'timeline' && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Pausar secuencia' : 'Reproducir secuencia'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#f0b429] text-[#0a0b0e] hover:bg-[#ffba42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0b429] shrink-0 cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => onSeek(0)}
                  aria-label="Reiniciar secuencia"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#262233] bg-[#131118] text-[#a49ec2] hover:text-[#e9e6f2] shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onToggleAudio}
                  aria-label={audioEnabled ? 'Silenciar banda sonora' : 'Activar banda sonora'}
                  title={audioEnabled ? 'Silenciar audio' : 'Activar audio'}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md border shrink-0 cursor-pointer ${
                    audioEnabled
                      ? 'border-[#f0b429]/60 bg-[#f0b429]/12 text-[#f0b429]'
                      : 'border-[#262233] bg-[#131118] text-[#a49ec2] hover:text-[#e9e6f2]'
                  }`}
                >
                  {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>

                <div className="flex-1 min-w-0">
                  <input
                    type="range"
                    min={0}
                    max={TOTAL_DURATION_SEC}
                    step={0.1}
                    value={currentTimeSec}
                    onChange={(e) => onSeek(Number(e.target.value))}
                    aria-label="Línea de tiempo cinematográfica de 60 segundos"
                    className="katedral-slider w-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={onToggleCinemaMode}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    cinemaMode
                      ? 'border-[#f0b429]/60 bg-[#f0b429]/12 text-[#f0b429]'
                      : 'border-[#262233] bg-[#131118] text-[#a49ec2] hover:text-[#e9e6f2]'
                  }`}
                >
                  {cinemaMode ? 'Cámara cine' : 'Cámara libre'}
                </button>

                <button
                  type="button"
                  onClick={onToggleFrameGuide}
                  className={`hidden sm:inline-flex rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    showFrameGuide
                      ? 'border-[#37c8e0]/60 bg-[#37c8e0]/10 text-[#37c8e0]'
                      : 'border-[#262233] bg-[#131118] text-[#a49ec2] hover:text-[#e9e6f2]'
                  }`}
                >
                  Guía 16:9
                </button>
              </div>

              {/* Six Acts Segmented Selector */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {CINEMATIC_ACTS.map((act) => {
                  const isCurrent = act.index === activeActIndex;
                  return (
                    <button
                      key={act.roman}
                      type="button"
                      onClick={() => onSeek(act.startSec)}
                      className={`rounded-md border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[#f0b429]/70 bg-[#f0b429]/10 text-[#e9e6f2]'
                          : 'border-[#262233] bg-[#131118] text-[#a49ec2] hover:border-[#3c3552] hover:text-[#e9e6f2]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                        <span className={isCurrent ? 'text-[#f0b429]' : 'text-[#8e87ab]'}>
                          Acto {act.roman}
                        </span>
                        <span>{act.startSec}s</span>
                      </div>
                      <div className="truncate text-[11px] font-medium mt-0.5">{act.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'scene' && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-[240px] flex-1">
                <label
                  htmlFor="explode-slider"
                  className="text-xs font-medium text-[#e9e6f2] whitespace-nowrap shrink-0"
                >
                  Apertura del núcleo
                </label>
                <input
                  id="explode-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={displayExplode}
                  onChange={(e) => onExplodeChange(Number(e.target.value))}
                  className="katedral-slider flex-1"
                />
                <span className="w-10 text-right font-mono text-xs tabular-nums text-[#f0b429]">
                  {Math.round(displayExplode * 100)}%
                </span>
                {explodeOverride !== null && (
                  <button
                    type="button"
                    onClick={() => onExplodeChange(null)}
                    className="text-[11px] text-[#a49ec2] underline hover:text-[#e9e6f2] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Auto
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(Object.keys(CAMERA_PRESETS) as Array<Exclude<CameraPresetId, 'cinema'>>).map(
                  (presetId) => (
                    <button
                      key={presetId}
                      type="button"
                      onClick={() => onSelectCameraPreset(presetId)}
                      className="rounded-md border border-[#262233] bg-[#131118] px-2.5 py-1.5 text-xs font-medium text-[#e9e6f2] hover:border-[#f0b429]/60 hover:text-[#f0b429] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {CAMERA_PRESETS[presetId].label}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={onToggleMarkers}
                  className="inline-flex items-center gap-1 rounded-md border border-[#262233] bg-[#131118] px-2.5 py-1.5 text-xs font-medium text-[#a49ec2] hover:text-[#e9e6f2] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showMarkers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>Marcadores</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'clues' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1.5">
              {DROP_QUEST_CLUES.map((clue) => {
                const isSelected = selectedClue === clue.id;
                const isObserved = observedIds.has(clue.id);
                return (
                  <button
                    key={clue.id}
                    type="button"
                    onClick={() => onSelectClue(clue.id)}
                    className={`rounded-md border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#f0b429] bg-[#f0b429]/12 text-[#e9e6f2]'
                        : 'border-[#262233] bg-[#131118] text-[#a49ec2] hover:border-[#4b4363] hover:text-[#e9e6f2]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                      <span className={isSelected ? 'text-[#f0b429]' : 'text-[#8e87ab]'}>
                        {clue.id}
                      </span>
                      <span className="text-[10px] text-[#7c7596]">
                        {isObserved ? 'Vista' : 'Pend.'}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs font-medium text-[#e9e6f2]">
                      {clue.shortLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

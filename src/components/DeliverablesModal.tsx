import {
  Camera,
  Download,
  FileCode2,
  FileText,
  Film,
  Package,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { KATEDRAL_ARCHITECTURE_HIERARCHY } from '../katedral/architecture/architectureHierarchy';
import { KATEDRAL_CORE_HIERARCHY, SceneNodeSpec } from '../katedral/core/coreHierarchy';
import {
  DROP_QUEST_CLUES,
  NODE_CAPSULE_SPECS,
} from '../katedral/data/dropQuestData';
import { PROVENANCE_ITEMS, PROVENANCE_LABELS } from '../katedral/data/provenance';
import {
  exportCoreArchitectureSpecJson,
  exportDropQuestJson,
  exportProvenanceDoc,
  exportSceneConfigJson,
  VideoRecorderSession,
} from '../katedral/exporters/exportEngine';
import { downloadStandaloneHtmlArtifact } from '../katedral/exporters/standaloneHtmlBuilder';
import { GlbAuditReport } from '../katedral/exporters/glbCompatibility';
import { GLB_NAMING_RULES, PERFORMANCE_BUDGETS } from '../katedral/mobile/mobileBudget';
import {
  ClueId,
  DropQuestDiscoveryEntry,
  ExportCaptureResult,
  ProvenanceCategory,
  SceneRuntimeSnapshot,
} from '../katedral/types';
import { KatedralEngineApi } from './KatedralViewport';

export type ModalTab = 'exports' | 'structure' | 'clues' | 'provenance';

interface DeliverablesModalProps {
  open: boolean;
  initialTab: ModalTab;
  onClose: () => void;
  engineRef: { current: KatedralEngineApi | null };
  snapshot: SceneRuntimeSnapshot | null;
  discoveryLog: DropQuestDiscoveryEntry[];
  onClearDiscoveryLog: () => void;
  onInspectClue: (clueId: ClueId) => void;
  fpsTarget: 24 | 30;
  onChangeFpsTarget: (fps: 24 | 30) => void;
  onStartFull60sPlayback: () => void;
}

export function DeliverablesModal({
  open,
  initialTab,
  onClose,
  engineRef,
  snapshot,
  discoveryLog,
  onClearDiscoveryLog,
  onInspectClue,
  fpsTarget,
  onChangeFpsTarget,
  onStartFull60sPlayback,
}: DeliverablesModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);
  const [lastCapture, setLastCapture] = useState<ExportCaptureResult | null>(null);
  const [lastGlbReport, setLastGlbReport] = useState<GlbAuditReport | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isExportingModel, setIsExportingModel] = useState(false);
  const [recordingSession, setRecordingSession] = useState<VideoRecorderSession | null>(null);

  if (!open) return null;

  const currentTab = activeTab;

  const handleGLTF = async (binary: boolean) => {
    if (!engineRef.current || isExportingModel) return;
    setIsExportingModel(true);
    setStatusMessage(`Exportando geometría ${binary ? 'GLB' : 'glTF'}...`);
    try {
      const res = await engineRef.current.exportGLTF(binary);
      setLastGlbReport(res.report);
      const mb = (res.bytes / (1024 * 1024)).toFixed(2);
      setStatusMessage(
        `Archivo generado: ${res.filename} (${mb} MB · ~${res.report.estimatedTriangles.toLocaleString()} triángulos).`,
      );
    } catch {
      setStatusMessage('No se pudo completar la exportación 3D en este navegador.');
    } finally {
      setIsExportingModel(false);
    }
  };

  const handleAuditGLB = () => {
    if (!engineRef.current) return;
    const report = engineRef.current.auditGLB();
    if (report) {
      setLastGlbReport(report);
      setStatusMessage(
        `Auditoría GLB completada: ${report.meshCount} mallas, ${report.instancedMeshCount} InstancedMesh y ~${report.estimatedTriangles.toLocaleString()} triángulos.`,
      );
    }
  };

  const renderNodeTree = (node: SceneNodeSpec, depth = 0) => (
    <div key={`${node.name}-${depth}`} style={{ paddingLeft: `${depth * 16}px` }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#262233]/60 py-1.5 text-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-mono font-medium text-[#e9e6f2]">{node.name}</span>
          <span className="font-mono text-[10px] text-[#8e87ab]">{node.lodLevel}</span>
          <span className="text-[10px] text-[#7c7596]">· {node.pivot}</span>
        </div>
        <span
          className={`font-mono text-[10px] ${
            node.glbExportable ? 'text-[#f0b429]' : 'text-[#a49ec2]'
          }`}
        >
          {node.glbExportable ? 'GLB OK' : 'Solo WebGL'}
        </span>
      </div>
      {node.children?.map((child) => renderNodeTree(child, depth + 1))}
    </div>
  );

  const handleCapture = (w: number, h: number, label: string) => {
    if (!engineRef.current) return;
    const res = engineRef.current.captureFrame(w, h, label);
    if (res) {
      setLastCapture(res);
      setStatusMessage(
        res.wasCapped
          ? `Captura real: ${res.actualWidth}×${res.actualHeight} px (${res.reason})`
          : `Render capturado en resolución real: ${res.actualWidth}×${res.actualHeight} px.`,
      );
    }
  };

  const handleToggleRecording = () => {
    if (recordingSession) {
      recordingSession.stop();
      setRecordingSession(null);
      setStatusMessage('Finalizando y descargando grabación WebM...');
      return;
    }
    if (!engineRef.current) return;
    onStartFull60sPlayback();
    const session = engineRef.current.startVideoRecording(
      fpsTarget,
      (filename, bytes) => {
        const mb = (bytes / (1024 * 1024)).toFixed(2);
        setStatusMessage(`Vídeo guardado: ${filename} (${mb} MB).`);
        setRecordingSession(null);
      },
      (msg) => {
        setStatusMessage(msg);
        setRecordingSession(null);
      },
    );
    if (session) {
      setRecordingSession(session);
      setStatusMessage(
        `Grabación en tiempo real iniciada (${fpsTarget} fps). Pulsa «Detener» al terminar el Acto VI o cuando desees.`,
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Entregables, mapa de pistas y procedencia"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#262233] bg-[#0f0d14] shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#262233] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-wider text-[#e9e6f2]">
              KATEDRAL · Archivo de producción 001
            </h2>
            <p className="text-xs text-[#a49ec2] mt-0.5">
              Escena 3D editable · Estructura DROP QUEST · Clasificación A/B/C/D
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#262233] bg-[#131118] text-[#a49ec2] hover:text-[#e9e6f2] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-[#262233] px-5 py-2.5 bg-[#131118]">
          {[
            { id: 'exports' as ModalTab, label: 'Entregables y exportación' },
            { id: 'structure' as ModalTab, label: 'Estructura GLB y móvil' },
            { id: 'clues' as ModalTab, label: `Mapa de pistas (${discoveryLog.length}/6)` },
            { id: 'provenance' as ModalTab, label: 'Procedencia A / B / C / D' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                currentTab === item.id
                  ? 'bg-[#262233] text-[#f0b429]'
                  : 'text-[#a49ec2] hover:text-[#e9e6f2]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="katedral-scroll flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {statusMessage && (
            <div className="rounded-lg border border-[#f0b429]/40 bg-[#f0b429]/8 px-4 py-2.5 text-xs text-[#e9e6f2]">
              {statusMessage}
            </div>
          )}

          {currentTab === 'exports' && (
            <div className="space-y-5">
              {/* Honest Hardware Capability Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-[#262233] pb-4 text-xs">
                <div>
                  <div className="text-[#8e87ab]">Modo gráfico</div>
                  <div className="mt-1 font-medium text-[#e9e6f2]">
                    {snapshot?.isSoftwareGl ? 'Software WebGL' : 'GPU acelerada'}
                  </div>
                </div>
                <div>
                  <div className="text-[#8e87ab]">Textura máx. real</div>
                  <div className="mt-1 font-mono tabular-nums text-[#f0b429]">
                    {snapshot?.maxTextureSize ?? '—'} px
                  </div>
                </div>
                <div>
                  <div className="text-[#8e87ab]">Objetos en escena</div>
                  <div className="mt-1 font-mono tabular-nums text-[#e9e6f2]">
                    {snapshot?.activeObjectCount ?? '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[#8e87ab]">Grupos nombrados</div>
                  <div className="mt-1 font-mono tabular-nums text-[#e9e6f2]">
                    {snapshot?.resourceGroups.length ?? 7} bloques
                  </div>
                </div>
              </div>

              {/* 3D Model Export */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-[#e9e6f2]">
                  Modelo 3D exportable (con grupos nombrados)
                </h3>
                <p className="text-xs text-[#a49ec2] leading-relaxed">
                  Exporta la jerarquía completa (<span className="font-mono">KATEDRAL_CORE</span>,{' '}
                  <span className="font-mono">KATEDRAL_ARCHITECTURE</span>,{' '}
                  <span className="font-mono">KATEDRAL_NODES</span>,{' '}
                  <span className="font-mono">KATEDRAL_MYSTERIES</span>,{' '}
                  <span className="font-mono">DROP_QUEST_LAYER</span> y{' '}
                  <span className="font-mono">VTS_BRANDING</span>) para edición en Blender, Unreal o
                  render offline 8K en Cycles.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isExportingModel}
                    onClick={() => handleGLTF(true)}
                    className="inline-flex items-center gap-2 rounded-md bg-[#f0b429] px-4 py-2 text-xs font-semibold text-[#0a0b0e] hover:bg-[#ffba42] disabled:opacity-50 cursor-pointer"
                  >
                    <Package className="h-4 w-4" />
                    <span>Exportar GLB binario</span>
                  </button>
                  <button
                    type="button"
                    disabled={isExportingModel}
                    onClick={() => handleGLTF(false)}
                    className="inline-flex items-center gap-2 rounded-md border border-[#262233] bg-[#131118] px-4 py-2 text-xs font-medium text-[#e9e6f2] hover:border-[#f0b429]/60 disabled:opacity-50 cursor-pointer"
                  >
                    <FileCode2 className="h-4 w-4" />
                    <span>Exportar glTF JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const f = downloadStandaloneHtmlArtifact();
                      setStatusMessage(`Artefacto HTML independiente generado: ${f}`);
                    }}
                    className="inline-flex items-center gap-2 rounded-md border border-[#ff7a1a]/60 bg-[#ff7a1a]/12 px-4 py-2 text-xs font-medium text-[#ffad70] hover:border-[#ff7a1a] cursor-pointer"
                  >
                    <FileCode2 className="h-4 w-4" />
                    <span>Artefacto HTML 60s (.html)</span>
                  </button>
                </div>
              </div>

              {/* High-Resolution PNG Render Capture */}
              <div className="space-y-2.5 border-t border-[#262233] pt-4">
                <h3 className="text-sm font-semibold text-[#e9e6f2]">
                  Captura fotográfica 16:9 (sin reescalado artificial)
                </h3>
                <p className="text-xs text-[#a49ec2] leading-relaxed">
                  Si el hardware o el navegador no soportan un framebuffer 8K UHD real (7680×4320),
                  se captura el máximo tamaño nativo real disponible y se informa exactamente.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCapture(1920, 1080, 'Full HD')}
                    className="inline-flex items-center gap-2 rounded-md border border-[#262233] bg-[#131118] px-3.5 py-2 text-xs font-medium text-[#e9e6f2] hover:border-[#f0b429]/60 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>1920 × 1080</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCapture(3840, 2160, '4K UHD')}
                    className="inline-flex items-center gap-2 rounded-md border border-[#262233] bg-[#131118] px-3.5 py-2 text-xs font-medium text-[#e9e6f2] hover:border-[#f0b429]/60 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>3840 × 2160 (4K)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCapture(7680, 4320, '8K UHD')}
                    className="inline-flex items-center gap-2 rounded-md border border-[#ff7a1a]/60 bg-[#ff7a1a]/12 px-3.5 py-2 text-xs font-medium text-[#ffad70] hover:border-[#ff7a1a] cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Intentar 7680 × 4320 (8K real)</span>
                  </button>
                </div>
                {lastCapture && (
                  <p className="text-xs font-mono text-[#a49ec2]">
                    Última captura: solicitada {lastCapture.requestedWidth}×
                    {lastCapture.requestedHeight} → obtenida real {lastCapture.actualWidth}×
                    {lastCapture.actualHeight} px.
                  </p>
                )}
              </div>

              {/* 60-Second Video Recording */}
              <div className="space-y-2.5 border-t border-[#262233] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#e9e6f2]">
                    Animación de 60 segundos (grabación WebM)
                  </h3>
                  <div className="flex items-center gap-1 rounded-md border border-[#262233] bg-[#131118] p-0.5">
                    {([24, 30] as const).map((fps) => (
                      <button
                        key={fps}
                        type="button"
                        onClick={() => onChangeFpsTarget(fps)}
                        className={`rounded px-2.5 py-1 text-[11px] font-mono cursor-pointer ${
                          fpsTarget === fps
                            ? 'bg-[#262233] text-[#f0b429]'
                            : 'text-[#a49ec2] hover:text-[#e9e6f2]'
                        }`}
                      >
                        {fps} fps
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#a49ec2]">
                  Inicia la secuencia desde el Acto I (00:00) y registra el lienzo WebGL en tiempo
                  real mediante MediaRecorder.
                </p>
                <button
                  type="button"
                  onClick={handleToggleRecording}
                  className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium cursor-pointer ${
                    recordingSession
                      ? 'border-[#ff7a1a] bg-[#ff7a1a]/15 text-[#ff9f59]'
                      : 'border-[#262233] bg-[#131118] text-[#e9e6f2] hover:border-[#f0b429]/60'
                  }`}
                >
                  <Film className="h-4 w-4" />
                  <span>
                    {recordingSession
                      ? 'Detener y descargar WebM'
                      : `Grabar secuencia (${fpsTarget} fps)`}
                  </span>
                </button>
              </div>

              {/* Documentation & Structured Schemas */}
              <div className="space-y-2.5 border-t border-[#262233] pt-4">
                <h3 className="text-sm font-semibold text-[#e9e6f2]">
                  Datos estructurados e instalación
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const f = exportDropQuestJson();
                      setStatusMessage(`Descargado ${f}`);
                    }}
                    className="inline-flex items-center gap-2 rounded-md border border-[#262233] bg-[#131118] px-3.5 py-2 text-xs font-medium text-[#e9e6f2] hover:border-[#37c8e0]/60 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>DROP QUEST JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const f = exportSceneConfigJson();
                      setStatusMessage(`Descargado ${f}`);
                    }}
                    className="inline-flex items-center gap-2 rounded-md border border-[#262233] bg-[#131118] px-3.5 py-2 text-xs font-medium text-[#e9e6f2] hover:border-[#37c8e0]/60 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Cámaras y luces JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const f = exportProvenanceDoc();
                      setStatusMessage(`Descargado ${f}`);
                    }}
                    className="inline-flex items-center gap-2 rounded-md border border-[#262233] bg-[#131118] px-3.5 py-2 text-xs font-medium text-[#e9e6f2] hover:border-[#37c8e0]/60 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Guía e instalación (.md)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const f = exportCoreArchitectureSpecJson();
                      setStatusMessage(`Descargado ${f}`);
                    }}
                    className="inline-flex items-center gap-2 rounded-md border border-[#262233] bg-[#131118] px-3.5 py-2 text-xs font-medium text-[#e9e6f2] hover:border-[#f0b429]/60 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Estructura GLB JSON</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {currentTab === 'structure' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#a49ec2] max-w-2xl leading-relaxed">
                  Organización modular de directorios y nodos 3D para{' '}
                  <span className="font-mono text-[#e9e6f2]">KATEDRAL_CORE</span> y{' '}
                  <span className="font-mono text-[#e9e6f2]">KATEDRAL_ARCHITECTURE</span>, validada
                  para exportación GLB y presupuestos de rendimiento móvil.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAuditGLB}
                    className="rounded-md bg-[#f0b429] px-3.5 py-1.5 text-xs font-semibold text-[#0a0b0e] hover:bg-[#ffba42] cursor-pointer"
                  >
                    Auditar escena GLB
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const f = exportCoreArchitectureSpecJson();
                      setStatusMessage(`Descargado ${f}`);
                    }}
                    className="rounded-md border border-[#262233] bg-[#131118] px-3.5 py-1.5 text-xs font-medium text-[#e9e6f2] hover:border-[#f0b429]/60 cursor-pointer"
                  >
                    Descargar JSON
                  </button>
                </div>
              </div>

              {lastGlbReport && (
                <div className="rounded-lg border border-[#262233] bg-[#131118] p-4 space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <div className="text-[#8e87ab]">Mallas</div>
                      <div className="font-mono tabular-nums text-[#e9e6f2]">
                        {lastGlbReport.meshCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#8e87ab]">InstancedMesh</div>
                      <div className="font-mono tabular-nums text-[#e9e6f2]">
                        {lastGlbReport.instancedMeshCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#8e87ab]">Triángulos est.</div>
                      <div className="font-mono tabular-nums text-[#f0b429]">
                        ~{lastGlbReport.estimatedTriangles.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#8e87ab]">Omitidos (líneas/pts)</div>
                      <div className="font-mono tabular-nums text-[#a49ec2]">
                        {lastGlbReport.skippedLinesOrPoints}
                      </div>
                    </div>
                  </div>
                  {lastGlbReport.warnings.length > 0 && (
                    <ul className="border-t border-[#262233] pt-2 space-y-1 text-[11px] text-[#a49ec2]">
                      {lastGlbReport.warnings.map((w) => (
                        <li key={w}>· {w}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Performance Budgets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(['studio', 'mobile'] as const).map((key) => {
                  const b = PERFORMANCE_BUDGETS[key];
                  return (
                    <div
                      key={b.profile}
                      className="rounded-lg border border-[#262233] bg-[#131118] p-4 space-y-1.5 text-xs"
                    >
                      <div className="font-semibold text-[#f0b429]">{b.label}</div>
                      <div className="text-[#a49ec2]">
                        DPR máx. <span className="font-mono text-[#e9e6f2]">{b.maxPixelRatio}</span> ·
                        Sombras{' '}
                        <span className="font-mono text-[#e9e6f2]">{b.shadowMapSize} px</span> ·
                        Texturas{' '}
                        <span className="font-mono text-[#e9e6f2]">
                          ≤ {b.recommendedTextureSizePx} px
                        </span>
                      </div>
                      <div className="text-[#a49ec2]">
                        Presupuesto:{' '}
                        <span className="font-mono text-[#e9e6f2]">
                          ≤ {b.targetTrianglesMax.toLocaleString()} tris
                        </span>{' '}
                        ·{' '}
                        <span className="font-mono text-[#e9e6f2]">
                          ≤ {b.targetDrawCallsMax} draw calls
                        </span>
                      </div>
                      <div className="text-[11px] text-[#7c7596]">{b.glbRecommendedCompression}</div>
                    </div>
                  );
                })}
              </div>

              {/* Naming & GLB Rules */}
              <div className="space-y-1.5 border-t border-[#262233] pt-4">
                <h4 className="text-xs font-semibold text-[#e9e6f2]">
                  Reglas de compatibilidad GLB / glTF 2.0
                </h4>
                <ul className="space-y-1 text-xs text-[#a49ec2]">
                  {GLB_NAMING_RULES.map((rule) => (
                    <li key={rule}>· {rule}</li>
                  ))}
                </ul>
              </div>

              {/* Hierarchies */}
              <div className="space-y-4 border-t border-[#262233] pt-4">
                <div>
                  <h4 className="text-xs font-semibold text-[#f0b429] mb-1">
                    Jerarquía KATEDRAL_CORE
                  </h4>
                  {renderNodeTree(KATEDRAL_CORE_HIERARCHY)}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#f0b429] mb-1">
                    Jerarquía KATEDRAL_ARCHITECTURE
                  </h4>
                  {renderNodeTree(KATEDRAL_ARCHITECTURE_HIERARCHY)}
                </div>
              </div>
            </div>
          )}

          {currentTab === 'clues' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#a49ec2] max-w-2xl leading-relaxed">
                  Ninguna pista incluye todavía su solución. Los eventos se guardan únicamente de
                  forma local en este navegador para preparar futuras capas de DROP QUEST.
                </p>
                {discoveryLog.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearDiscoveryLog}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#262233] px-3 py-1.5 text-xs text-[#a49ec2] hover:text-[#e9e6f2] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Limpiar registro</span>
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#262233] border-y border-[#262233]">
                {DROP_QUEST_CLUES.map((clue) => {
                  const entry = discoveryLog.find((d) => d.clueId === clue.id);
                  return (
                    <div
                      key={clue.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#a49ec2]">
                          <span className="font-mono font-semibold text-[#f0b429]">{clue.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{clue.resourceGroup}</span>
                          <span aria-hidden="true">·</span>
                          <span>{clue.narrativeStatus}</span>
                          <span aria-hidden="true">·</span>
                          <span>{entry ? 'Observada' : 'Sin observar'}</span>
                        </div>
                        <h4 className="mt-1 text-sm font-semibold text-[#e9e6f2]">{clue.title}</h4>
                        <p className="mt-0.5 text-xs text-[#a49ec2] leading-relaxed">
                          {clue.observableHint}
                        </p>
                        <div className="mt-1.5 text-[11px] font-mono text-[#7c7596]">
                          Eventos preparados: {clue.futureHooks.join(' · ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onInspectClue(clue.id);
                          onClose();
                        }}
                        className="rounded-md border border-[#262233] bg-[#131118] px-3.5 py-2 text-xs font-medium text-[#e9e6f2] hover:border-[#f0b429]/60 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Enfocar en 3D
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Peripheral Nodes Inventory */}
              <div className="pt-2">
                <h4 className="text-xs font-semibold text-[#e9e6f2] mb-2">
                  Cápsulas periféricas y bahías de expansión ({NODE_CAPSULE_SPECS.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                  {NODE_CAPSULE_SPECS.map((node) => (
                    <div
                      key={node.id}
                      className="flex items-baseline justify-between gap-2 border-b border-[#262233]/60 py-1.5"
                    >
                      <span className="text-[#e9e6f2] font-medium">{node.label}</span>
                      <span className="font-mono text-[11px] text-[#a49ec2]">
                        {node.active ? 'Activa' : 'Latente'} · Clase {node.provenance}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentTab === 'provenance' && (
            <div className="space-y-5">
              <div className="rounded-lg border border-[#262233] bg-[#131118] p-4 text-xs text-[#a49ec2] leading-relaxed">
                Esta producción no modifica ni publica nada sobre{' '}
                <span className="font-mono text-[#e9e6f2]">https://katedral.onrender.com</span>. La
                representación visual de un núcleo cifrado o de una auditoría encadenada es
                conceptual y no acredita seguridad técnica ni funciones criptográficas reales.
              </div>

              {(['A', 'B', 'C', 'D'] as ProvenanceCategory[]).map((cat) => (
                <div key={cat} className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#f0b429]">
                    {PROVENANCE_LABELS[cat].short} — {PROVENANCE_LABELS[cat].title}
                  </h3>
                  <div className="divide-y divide-[#262233] border-y border-[#262233]">
                    {PROVENANCE_ITEMS.filter((i) => i.category === cat).map((item) => (
                      <div key={item.id} className="py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#e9e6f2]">{item.label}</span>
                          <span className="font-mono text-[11px] text-[#8e87ab]">{item.source}</span>
                        </div>
                        <p className="mt-1 text-xs text-[#a49ec2] leading-relaxed">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

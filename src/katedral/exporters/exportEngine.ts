import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { buildDropQuestSchemaExport } from '../data/dropQuestData';
import { buildProvenanceMarkdown } from '../data/provenance';
import { KATEDRAL_ARCHITECTURE_HIERARCHY } from '../architecture/architectureHierarchy';
import { KATEDRAL_CORE_HIERARCHY } from '../core/coreHierarchy';
import { GLB_NAMING_RULES, PERFORMANCE_BUDGETS } from '../mobile/mobileBudget';
import { ExportCaptureResult } from '../types';
import { buildSceneConfigExport } from '../scene/cinematicTimeline';
import { GlbAuditReport, prepareSceneForGLB } from './glbCompatibility';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportSceneToGLTF(
  rootGroup: THREE.Object3D,
  binary: boolean,
): Promise<{ filename: string; bytes: number; report: GlbAuditReport }> {
  const exporter = new GLTFExporter();
  const sanitized = prepareSceneForGLB(rootGroup);

  return new Promise((resolve, reject) => {
    exporter.parse(
      sanitized.clone,
      (result) => {
        try {
          if (binary && result instanceof ArrayBuffer) {
            const blob = new Blob([result], { type: 'model/gltf-binary' });
            const filename = 'katedral_production_001.glb';
            triggerDownload(blob, filename);
            resolve({ filename, bytes: blob.size, report: sanitized.report });
          } else {
            const json = JSON.stringify(result, null, 2);
            const blob = new Blob([json], { type: 'model/gltf+json' });
            const filename = 'katedral_production_001.gltf';
            triggerDownload(blob, filename);
            resolve({ filename, bytes: blob.size, report: sanitized.report });
          }
        } finally {
          sanitized.dispose();
        }
      },
      (err) => {
        sanitized.dispose();
        reject(err);
      },
      { binary, onlyVisible: false },
    );
  });
}

export function exportCoreArchitectureSpecJson(): string {
  const filename = 'katedral_core_arch_structure.json';
  const payload = JSON.stringify(
    {
      spec: 'vts.katedral.glb_structure.v1',
      directories: [
        'src/katedral/core/',
        'src/katedral/architecture/',
        'src/katedral/mobile/',
        'src/katedral/scene/',
        'src/katedral/data/',
        'src/katedral/exporters/',
        'assets/models/core/',
        'assets/models/architecture/',
        'assets/textures/mobile/',
        'assets/exports/glb/',
      ],
      namingRules: GLB_NAMING_RULES,
      performanceBudgets: PERFORMANCE_BUDGETS,
      hierarchies: {
        KATEDRAL_CORE: KATEDRAL_CORE_HIERARCHY,
        KATEDRAL_ARCHITECTURE: KATEDRAL_ARCHITECTURE_HIERARCHY,
      },
    },
    null,
    2,
  );
  triggerDownload(new Blob([payload], { type: 'application/json' }), filename);
  return filename;
}

export function captureHighResFrame(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  requestedWidth: number,
  requestedHeight: number,
  label: string,
  isSoftwareGl: boolean,
): ExportCaptureResult {
  const maxTex = renderer.capabilities.maxTextureSize || 4096;
  // Cap truthfully at real WebGL framebuffer capacity — NEVER fake 8K by upscaling a small buffer
  const maxSafeDim = isSoftwareGl ? Math.min(maxTex, 1920) : Math.min(maxTex, 7680);
  const aspect = requestedWidth / requestedHeight;

  let actualWidth = requestedWidth;
  let actualHeight = requestedHeight;
  let wasCapped = false;
  let reason: string | undefined;

  if (actualWidth > maxSafeDim) {
    actualWidth = maxSafeDim;
    actualHeight = Math.round(actualWidth / aspect);
    wasCapped = true;
    reason = isSoftwareGl
      ? `Renderizador WebGL por software detectado: limitado de forma real a ${actualWidth}×${actualHeight} para evitar bloqueo.`
      : `Límite real de textura GPU (maxTextureSize=${maxTex}): exportado a ${actualWidth}×${actualHeight} sin reescalado artificial.`;
  }

  const prevSize = new THREE.Vector2();
  renderer.getSize(prevSize);
  const prevPixelRatio = renderer.getPixelRatio();
  const prevAspect = camera.aspect;

  try {
    renderer.setPixelRatio(1);
    renderer.setSize(actualWidth, actualHeight, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `katedral_${actualWidth}x${actualHeight}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    // Graceful fallback to active viewport buffer if GPU OOM rejects huge framebuffer
    actualWidth = Math.round(prevSize.x * prevPixelRatio);
    actualHeight = Math.round(prevSize.y * prevPixelRatio);
    wasCapped = true;
    reason = `La memoria GPU rechazó ${requestedWidth}×${requestedHeight}. Se capturó la resolución nativa real ${actualWidth}×${actualHeight}.`;
    renderer.setPixelRatio(prevPixelRatio);
    renderer.setSize(prevSize.x, prevSize.y, false);
    camera.aspect = prevAspect;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `katedral_${actualWidth}x${actualHeight}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    renderer.setPixelRatio(prevPixelRatio);
    renderer.setSize(prevSize.x, prevSize.y, false);
    camera.aspect = prevAspect;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  return {
    requestedLabel: label,
    requestedWidth,
    requestedHeight,
    actualWidth,
    actualHeight,
    wasCapped,
    reason,
    timestamp: new Date().toISOString(),
  };
}

export function exportDropQuestJson(): string {
  const filename = 'katedral_drop_quest_schema.json';
  const payload = JSON.stringify(buildDropQuestSchemaExport(), null, 2);
  triggerDownload(new Blob([payload], { type: 'application/json' }), filename);
  return filename;
}

export function exportSceneConfigJson(): string {
  const filename = 'katedral_scene_config.json';
  const payload = JSON.stringify(buildSceneConfigExport(), null, 2);
  triggerDownload(new Blob([payload], { type: 'application/json' }), filename);
  return filename;
}

export function exportProvenanceDoc(): string {
  const filename = 'katedral_clue_map_provenance.md';
  const payload = buildProvenanceMarkdown();
  triggerDownload(new Blob([payload], { type: 'text/markdown' }), filename);
  return filename;
}

export interface VideoRecorderSession {
  stop: () => void;
}

export function startCanvasRecording(
  canvas: HTMLCanvasElement,
  fps: 24 | 30,
  onComplete: (filename: string, bytes: number) => void,
  onError: (msg: string) => void,
): VideoRecorderSession | null {
  if (typeof MediaRecorder === 'undefined' || !('captureStream' in canvas)) {
    onError('Este navegador no admite grabación MediaRecorder sobre canvas WebGL.');
    return null;
  }

  const stream = canvas.captureStream(fps);
  const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m));
  if (!mimeType) {
    onError('Ningún códec WebM compatible está disponible en este navegador.');
    return null;
  }

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 10_000_000,
  });

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };
  recorder.onerror = () => {
    onError('Error durante la grabación del vídeo en tiempo real.');
  };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: mimeType });
    const filename = `katedral_60s_${fps}fps.webm`;
    triggerDownload(blob, filename);
    onComplete(filename, blob.size);
    stream.getTracks().forEach((t) => t.stop());
  };

  recorder.start(500);
  return {
    stop: () => {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    },
  };
}

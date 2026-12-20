import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { getActForTime, TOTAL_DURATION_SEC } from '../katedral/data/cinematicActs';
import { DropQuestEventBus, getClueById } from '../katedral/data/dropQuestData';
import {
  captureHighResFrame,
  exportSceneToGLTF,
  startCanvasRecording,
  VideoRecorderSession,
} from '../katedral/exporters/exportEngine';
import { GlbAuditReport, prepareSceneForGLB } from '../katedral/exporters/glbCompatibility';
import { buildKatedralArchitecture } from '../katedral/scene/buildArchitecture';
import { buildVtsBranding } from '../katedral/scene/buildBranding';
import { buildKatedralCore } from '../katedral/scene/buildCore';
import { buildLightingRig } from '../katedral/scene/buildLighting';
import { buildKatedralMysteries } from '../katedral/scene/buildMysteries';
import { buildKatedralNodes } from '../katedral/scene/buildNodes';
import {
  CAMERA_PRESETS,
  CinematicCameraDirector,
  SampledCameraState,
} from '../katedral/scene/cinematicTimeline';
import { buildDropQuestLayer } from '../katedral/scene/dropQuestLayer';
import { createKatedralMaterials } from '../katedral/scene/materials';
import {
  CameraPresetId,
  ClueId,
  ExportCaptureResult,
  QualityProfile,
  SceneRuntimeSnapshot,
} from '../katedral/types';

export interface KatedralEngineApi {
  exportGLTF: (binary: boolean) => Promise<{ filename: string; bytes: number; report: GlbAuditReport }>;
  auditGLB: () => GlbAuditReport | null;
  captureFrame: (w: number, h: number, label: string) => ExportCaptureResult | null;
  startVideoRecording: (
    fps: 24 | 30,
    onDone: (filename: string, bytes: number) => void,
    onErr: (msg: string) => void,
  ) => VideoRecorderSession | null;
  focusClue: (clueId: ClueId) => void;
  focusPreset: (preset: CameraPresetId) => void;
  getSnapshot: () => SceneRuntimeSnapshot | null;
}

interface KatedralViewportProps {
  eventBus: DropQuestEventBus;
  isPlaying: boolean;
  cinemaMode: boolean;
  timelineSecRef: { current: number };
  explodeOverride: number | null;
  selectedClue: ClueId | null;
  showMarkers: boolean;
  qualityProfile: QualityProfile;
  fpsTarget: 24 | 30;
  onTimelineTick: (timeSec: number, actIndex: number) => void;
  onUserCameraTakeover: () => void;
  onClueSelect: (clueId: ClueId, source: 'raycast' | 'camera' | 'manual') => void;
  onReady: (snapshot: SceneRuntimeSnapshot) => void;
}

// Pre-allocated math helpers outside animation loop (zero per-frame GC)
const _sample: SampledCameraState = {
  position: new THREE.Vector3(),
  target: new THREE.Vector3(),
  fov: 45,
};
const _transitionPos = new THREE.Vector3();
const _transitionTarget = new THREE.Vector3();
const _pointer = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const KatedralViewport = forwardRef<KatedralEngineApi, KatedralViewportProps>(
  function KatedralViewport(
    {
      eventBus,
      isPlaying,
      cinemaMode,
      timelineSecRef,
      explodeOverride,
      selectedClue,
      showMarkers,
      qualityProfile,
      fpsTarget,
      onTimelineTick,
      onUserCameraTakeover,
      onClueSelect,
      onReady,
    },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);

    // Keep latest props in refs so React updates never tear down WebGL
    const propsRef = useRef({
      isPlaying,
      cinemaMode,
      explodeOverride,
      selectedClue,
      showMarkers,
      qualityProfile,
      fpsTarget,
      onTimelineTick,
      onUserCameraTakeover,
      onClueSelect,
      onReady,
    });
    propsRef.current = {
      isPlaying,
      cinemaMode,
      explodeOverride,
      selectedClue,
      showMarkers,
      qualityProfile,
      fpsTarget,
      onTimelineTick,
      onUserCameraTakeover,
      onClueSelect,
      onReady,
    };

    const engineInternalRef = useRef<{
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      controls: OrbitControls;
      isSoftwareGl: boolean;
      exportRoot: THREE.Group;
      setCameraTransition: (pos: THREE.Vector3, target: THREE.Vector3, fov?: number) => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      exportGLTF: async (binary: boolean) => {
        const inst = engineInternalRef.current;
        if (!inst) throw new Error('Escena no inicializada.');
        return exportSceneToGLTF(inst.exportRoot, binary);
      },
      auditGLB: () => {
        const inst = engineInternalRef.current;
        if (!inst) return null;
        const sanitized = prepareSceneForGLB(inst.exportRoot);
        const report = sanitized.report;
        sanitized.dispose();
        return report;
      },
      captureFrame: (w: number, h: number, label: string) => {
        const inst = engineInternalRef.current;
        if (!inst) return null;
        return captureHighResFrame(
          inst.renderer,
          inst.scene,
          inst.camera,
          w,
          h,
          label,
          inst.isSoftwareGl,
        );
      },
      startVideoRecording: (fps, onDone, onErr) => {
        const inst = engineInternalRef.current;
        if (!inst) {
          onErr('Escena no disponible.');
          return null;
        }
        return startCanvasRecording(inst.renderer.domElement, fps, onDone, onErr);
      },
      focusClue: (clueId: ClueId) => {
        const inst = engineInternalRef.current;
        if (!inst) return;
        const clue = getClueById(clueId);
        inst.setCameraTransition(
          _transitionPos.set(clue.cameraPosition.x, clue.cameraPosition.y, clue.cameraPosition.z),
          _transitionTarget.set(clue.cameraTarget.x, clue.cameraTarget.y, clue.cameraTarget.z),
          41,
        );
      },
      focusPreset: (preset: CameraPresetId) => {
        const inst = engineInternalRef.current;
        if (!inst || preset === 'cinema') return;
        const cfg = CAMERA_PRESETS[preset];
        inst.setCameraTransition(
          _transitionPos.set(cfg.position.x, cfg.position.y, cfg.position.z),
          _transitionTarget.set(cfg.target.x, cfg.target.y, cfg.target.z),
          cfg.fov,
        );
      },
      getSnapshot: () => {
        const inst = engineInternalRef.current;
        if (!inst) return null;
        const size = new THREE.Vector2();
        inst.renderer.getSize(size);
        let objCount = 0;
        inst.scene.traverse(() => {
          objCount += 1;
        });
        return {
          isSoftwareGl: inst.isSoftwareGl,
          maxTextureSize: inst.renderer.capabilities.maxTextureSize || 0,
          viewportWidth: Math.round(size.x),
          viewportHeight: Math.round(size.y),
          activeObjectCount: objCount,
          resourceGroups: [
            'KATEDRAL_CORE',
            'KATEDRAL_ARCHITECTURE',
            'KATEDRAL_NODES',
            'KATEDRAL_MYSTERIES',
            'DROP_QUEST_LAYER',
            'VTS_BRANDING',
            'LIGHTING',
          ],
          qualityProfile: propsRef.current.qualityProfile,
          fpsTarget: propsRef.current.fpsTarget,
        };
      },
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareWebGL();
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(46, width / height, 0.25, 220);
      camera.layers.enable(0);
      camera.position.set(0, 4.5, 34.5);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minDistance = 4.2;
      controls.maxDistance = 54;
      controls.maxPolarAngle = Math.PI * 0.56;
      controls.target.set(0, 6.4, 0);
      controls.update();

      // Root group for clean GLTF/GLB export preserving exact named hierarchy
      const exportRoot = new THREE.Group();
      exportRoot.name = 'KATEDRAL_WORLD_ROOT';
      scene.add(exportRoot);

      // Build all required scene modules
      const materials = createKatedralMaterials(renderer, isSoftwareGl);
      const lighting = buildLightingRig(scene, renderer, isSoftwareGl);
      const core = buildKatedralCore(materials);
      const architecture = buildKatedralArchitecture(materials, isSoftwareGl);
      const nodes = buildKatedralNodes(materials);
      const mysteries = buildKatedralMysteries(materials);
      const branding = buildVtsBranding(materials);
      const dropQuest = buildDropQuestLayer();
      const director = new CinematicCameraDirector();

      exportRoot.add(core.group);
      exportRoot.add(architecture.group);
      exportRoot.add(nodes.group);
      exportRoot.add(mysteries.group);
      exportRoot.add(branding.group);
      exportRoot.add(dropQuest.group);

      // Subtle cinematic bloom on GPU only (high threshold to avoid childish glare)
      let composer: EffectComposer | null = null;
      let bloomPass: UnrealBloomPass | null = null;
      if (!isSoftwareGl) {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        bloomPass = new UnrealBloomPass(
          new THREE.Vector2(Math.floor(width / 2), Math.floor(height / 2)),
          0.32,
          0.42,
          0.9,
        );
        composer.addPass(bloomPass);
      }

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Smooth scripted camera transition state (canceled on arrival or user drag)
      let transitionActive = false;
      const goalPos = new THREE.Vector3();
      const goalTarget = new THREE.Vector3();
      let goalFov = 46;

      const setCameraTransition = (pos: THREE.Vector3, target: THREE.Vector3, fov = 44) => {
        goalPos.copy(pos);
        goalTarget.copy(target);
        goalFov = fov;
        transitionActive = true;
      };

      const onControlStart = () => {
        transitionActive = false;
        if (propsRef.current.cinemaMode) {
          propsRef.current.onUserCameraTakeover();
        }
      };
      controls.addEventListener('start', onControlStart);

      // Context loss & restore resilience
      const onContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onContextRestored = () => {
        setContextLost(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // Throttled raycasting on layer 1 for DROP QUEST clues
      const raycaster = new THREE.Raycaster();
      raycaster.layers.set(1);
      let hoveredClue: ClueId | null = null;
      let lastRaycastMs = 0;
      let pointerDownX = 0;
      let pointerDownY = 0;

      const updatePointer = (ev: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        _pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        _pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerMove = (ev: PointerEvent) => {
        const now = performance.now();
        if (now - lastRaycastMs < 55) return;
        lastRaycastMs = now;
        if (!propsRef.current.showMarkers) {
          if (hoveredClue !== null) {
            hoveredClue = null;
            renderer.domElement.style.cursor = 'grab';
            eventBus.emit('clue:hovered', { clueId: null });
          }
          return;
        }
        updatePointer(ev);
        raycaster.setFromCamera(_pointer, camera);
        const hits = raycaster.intersectObjects(dropQuest.raycastTargets, false);
        const hitId = hits.length > 0 ? (hits[0].object.userData.clueId as ClueId) : null;
        if (hitId !== hoveredClue) {
          hoveredClue = hitId;
          renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
          eventBus.emit('clue:hovered', { clueId: hitId });
        }
      };

      const onPointerDown = (ev: PointerEvent) => {
        pointerDownX = ev.clientX;
        pointerDownY = ev.clientY;
      };

      const onPointerUp = (ev: PointerEvent) => {
        if (!propsRef.current.showMarkers) return;
        const dist = Math.hypot(ev.clientX - pointerDownX, ev.clientY - pointerDownY);
        if (dist > 6) return; // Ignore drags
        updatePointer(ev);
        raycaster.setFromCamera(_pointer, camera);
        const hits = raycaster.intersectObjects(dropQuest.raycastTargets, false);
        if (hits.length > 0) {
          const id = hits[0].object.userData.clueId as ClueId;
          propsRef.current.onClueSelect(id, 'raycast');
        }
      };

      renderer.domElement.style.cursor = 'grab';
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      // Handle Resize cleanly
      const onResize = () => {
        if (!container) return;
        const w = Math.max(container.clientWidth, 1);
        const h = Math.max(container.clientHeight, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (composer && bloomPass) {
          composer.setSize(w, h);
          bloomPass.resolution.set(Math.floor(w / 2), Math.floor(h / 2));
        }
      };
      window.addEventListener('resize', onResize);

      // Store imperative refs
      engineInternalRef.current = {
        renderer,
        scene,
        camera,
        controls,
        isSoftwareGl,
        exportRoot,
        setCameraTransition,
      };

      // Emit initial ready snapshot
      let initialObjCount = 0;
      scene.traverse(() => {
        initialObjCount += 1;
      });
      const readySnap: SceneRuntimeSnapshot = {
        isSoftwareGl,
        maxTextureSize: renderer.capabilities.maxTextureSize || 0,
        viewportWidth: width,
        viewportHeight: height,
        activeObjectCount: initialObjCount,
        resourceGroups: [
          'KATEDRAL_CORE',
          'KATEDRAL_ARCHITECTURE',
          'KATEDRAL_NODES',
          'KATEDRAL_MYSTERIES',
          'DROP_QUEST_LAYER',
          'VTS_BRANDING',
          'LIGHTING',
        ],
        qualityProfile: propsRef.current.qualityProfile,
        fpsTarget: propsRef.current.fpsTarget,
      };
      eventBus.emit('scene:ready', {
        isSoftwareGl,
        maxTextureSize: readySnap.maxTextureSize,
      });
      propsRef.current.onReady(readySnap);

      // Animation Loop (paced with afterDraw on software WebGL per Three.js skill!)
      let disposed = false;
      let frameId = 0;
      let lastWallTime = performance.now();
      let lastUiEmit = 0;
      let lastActIndex = -1;
      let appliedProfile: QualityProfile = propsRef.current.qualityProfile;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      };

      const tick = () => {
        if (disposed) return;

        const now = performance.now();
        const rawDelta = Math.min((now - lastWallTime) / 1000, 0.12);
        lastWallTime = now;

        const p = propsRef.current;

        // Apply quality profile dynamically without recreating canvas
        if (p.qualityProfile !== appliedProfile) {
          appliedProfile = p.qualityProfile;
          const isMobile = appliedProfile === 'mobile';
          renderer.setPixelRatio(
            isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.25 : 2),
          );
          lighting.setQuality(isMobile);
          architecture.setQuality(isMobile);
          if (bloomPass) {
            bloomPass.enabled = !isMobile;
          }
        }

        // Advance 60-second cinematic timeline when playing
        if (p.isPlaying) {
          timelineSecRef.current += rawDelta;
          if (timelineSecRef.current >= TOTAL_DURATION_SEC) {
            timelineSecRef.current = 0;
          }
        }

        const tSec = timelineSecRef.current;
        const act = getActForTime(tSec);

        if (act.index !== lastActIndex) {
          lastActIndex = act.index;
          eventBus.emit('act:changed', {
            actIndex: act.index,
            actRoman: act.roman,
            title: act.title,
          });
        }

        // Update camera from 60s Director OR smooth preset transition OR OrbitControls
        if (p.cinemaMode) {
          director.sampleInto(tSec, _sample);
          const camDamp = isSoftwareGl ? 14 : 6.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _sample.position.x, camDamp, rawDelta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _sample.position.y, camDamp, rawDelta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _sample.position.z, camDamp, rawDelta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _sample.target.x, camDamp, rawDelta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _sample.target.y, camDamp, rawDelta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _sample.target.z, camDamp, rawDelta);
          if (Math.abs(camera.fov - _sample.fov) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, _sample.fov, 6, rawDelta);
            camera.updateProjectionMatrix();
          }
          controls.update();
        } else if (transitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, goalPos.x, 5.2, rawDelta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, goalPos.y, 5.2, rawDelta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, goalPos.z, 5.2, rawDelta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, goalTarget.x, 5.2, rawDelta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, goalTarget.y, 5.2, rawDelta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, goalTarget.z, 5.2, rawDelta);
          if (Math.abs(camera.fov - goalFov) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, goalFov, 5.2, rawDelta);
            camera.updateProjectionMatrix();
          }
          controls.update();
          if (
            camera.position.distanceTo(goalPos) < 0.08 &&
            controls.target.distanceTo(goalTarget) < 0.08
          ) {
            transitionActive = false;
          }
        } else {
          controls.update();
        }

        // Update animated 3D modules
        const explodeTarget = p.explodeOverride !== null ? p.explodeOverride : act.defaultExplode;
        core.update(tSec, rawDelta, explodeTarget, act.index);
        architecture.update(tSec, act.index);
        nodes.update(tSec, act.index);
        mysteries.update(tSec, act.index);
        lighting.update(tSec, act.index);

        dropQuest.setMarkersVisible(p.showMarkers);
        dropQuest.setHighlight(hoveredClue, p.selectedClue);
        dropQuest.update(tSec, camera.position);

        // Render frame
        if (composer && p.qualityProfile === 'studio' && !isSoftwareGl) {
          composer.render();
        } else {
          renderer.render(scene, camera);
        }

        // Throttle React UI timeline sync (~10 Hz) so HUD stays crisp without per-frame re-renders
        if (now - lastUiEmit > 100) {
          lastUiEmit = now;
          p.onTimelineTick(tSec, act.index);
        }

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      // Snap camera to initial opening frame immediately
      director.sampleInto(timelineSecRef.current, _sample);
      camera.position.copy(_sample.position);
      controls.target.copy(_sample.target);
      camera.fov = _sample.fov;
      camera.updateProjectionMatrix();
      controls.update();

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        window.removeEventListener('resize', onResize);
        controls.removeEventListener('start', onControlStart);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

        core.dispose();
        architecture.dispose();
        nodes.dispose();
        mysteries.dispose();
        branding.dispose();
        dropQuest.dispose();
        lighting.dispose();
        materials.dispose();
        controls.dispose();
        composer?.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        engineInternalRef.current = null;
      };
    }, [eventBus, timelineSecRef]);

    return (
      <div className="relative w-full h-full bg-[#07070c]">
        <div ref={mountRef} className="w-full h-full" />
        {contextLost && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#0a0b0e]/95 text-center p-6">
            <h2 className="font-display text-2xl tracking-wider text-[#f0b429]">
              Contexto WebGL suspendido
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#a49ec2]">
              El navegador liberó temporalmente la superficie 3D. Vuelve a enfocar la ventana o recarga la página para restaurar KATEDRAL.
            </p>
          </div>
        )}
      </div>
    );
  },
);

import * as THREE from 'three';
import { TOTAL_DURATION_SEC } from '../data/cinematicActs';
import { CameraPresetId, Vec3Tuple } from '../types';

export interface CameraKeyframe {
  time: number;
  position: Vec3Tuple;
  target: Vec3Tuple;
  fov: number;
}

export const CINEMATIC_CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // ACT I (0–8s): Approach through dark space & opening obsidian gates
  { time: 0, position: { x: 0, y: 4.5, z: 34.5 }, target: { x: 0, y: 6.6, z: 0 }, fov: 46 },
  { time: 4.5, position: { x: 0.8, y: 5.2, z: 22.8 }, target: { x: 0, y: 6.5, z: 0 }, fov: 44 },
  { time: 8.0, position: { x: 3.4, y: 6.8, z: 14.8 }, target: { x: 0, y: 6.4, z: 0 }, fov: 42 },

  // ACT II (8–18s): Close approach; outer shell opens exposing KAT-01 aperture
  { time: 12.5, position: { x: 7.4, y: 8.2, z: 9.2 }, target: { x: 0.5, y: 6.4, z: 0.2 }, fov: 39 },
  { time: 18.0, position: { x: 9.6, y: 9.6, z: 6.8 }, target: { x: 0, y: 6.4, z: 0 }, fov: 41 },

  // ACT III (18–30s): Grand orbital sweep revealing peripheral capsules & conduits
  { time: 22.5, position: { x: 24.5, y: 12.4, z: 14.2 }, target: { x: 2.0, y: 5.0, z: 0 }, fov: 46 },
  { time: 27.0, position: { x: 18.5, y: 13.8, z: -16.8 }, target: { x: 0, y: 4.8, z: 0 }, fov: 47 },
  { time: 30.0, position: { x: 12.2, y: 10.2, z: -21.2 }, target: { x: 0, y: 4.6, z: -4.0 }, fov: 46 },

  // ACT IV (30–42s): Interior architectural traverse — Diary, Owner Chamber & Audit gaps
  { time: 33.8, position: { x: 17.4, y: 5.4, z: -7.2 }, target: { x: 12.2, y: 3.0, z: -12.2 }, fov: 43 },
  { time: 37.8, position: { x: -4.8, y: 8.4, z: -18.2 }, target: { x: -12.0, y: 2.8, z: -12.0 }, fov: 43 },
  { time: 42.0, position: { x: -14.8, y: 9.4, z: 8.2 }, target: { x: -2.0, y: 6.2, z: 1.5 }, fov: 42 },

  // ACT V (42–53s): Return to core; connections surge; incomplete symbol manifests briefly
  { time: 47.0, position: { x: -4.2, y: 7.4, z: 13.2 }, target: { x: 0, y: 6.4, z: 2.4 }, fov: 41 },
  { time: 53.0, position: { x: 0.4, y: 7.2, z: 14.6 }, target: { x: 0, y: 6.4, z: 0 }, fov: 42 },

  // ACT VI (53–60s): Heroic pull-back framing full suspended KATEDRAL
  { time: 56.8, position: { x: 0, y: 10.4, z: 25.4 }, target: { x: 0, y: 6.6, z: 0 }, fov: 45 },
  { time: 60.0, position: { x: 0, y: 11.8, z: 29.8 }, target: { x: 0, y: 6.8, z: 0 }, fov: 46 },
];

export const CAMERA_PRESETS: Record<
  Exclude<CameraPresetId, 'cinema'>,
  { label: string; position: Vec3Tuple; target: Vec3Tuple; fov: number }
> = {
  overview: {
    label: 'Catedral',
    position: { x: 0, y: 11.8, z: 29.8 },
    target: { x: 0, y: 6.4, z: 0 },
    fov: 46,
  },
  core: {
    label: 'Núcleo',
    position: { x: 8.6, y: 9.0, z: 8.8 },
    target: { x: 0, y: 6.4, z: 0 },
    fov: 40,
  },
  audit: {
    label: 'Auditoría',
    position: { x: -13.2, y: 10.4, z: 11.2 },
    target: { x: -1.8, y: 6.2, z: 1.4 },
    fov: 42,
  },
  owner: {
    label: 'Acceso',
    position: { x: -22.2, y: 7.6, z: -3.6 },
    target: { x: -12.2, y: 2.8, z: -12.2 },
    fov: 42,
  },
  diary: {
    label: 'Diario',
    position: { x: 22.6, y: 7.4, z: -3.8 },
    target: { x: 12.0, y: 3.1, z: -11.8 },
    fov: 42,
  },
  network: {
    label: 'Red',
    position: { x: 25.0, y: 12.6, z: 18.4 },
    target: { x: 7.5, y: 3.6, z: 2.0 },
    fov: 46,
  },
  symbol: {
    label: 'Símbolo',
    position: { x: 0.4, y: 14.8, z: 20.6 },
    target: { x: 0, y: 4.8, z: 0 },
    fov: 44,
  },
};

export interface SampledCameraState {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
}

export class CinematicCameraDirector {
  private posCurve: THREE.CatmullRomCurve3;
  private targetCurve: THREE.CatmullRomCurve3;
  private times: number[];

  constructor() {
    this.times = CINEMATIC_CAMERA_KEYFRAMES.map((k) => k.time);
    this.posCurve = new THREE.CatmullRomCurve3(
      CINEMATIC_CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(k.position.x, k.position.y, k.position.z)),
      false,
      'catmullrom',
      0.35,
    );
    this.targetCurve = new THREE.CatmullRomCurve3(
      CINEMATIC_CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(k.target.x, k.target.y, k.target.z)),
      false,
      'catmullrom',
      0.35,
    );
  }

  sampleInto(timeSec: number, out: SampledCameraState): void {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC, timeSec));
    const n = this.times.length;

    // Map piecewise time segment cleanly to uniform CatmullRom parameter u in [0, 1]
    let segIdx = 0;
    for (let i = 0; i < n - 1; i++) {
      if (clamped >= this.times[i] && clamped <= this.times[i + 1]) {
        segIdx = i;
        break;
      }
    }
    const t0 = this.times[segIdx];
    const t1 = this.times[segIdx + 1];
    const localAlpha = t1 > t0 ? (clamped - t0) / (t1 - t0) : 0;
    const smoothAlpha = THREE.MathUtils.smoothstep(localAlpha, 0, 1);
    const u = (segIdx + smoothAlpha) / (n - 1);

    this.posCurve.getPoint(u, out.position);
    this.targetCurve.getPoint(u, out.target);

    const k0 = CINEMATIC_CAMERA_KEYFRAMES[segIdx];
    const k1 = CINEMATIC_CAMERA_KEYFRAMES[segIdx + 1];
    out.fov = THREE.MathUtils.lerp(k0.fov, k1.fov, smoothAlpha);
  }
}

export function buildSceneConfigExport() {
  return {
    name: 'KATEDRAL — The Sealed World (Production 001)',
    durationSeconds: TOTAL_DURATION_SEC,
    aspectRatio: '16:9',
    targetResolutions: {
      masterOffline: '7680x4320 (8K UHD)',
      studioPreview: '3840x2160 (4K UHD)',
      mobileOptimized: 'DPR capped at 1.5, reduced particles and shadow map 1024',
    },
    frameRatesSupported: [24, 30],
    resourceGroups: [
      'KATEDRAL_CORE',
      'KATEDRAL_ARCHITECTURE',
      'KATEDRAL_NODES',
      'KATEDRAL_MYSTERIES',
      'DROP_QUEST_LAYER',
      'VTS_BRANDING',
      'CINEMATIC_CAMERAS',
      'LIGHTING',
      'EXPORTS',
    ],
    cameraKeyframes: CINEMATIC_CAMERA_KEYFRAMES,
    cameraPresets: CAMERA_PRESETS,
    materials: [
      'obsidianFloor (MeshStandardMaterial · roughness 0.48 · metalness 0.18)',
      'obsidianSlab (MeshStandardMaterial · roughness 0.62 · metalness 0.12)',
      'satinBlackMetal (MeshPhysicalMaterial · metalness 0.88 · roughness 0.34)',
      'brushedGold (MeshPhysicalMaterial · metalness 0.94 · roughness 0.22 · anisotropy 0.72)',
      'smokedGlass (MeshPhysicalMaterial · transmission 0.72 GPU / transparent fallback · ior 1.56)',
      'capsuleGlass (MeshPhysicalMaterial · transmission 0.65 GPU / transparent fallback · ior 1.5)',
    ],
  };
}

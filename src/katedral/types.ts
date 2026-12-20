export type ProvenanceCategory = 'A' | 'B' | 'C' | 'D';

export type ClueId = 'KAT-01' | 'KAT-02' | 'KAT-03' | 'KAT-04' | 'KAT-05' | 'KAT-06';

export type QualityProfile = 'studio' | 'mobile';

export type CameraPresetId =
  | 'cinema'
  | 'overview'
  | 'core'
  | 'audit'
  | 'owner'
  | 'diary'
  | 'network'
  | 'symbol';

export type CoreLayerMode = 'assembled' | 'breathing' | 'exploded';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface DropQuestClue {
  id: ClueId;
  shortLabel: string;
  title: string;
  resourceGroup: string;
  narrativeStatus: 'sellado' | 'fragmentado' | 'restringido' | 'incompleto' | 'inactivo' | 'reservado';
  provenance: ProvenanceCategory;
  disclaimer: string;
  architecturalLocation: string;
  observableHint: string;
  futureHooks: string[];
  anchor: Vec3Tuple;
  cameraPosition: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  accentHex: string;
  /** Always false in Production 001 — solutions are intentionally undefined. */
  solutionDefined: false;
}

export interface DropQuestDiscoveryEntry {
  clueId: ClueId;
  observedAt: string;
  source: 'raycast' | 'camera' | 'manual';
  note: string;
}

export interface DropQuestEventMap {
  'clue:hovered': { clueId: ClueId | null };
  'clue:selected': { clueId: ClueId; source: 'raycast' | 'camera' | 'manual' };
  'clue:observed': DropQuestDiscoveryEntry;
  'act:changed': { actIndex: number; actRoman: string; title: string };
  'core:explodedChanged': { value: number };
  'scene:ready': { isSoftwareGl: boolean; maxTextureSize: number };
}

export interface CinematicAct {
  index: number;
  roman: string;
  title: string;
  startSec: number;
  endSec: number;
  description: string;
  defaultExplode: number;
}

export interface ProvenanceItem {
  id: string;
  category: ProvenanceCategory;
  label: string;
  detail: string;
  source: string;
}

export interface NodeCapsuleSpec {
  id: string;
  label: string;
  angleDeg: number;
  radius: number;
  active: boolean;
  connectedToCore: boolean;
  provenance: ProvenanceCategory;
  accentHex: string;
  note: string;
}

export interface ExportCaptureResult {
  requestedLabel: string;
  requestedWidth: number;
  requestedHeight: number;
  actualWidth: number;
  actualHeight: number;
  wasCapped: boolean;
  reason?: string;
  timestamp: string;
}

export interface SceneRuntimeSnapshot {
  isSoftwareGl: boolean;
  maxTextureSize: number;
  viewportWidth: number;
  viewportHeight: number;
  activeObjectCount: number;
  resourceGroups: string[];
  qualityProfile: QualityProfile;
  fpsTarget: 24 | 30;
}

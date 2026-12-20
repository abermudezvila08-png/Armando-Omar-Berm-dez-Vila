import * as THREE from 'three';
import { DROP_QUEST_CLUES } from '../data/dropQuestData';
import { ClueId } from '../types';

export interface DropQuestLayerHandles {
  group: THREE.Group;
  raycastTargets: THREE.Object3D[];
  setHighlight: (hoveredId: ClueId | null, selectedId: ClueId | null) => void;
  setMarkersVisible: (visible: boolean) => void;
  update: (timeSec: number, cameraPos: THREE.Vector3) => void;
  dispose: () => void;
}

export function buildDropQuestLayer(): DropQuestLayerHandles {
  const group = new THREE.Group();
  group.name = 'DROP_QUEST_LAYER';

  const raycastTargets: THREE.Object3D[] = [];
  const visuals = new Map<ClueId, { ring: THREE.Mesh; inner: THREE.Mesh; accent: THREE.Color }>();
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const hitGeo = new THREE.SphereGeometry(1.55, 12, 12);
  const ringGeo = new THREE.RingGeometry(0.46, 0.56, 32);
  const innerGeo = new THREE.CircleGeometry(0.14, 16);
  disposableGeos.push(hitGeo, ringGeo, innerGeo);

  const hitMat = new THREE.MeshBasicMaterial({
    visible: false,
  });
  disposableMats.push(hitMat);

  let hovered: ClueId | null = null;
  let selected: ClueId | null = null;

  DROP_QUEST_CLUES.forEach((clue) => {
    const anchorGroup = new THREE.Group();
    anchorGroup.name = `DROP_QUEST_ANCHOR_${clue.id}`;
    anchorGroup.position.set(clue.anchor.x, clue.anchor.y, clue.anchor.z);

    // Simplified invisible hit proxy on layer 1 for high-performance raycasting
    const hitProxy = new THREE.Mesh(hitGeo, hitMat);
    hitProxy.name = `DROP_QUEST_HIT_${clue.id}`;
    hitProxy.userData.clueId = clue.id;
    hitProxy.layers.set(1);
    anchorGroup.add(hitProxy);
    raycastTargets.push(hitProxy);

    const accent = new THREE.Color(clue.accentHex);
    const ringMat = new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
    });
    disposableMats.push(ringMat, innerMat);

    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.renderOrder = 20;
    const inner = new THREE.Mesh(innerGeo, innerMat);
    inner.renderOrder = 21;

    anchorGroup.add(ring);
    anchorGroup.add(inner);

    visuals.set(clue.id, { ring, inner, accent });
    group.add(anchorGroup);
  });

  const setHighlight = (hoveredId: ClueId | null, selectedId: ClueId | null) => {
    hovered = hoveredId;
    selected = selectedId;
  };

  const setMarkersVisible = (visible: boolean) => {
    visuals.forEach(({ ring, inner }) => {
      ring.visible = visible;
      inner.visible = visible;
    });
  };

  const update = (_timeSec: number, cameraPos: THREE.Vector3) => {
    visuals.forEach(({ ring, inner }, id) => {
      const isSelected = id === selected;
      const isHovered = id === hovered;
      const ringMat = ring.material as THREE.MeshBasicMaterial;
      const innerMat = inner.material as THREE.MeshBasicMaterial;

      ring.lookAt(cameraPos);
      inner.lookAt(cameraPos);

      const targetScale = isSelected ? 1.48 : isHovered ? 1.25 : 0.92;
      ring.scale.lerp(_scaleVec.set(targetScale, targetScale, targetScale), 0.14);
      ringMat.opacity = isSelected ? 0.98 : isHovered ? 0.85 : 0.44;
      innerMat.opacity = isSelected ? 1.0 : isHovered ? 0.92 : 0.65;
    });
  };

  const dispose = () => {
    disposableGeos.forEach((g) => g.dispose());
    disposableMats.forEach((m) => m.dispose());
  };

  return { group, raycastTargets, setHighlight, setMarkersVisible, update, dispose };
}

const _scaleVec = new THREE.Vector3();

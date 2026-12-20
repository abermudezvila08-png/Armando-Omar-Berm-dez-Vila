import * as THREE from 'three';
import { KatedralMaterialLibrary } from './materials';

export interface BrandingHandles {
  group: THREE.Group;
  dispose: () => void;
}

export function buildVtsBranding(materials: KatedralMaterialLibrary): BrandingHandles {
  const group = new THREE.Group();
  group.name = 'VTS_BRANDING';

  const disposableGeos: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };

  // Floor inlaid VTS chevron seal pointing north toward the axis
  const shape = new THREE.Shape();
  shape.moveTo(-2.1, 1.35);
  shape.lineTo(0, -2.05);
  shape.lineTo(2.1, 1.35);
  shape.lineTo(1.55, 1.35);
  shape.lineTo(0, -1.15);
  shape.lineTo(-1.55, 1.35);
  shape.closePath();

  const floorEmblemGeo = trackGeo(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.02,
      bevelSegments: 2,
    }),
  );
  const floorEmblem = new THREE.Mesh(floorEmblemGeo, materials.brushedGold);
  floorEmblem.rotation.x = -Math.PI / 2;
  floorEmblem.position.set(0, 0.51, 2.2);
  floorEmblem.name = 'VTS_FLOOR_EMBLEM';
  group.add(floorEmblem);

  // Subtle vertical monogram plaque mounted above the entrance portal lintel
  const plaqueGeo = trackGeo(new THREE.BoxGeometry(3.8, 0.14, 0.18));
  const barTop = new THREE.Mesh(plaqueGeo, materials.brushedGold);
  barTop.position.set(0, 12.25, 23.5);
  barTop.name = 'VTS_PORTAL_CREST';
  group.add(barTop);

  const crestVShape = new THREE.Shape();
  crestVShape.moveTo(-0.7, 0.45);
  crestVShape.lineTo(0, -0.55);
  crestVShape.lineTo(0.7, 0.45);
  crestVShape.lineTo(0.45, 0.45);
  crestVShape.lineTo(0, -0.2);
  crestVShape.lineTo(-0.45, 0.45);
  crestVShape.closePath();

  const crestGeo = trackGeo(
    new THREE.ExtrudeGeometry(crestVShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    }),
  );
  crestGeo.center();
  const crestMesh = new THREE.Mesh(crestGeo, materials.warmGoldEmissive);
  crestMesh.position.set(0, 13.0, 23.5);
  crestMesh.name = 'VTS_PORTAL_CHEVRON';
  group.add(crestMesh);

  const dispose = () => {
    disposableGeos.forEach((g) => g.dispose());
  };

  return { group, dispose };
}

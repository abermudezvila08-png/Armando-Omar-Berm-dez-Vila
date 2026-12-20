import * as THREE from 'three';
import { NODE_CAPSULE_SPECS } from '../data/dropQuestData';
import { KatedralMaterialLibrary } from './materials';

export interface NodesHandles {
  group: THREE.Group;
  update: (timeSec: number, actIndex: number) => void;
  dispose: () => void;
}

export function buildKatedralNodes(materials: KatedralMaterialLibrary): NodesHandles {
  const group = new THREE.Group();
  group.name = 'KATEDRAL_NODES';

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const activeArtifacts: THREE.Object3D[] = [];
  const activeConduitMats: THREE.MeshStandardMaterial[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };

  // Shared multi-part geometry for peripheral pods
  const basePlinthGeo = trackGeo(new THREE.CylinderGeometry(1.55, 1.85, 0.42, 24));
  const collarGeo = trackGeo(new THREE.TorusGeometry(1.42, 0.08, 12, 36));
  const domeGeo = trackGeo(new THREE.CylinderGeometry(1.32, 1.32, 3.2, 28, 1, true));
  const capGeo = trackGeo(new THREE.CylinderGeometry(0.95, 1.38, 0.34, 24));
  const artifactGeo = trackGeo(new THREE.OctahedronGeometry(0.46, 0));

  NODE_CAPSULE_SPECS.forEach((spec) => {
    const rad = THREE.MathUtils.degToRad(spec.angleDeg);
    const x = Math.cos(rad) * spec.radius;
    const z = Math.sin(rad) * spec.radius;

    const pod = new THREE.Group();
    pod.name = spec.id;
    pod.position.set(x, 0, z);
    pod.lookAt(0, 0, 0);

    if (spec.id === 'NODE-EXPANSION') {
      // Deliberately empty bay marked only with subtle architectural floor footprint
      const footprint = new THREE.Mesh(
        trackGeo(new THREE.RingGeometry(1.3, 1.52, 32)),
        materials.brushedGold,
      );
      footprint.rotation.x = -Math.PI / 2;
      footprint.position.y = 0.05;
      footprint.name = 'EXPANSION_BAY_FOOTPRINT';
      pod.add(footprint);

      // Stub conduit disappearing outward into darkness (KAT-05)
      const stubCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(0, 0.14, -4.5),
        new THREE.Vector3(0, -0.45, -8.5),
      ]);
      const stubMat = new THREE.MeshStandardMaterial({
        color: 0x37c8e0,
        emissive: 0x1e6070,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.32,
      });
      disposableMats.push(stubMat);
      const stub = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(stubCurve, 14, 0.045, 6, false)), stubMat);
      pod.add(stub);

      group.add(pod);
      return;
    }

    // Grounded plinth base resting cleanly at y = 0
    const plinth = new THREE.Mesh(basePlinthGeo, materials.obsidianSlab);
    plinth.position.y = 0.21;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    pod.add(plinth);

    const lowerCollar = new THREE.Mesh(
      collarGeo,
      spec.active ? materials.brushedGold : materials.satinBlackMetal,
    );
    lowerCollar.rotation.x = Math.PI / 2;
    lowerCollar.position.y = 0.44;
    pod.add(lowerCollar);

    // Translucent smoked-glass capsule housing
    const dome = new THREE.Mesh(domeGeo, materials.capsuleGlass);
    dome.position.y = 2.04;
    dome.renderOrder = 2;
    pod.add(dome);

    const cap = new THREE.Mesh(capGeo, materials.satinBlackMetal);
    cap.position.y = 3.81;
    pod.add(cap);

    // Vertical structural struts framing the capsule
    const strutGeo = trackGeo(new THREE.BoxGeometry(0.11, 3.28, 0.11));
    for (let s = 0; s < 3; s++) {
      const sa = (s / 3) * Math.PI * 2;
      const strut = new THREE.Mesh(strutGeo, materials.satinBlackMetal);
      strut.position.set(Math.cos(sa) * 1.38, 2.04, Math.sin(sa) * 1.38);
      pod.add(strut);
    }

    // Internal geometric artifact (active glowing vs dormant dark matte)
    const accent = new THREE.Color(spec.accentHex);
    const artMat = new THREE.MeshStandardMaterial({
      color: spec.active ? accent : 0x221f2e,
      emissive: spec.active ? accent : 0x000000,
      emissiveIntensity: spec.active ? 1.15 : 0,
      roughness: spec.active ? 0.22 : 0.72,
      metalness: spec.active ? 0.55 : 0.25,
    });
    disposableMats.push(artMat);
    const artifact = new THREE.Mesh(artifactGeo, artMat);
    artifact.position.y = 2.05;
    artifact.name = `${spec.id}_ARTIFACT`;
    pod.add(artifact);
    if (spec.active) {
      activeArtifacts.push(artifact);
    }

    // Subtle rim indicator ring
    const ringMat = new THREE.MeshStandardMaterial({
      color: spec.active ? accent : 0x2f2a40,
      emissive: spec.active ? accent : 0x000000,
      emissiveIntensity: spec.active ? 0.85 : 0,
      roughness: 0.3,
    });
    disposableMats.push(ringMat);
    const upperRing = new THREE.Mesh(collarGeo, ringMat);
    upperRing.rotation.x = Math.PI / 2;
    upperRing.position.y = 3.64;
    pod.add(upperRing);

    group.add(pod);

    // Connection filaments: active nodes reach core; dormant nodes terminate in darkness (KAT-05)
    if (spec.connectedToCore) {
      const start = new THREE.Vector3(x, 3.85, z);
      const mid = new THREE.Vector3(x * 0.52, 7.6 + (spec.angleDeg % 90 === 0 ? 1.2 : 0.2), z * 0.52);
      const end = new THREE.Vector3(
        Math.cos(rad) * 3.7,
        6.4,
        Math.sin(rad) * 3.7,
      );
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const condMat = new THREE.MeshStandardMaterial({
        color: spec.accentHex === '#f0b429' ? 0xf0b429 : 0x37c8e0,
        emissive: spec.accentHex === '#f0b429' ? 0xf0b429 : 0x37c8e0,
        emissiveIntensity: 0.72,
        transparent: true,
        opacity: 0.58,
      });
      disposableMats.push(condMat);
      activeConduitMats.push(condMat);

      const conduit = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(curve, 28, 0.036, 6, false)),
        condMat,
      );
      conduit.name = `CONDUIT_ACTIVE_${spec.id}`;
      group.add(conduit);
    } else {
      // Interrupted line disappearing outward into darkness
      const outDir = new THREE.Vector3(Math.cos(rad), 0, Math.sin(rad));
      const p0 = new THREE.Vector3(x, 3.6, z);
      const p1 = p0.clone().addScaledVector(outDir, 3.4).add(new THREE.Vector3(0, 1.3, 0));
      const p2 = p0.clone().addScaledVector(outDir, 7.2).add(new THREE.Vector3(0, 0.2, 0));
      const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
      const darkCondMat = new THREE.MeshStandardMaterial({
        color: 0x37c8e0,
        emissive: 0x163f4c,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.24,
      });
      disposableMats.push(darkCondMat);
      const conduit = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(curve, 16, 0.028, 6, false)),
        darkCondMat,
      );
      conduit.name = `CONDUIT_DORMANT_${spec.id}`;
      group.add(conduit);
    }
  });

  const update = (timeSec: number, actIndex: number) => {
    activeArtifacts.forEach((art, idx) => {
      art.rotation.y = timeSec * 0.45 + idx;
      art.position.y = 2.05 + Math.sin(timeSec * 1.4 + idx * 1.2) * 0.12;
    });

    const surge = actIndex === 2 ? 0.95 : actIndex === 4 ? 1.45 : 0.65;
    const pulse = 0.22 * Math.sin(timeSec * 1.6);
    activeConduitMats.forEach((mat) => {
      mat.emissiveIntensity = surge + pulse;
      mat.opacity = actIndex === 4 ? 0.85 : 0.52;
    });
  };

  const dispose = () => {
    disposableGeos.forEach((g) => g.dispose());
    disposableMats.forEach((m) => m.dispose());
  };

  return { group, update, dispose };
}

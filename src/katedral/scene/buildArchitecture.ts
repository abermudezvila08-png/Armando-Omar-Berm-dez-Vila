import * as THREE from 'three';
import { KatedralMaterialLibrary } from './materials';

export interface ArchitectureHandles {
  group: THREE.Group;
  portalLeft: THREE.Group;
  portalRight: THREE.Group;
  update: (timeSec: number, actIndex: number) => void;
  setQuality: (isMobile: boolean) => void;
  dispose: () => void;
}

export function buildKatedralArchitecture(
  materials: KatedralMaterialLibrary,
  isSoftwareGl: boolean,
): ArchitectureHandles {
  const group = new THREE.Group();
  group.name = 'KATEDRAL_ARCHITECTURE';

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };

  // --- 1. Monumental Abyss Floor & Stepped Central Circular Dais ---
  const vastFloor = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(96, 64)),
    materials.darkVoidMetal,
  );
  vastFloor.rotation.x = -Math.PI / 2;
  vastFloor.position.y = -0.35;
  vastFloor.receiveShadow = true;
  vastFloor.name = 'ARCH_ABYSS_BASE';
  group.add(vastFloor);

  // Outer foundation plinth resting cleanly at y = 0
  const daisOuter = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(14.5, 16.0, 0.36, 48)),
    materials.obsidianFloor,
  );
  daisOuter.position.y = -0.18;
  daisOuter.receiveShadow = true;
  daisOuter.name = 'ARCH_CENTRAL_DAIS_OUTER';
  group.add(daisOuter);

  const daisMid = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(10.6, 11.4, 0.28, 48)),
    materials.obsidianSlab,
  );
  daisMid.position.y = 0.14;
  daisMid.receiveShadow = true;
  daisMid.name = 'ARCH_CENTRAL_DAIS_MID';
  group.add(daisMid);

  const daisInner = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(5.6, 6.1, 0.22, 48)),
    materials.satinBlackMetal,
  );
  daisInner.position.y = 0.39;
  daisInner.receiveShadow = true;
  daisInner.name = 'ARCH_CENTRAL_DAIS_INNER';
  group.add(daisInner);

  // Recessed floor energy rings (offset >= 0.03 above slab faces to avoid Z-fighting)
  const daisGoldRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(10.55, 0.06, 10, 96)),
    materials.brushedGold,
  );
  daisGoldRing.rotation.x = Math.PI / 2;
  daisGoldRing.position.y = 0.3;
  group.add(daisGoldRing);

  const corePedestalWell = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(4.1, 0.08, 12, 72)),
    materials.warmGoldEmissive,
  );
  corePedestalWell.rotation.x = Math.PI / 2;
  corePedestalWell.position.y = 0.52;
  group.add(corePedestalWell);

  // Calibration grid decal on outer dais (polygonOffset enabled)
  const floorGrid = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(14.2, 64)),
    materials.floorInlayGrid,
  );
  floorGrid.rotation.x = -Math.PI / 2;
  floorGrid.position.y = 0.04;
  floorGrid.name = 'ARCH_FLOOR_CALIBRATION_GRID';
  group.add(floorGrid);

  // Soft radial contact shadow directly beneath suspended core
  const coreShadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(11.8, 11.8)),
    materials.contactShadow,
  );
  coreShadow.rotation.x = -Math.PI / 2;
  coreShadow.position.y = 0.53;
  coreShadow.renderOrder = 1;
  coreShadow.name = 'ARCH_CORE_CONTACT_SHADOW';
  group.add(coreShadow);

  // --- 2. Outer Observation Ring Walkways (open gaps reserved for expansion) ---
  const ringWalkway = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(17.2, 21.8, 64, 1)),
    materials.obsidianFloor,
  );
  ringWalkway.rotation.x = -Math.PI / 2;
  ringWalkway.position.y = 0.0;
  ringWalkway.receiveShadow = true;
  ringWalkway.name = 'ARCH_ORBITAL_GALLERY_WALKWAY';
  group.add(ringWalkway);

  const outerRimCurb = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(21.8, 0.18, 10, 96)),
    materials.satinBlackMetal,
  );
  outerRimCurb.rotation.x = Math.PI / 2;
  outerRimCurb.position.y = 0.12;
  group.add(outerRimCurb);

  const innerRimCurb = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(17.2, 0.12, 10, 96)),
    materials.brushedGold,
  );
  innerRimCurb.rotation.x = Math.PI / 2;
  innerRimCurb.position.y = 0.08;
  group.add(innerRimCurb);

  // --- 3. Four Radial Suspended Bridges connecting dais to outer gallery ---
  const bridgeAngles = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
  bridgeAngles.forEach((angle, idx) => {
    const bridge = new THREE.Group();
    bridge.name = `ARCH_BRIDGE_${idx + 1}`;
    bridge.rotation.y = angle;

    const deck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.24, 6.2)),
      materials.obsidianSlab,
    );
    deck.position.set(0, -0.02, 14.3);
    deck.receiveShadow = true;
    deck.castShadow = true;
    bridge.add(deck);

    const railL = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.12, 0.72, 6.0)),
      materials.satinBlackMetal,
    );
    railL.position.set(-1.26, 0.42, 14.3);
    bridge.add(railL);

    const railR = railL.clone();
    railR.position.x = 1.26;
    bridge.add(railR);

    const trimL = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.05, 0.05, 5.8)),
      materials.warmGoldEmissive,
    );
    trimL.position.set(-1.24, 0.8, 14.3);
    bridge.add(trimL);

    const trimR = trimL.clone();
    trimR.position.x = 1.24;
    bridge.add(trimR);

    group.add(bridge);
  });

  // --- 4. Eight Monumental Fluted Columns & Soaring Vault Ribs ---
  const columnCount = 8;
  const colRadius = 16.4;
  const colHeight = 16.2;

  const plinthGeo = trackGeo(new THREE.BoxGeometry(2.4, 1.1, 2.4));
  const shaftGeo = trackGeo(new THREE.BoxGeometry(1.18, colHeight, 1.38));
  const finGeo = trackGeo(new THREE.BoxGeometry(0.26, colHeight - 1.2, 2.05));
  const capitalGeo = trackGeo(new THREE.BoxGeometry(2.05, 0.85, 2.4));
  const stripGeo = trackGeo(new THREE.BoxGeometry(0.09, colHeight - 3.0, 0.09));

  for (let i = 0; i < columnCount; i++) {
    const angle = (i / columnCount) * Math.PI * 2 + Math.PI / 8;
    const colGroup = new THREE.Group();
    colGroup.name = `ARCH_COLUMN_${i + 1}`;
    colGroup.position.set(Math.cos(angle) * colRadius, 0, Math.sin(angle) * colRadius);
    colGroup.lookAt(0, 0, 0);

    // Stepped base resting flush at y = 0
    const plinth = new THREE.Mesh(plinthGeo, materials.obsidianSlab);
    plinth.position.y = 0.55;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    colGroup.add(plinth);

    const shaft = new THREE.Mesh(shaftGeo, materials.satinBlackMetal);
    shaft.position.y = 1.1 + colHeight * 0.5;
    shaft.castShadow = true;
    colGroup.add(shaft);

    const fin = new THREE.Mesh(finGeo, materials.obsidianSlab);
    fin.position.set(0, 1.1 + colHeight * 0.5, 0.35);
    colGroup.add(fin);

    const capital = new THREE.Mesh(capitalGeo, materials.brushedGold);
    capital.position.y = 1.1 + colHeight + 0.35;
    colGroup.add(capital);

    // Subtle recessed vertical light slit alternating deep purple and warm amber
    const stripMat = i % 2 === 0 ? materials.warmGoldEmissive : materials.deepPurpleEmissive;
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(0, 1.4 + colHeight * 0.5, 1.36);
    colGroup.add(strip);

    group.add(colGroup);

    // Flying curved cathedral vault rib arching from column capital to high oculus
    const p0 = new THREE.Vector3(Math.cos(angle) * colRadius, colHeight + 1.2, Math.sin(angle) * colRadius);
    const p1 = new THREE.Vector3(
      Math.cos(angle) * (colRadius * 0.72),
      colHeight + 7.2,
      Math.sin(angle) * (colRadius * 0.72),
    );
    const p2 = new THREE.Vector3(Math.cos(angle) * 6.2, colHeight + 10.6, Math.sin(angle) * 6.2);
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
    const ribGeo = trackGeo(new THREE.TubeGeometry(curve, 24, 0.34, 8, false));
    const rib = new THREE.Mesh(ribGeo, materials.satinBlackMetal);
    rib.castShadow = !isSoftwareGl;
    rib.name = `ARCH_VAULT_RIB_${i + 1}`;
    group.add(rib);

    // Fine gold edge rib along underside
    const goldCurve = new THREE.CatmullRomCurve3([
      p0.clone().add(new THREE.Vector3(0, -0.36, 0)),
      p1.clone().add(new THREE.Vector3(0, -0.36, 0)),
      p2.clone().add(new THREE.Vector3(0, -0.36, 0)),
    ]);
    const goldRibGeo = trackGeo(new THREE.TubeGeometry(goldCurve, 20, 0.055, 6, false));
    const goldRib = new THREE.Mesh(goldRibGeo, materials.brushedGold);
    group.add(goldRib);
  }

  // --- 5. Upper Oculus Ring & Suspended Orbital Structural Rings ---
  const oculusGroup = new THREE.Group();
  oculusGroup.name = 'ARCH_OCULUS_CROWN';
  const oculusRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(6.2, 0.42, 16, 72)),
    materials.satinBlackMetal,
  );
  oculusRing.rotation.x = Math.PI / 2;
  oculusRing.position.y = colHeight + 10.6;
  oculusGroup.add(oculusRing);

  const oculusGold = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(5.85, 0.08, 10, 72)),
    materials.warmGoldEmissive,
  );
  oculusGold.rotation.x = Math.PI / 2;
  oculusGold.position.y = colHeight + 10.3;
  oculusGroup.add(oculusGold);
  group.add(oculusGroup);

  const orbitalRingLow = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(24.5, 0.22, 12, 112)),
    materials.satinBlackMetal,
  );
  orbitalRingLow.rotation.x = Math.PI / 2;
  orbitalRingLow.position.y = 9.2;
  orbitalRingLow.name = 'ARCH_ORBITAL_RING_MID';
  group.add(orbitalRingLow);

  const orbitalRingHigh = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(28.5, 0.16, 12, 112)),
    materials.brushedGold,
  );
  orbitalRingHigh.rotation.x = Math.PI / 2;
  orbitalRingHigh.rotation.y = 0.06;
  orbitalRingHigh.position.y = 14.8;
  orbitalRingHigh.name = 'ARCH_ORBITAL_RING_UPPER';
  group.add(orbitalRingHigh);

  // --- 6. Monumental Slatted Obsidian Entrance Gates (inspired by #puertas on katedral.onrender.com) ---
  const portalGroup = new THREE.Group();
  portalGroup.name = 'ARCH_ENTRANCE_PORTAL_PUERTAS';
  portalGroup.position.set(0, 0, 23.5);

  const frameLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.1, 11.2, 1.5)),
    materials.satinBlackMetal,
  );
  frameLeft.position.set(-4.6, 5.6, 0);
  portalGroup.add(frameLeft);

  const frameRight = frameLeft.clone();
  frameRight.position.x = 4.6;
  portalGroup.add(frameRight);

  const lintel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(10.6, 0.95, 1.65)),
    materials.brushedGold,
  );
  lintel.position.set(0, 11.4, 0);
  portalGroup.add(lintel);

  const doorGeo = trackGeo(new THREE.BoxGeometry(3.8, 10.6, 0.36));
  const portalLeft = new THREE.Group();
  portalLeft.name = 'PORTAL_DOOR_LEFT';
  const doorLMesh = new THREE.Mesh(doorGeo, materials.ownerDoorSlats);
  doorLMesh.position.set(-1.95, 5.3, 0);
  portalLeft.add(doorLMesh);
  portalGroup.add(portalLeft);

  const portalRight = new THREE.Group();
  portalRight.name = 'PORTAL_DOOR_RIGHT';
  const doorRMesh = new THREE.Mesh(doorGeo, materials.ownerDoorSlats);
  doorRMesh.position.set(1.95, 5.3, 0);
  portalRight.add(doorRMesh);
  portalGroup.add(portalRight);

  group.add(portalGroup);

  // --- 7. Deep Spatial Floating Dust Motes (Points, frustumCulled=false) ---
  const dustCount = 560;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 8 + Math.random() * 44;
    const theta = Math.random() * Math.PI * 2;
    dustPos[i * 3] = Math.cos(theta) * r;
    dustPos[i * 3 + 1] = 0.8 + Math.random() * 28;
    dustPos[i * 3 + 2] = Math.sin(theta) * r;
  }
  const dustGeo = trackGeo(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xd9c28a,
    size: 0.14,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    sizeAttenuation: true,
  });
  disposableMats.push(dustMat);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.name = 'ARCH_ATMOSPHERIC_PARTICLES';
  dustPoints.frustumCulled = false;
  group.add(dustPoints);

  const setQuality = (isMobile: boolean) => {
    dustGeo.setDrawRange(0, isMobile ? 220 : dustCount);
  };

  const update = (timeSec: number, actIndex: number) => {
    // Slow majestic rotation of upper orbital ring and atmospheric dust
    orbitalRingHigh.rotation.z = timeSec * 0.015;
    dustPoints.rotation.y = timeSec * 0.008;

    // Act I opens the monumental #puertas doors symmetrically; subsequent acts leave them wide open
    const doorOpenProgress =
      actIndex === 0 ? THREE.MathUtils.smoothstep(timeSec, 0.3, 5.2) : 1.0;
    portalLeft.position.x = -doorOpenProgress * 4.4;
    portalRight.position.x = doorOpenProgress * 4.4;
  };

  const dispose = () => {
    disposableGeos.forEach((g) => g.dispose());
    disposableMats.forEach((m) => m.dispose());
  };

  return { group, portalLeft, portalRight, update, setQuality, dispose };
}

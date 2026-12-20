import * as THREE from 'three';
import { KatedralMaterialLibrary } from './materials';

export interface MysteriesHandles {
  group: THREE.Group;
  update: (timeSec: number, actIndex: number) => void;
  dispose: () => void;
}

export function buildKatedralMysteries(materials: KatedralMaterialLibrary): MysteriesHandles {
  const group = new THREE.Group();
  group.name = 'KATEDRAL_MYSTERIES';

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };

  // --- KAT-02: Chained Audit Ring (24 blocks: sequential gold, 3 broken dark gaps, 2 offset) ---
  const auditGroup = new THREE.Group();
  auditGroup.name = 'KAT_02_AUDIT_CHAIN_RING';
  auditGroup.position.set(0, 6.4, 0);
  auditGroup.rotation.x = 0.11;
  auditGroup.rotation.z = -0.07;

  const blockGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.26, 0.34));
  const inlayGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.06, 0.36));
  const auditCount = 24;
  const auditRadius = 6.2;

  for (let i = 0; i < auditCount; i++) {
    const a = (i / auditCount) * Math.PI * 2;
    const isBroken = i === 4 || i === 11 || i === 19;
    const isOffset = i === 5 || i === 12;

    const link = new THREE.Group();
    link.name = `KAT02_BLOCK_${i + 1}`;
    const r = auditRadius + (isOffset ? 0.42 : 0);
    const yOff = isOffset ? 0.36 : isBroken ? -0.28 : 0;
    link.position.set(Math.cos(a) * r, yOff, Math.sin(a) * r);
    link.lookAt(0, yOff, 0);

    const body = new THREE.Mesh(blockGeo, isBroken ? materials.darkVoidMetal : materials.satinBlackMetal);
    link.add(body);

    const inlayMat = isBroken
      ? materials.darkVoidMetal
      : isOffset
        ? materials.deepPurpleEmissive
        : materials.warmGoldEmissive;
    const inlay = new THREE.Mesh(inlayGeo, inlayMat);
    link.add(inlay);

    auditGroup.add(link);
  }
  group.add(auditGroup);

  // --- KAT-03: Owner Access Chamber (NW Quadrant — distinct obsidian monolith, NO credentials) ---
  const ownerGroup = new THREE.Group();
  ownerGroup.name = 'KAT_03_OWNER_ACCESS_CHAMBER';
  ownerGroup.position.set(-12.6, 0, -12.6);
  ownerGroup.lookAt(0, 0, 0);

  const ownerBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.8, 0.9, 4.6)),
    materials.obsidianSlab,
  );
  ownerBase.position.y = 0.45;
  ownerBase.receiveShadow = true;
  ownerBase.castShadow = true;
  ownerGroup.add(ownerBase);

  const chamberBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.8, 5.6, 3.2)),
    materials.satinBlackMetal,
  );
  chamberBody.position.set(0, 3.7, -0.4);
  chamberBody.castShadow = true;
  ownerGroup.add(chamberBody);

  // Recessed slatted obsidian door with brushed gold portal threshold
  const ownerPortalFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.2, 4.2, 0.25)),
    materials.brushedGold,
  );
  ownerPortalFrame.position.set(0, 3.0, 1.24);
  ownerGroup.add(ownerPortalFrame);

  const ownerDoor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.75, 3.85, 0.28)),
    materials.ownerDoorSlats,
  );
  ownerDoor.position.set(0, 2.95, 1.26);
  ownerGroup.add(ownerDoor);

  // Distinct violet threshold line signifying restricted narrative access (never fake login UI)
  const thresholdGlow = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2, 0.08, 0.14)),
    materials.deepPurpleEmissive,
  );
  thresholdGlow.position.set(0, 0.94, 1.6);
  ownerGroup.add(thresholdGlow);

  // Silent unlit lock plinth in front of the chamber
  const plinthStand = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.68, 1.25, 0.68)),
    materials.satinBlackMetal,
  );
  plinthStand.position.set(0, 1.52, 2.15);
  ownerGroup.add(plinthStand);

  const plinthCap = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.24, 0)),
    materials.darkVoidMetal,
  );
  plinthCap.position.set(0, 2.45, 2.15);
  ownerGroup.add(plinthCap);
  group.add(ownerGroup);

  // --- KAT-04: Memory & Diary Chamber (NE Quadrant — 7 suspended translucent glass slabs) ---
  const diaryGroup = new THREE.Group();
  diaryGroup.name = 'KAT_04_MEMORY_DIARY_CHAMBER';
  diaryGroup.position.set(12.6, 0, -12.4);
  diaryGroup.lookAt(0, 0, 0);

  const diaryBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.2, 0.72, 4.2)),
    materials.obsidianSlab,
  );
  diaryBase.position.y = 0.36;
  diaryBase.receiveShadow = true;
  diaryGroup.add(diaryBase);

  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.3, 0.72, -1.2),
    new THREE.Vector3(-2.6, 5.2, -1.2),
    new THREE.Vector3(0, 6.4, -1.2),
    new THREE.Vector3(2.6, 5.2, -1.2),
    new THREE.Vector3(3.3, 0.72, -1.2),
  ]);
  const diaryArch = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(archCurve, 28, 0.22, 8, false)),
    materials.brushedGold,
  );
  diaryGroup.add(diaryArch);

  const slabGeo = trackGeo(new THREE.PlaneGeometry(0.76, 1.65));
  const diarySlabs: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const locked = i >= 4;
    const tex = locked ? materials.diaryLockedTextures[i - 4] : materials.diaryActiveTextures[i];
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: locked ? 0x160e26 : 0x2b1e0a,
      emissiveMap: tex,
      emissiveIntensity: locked ? 0.35 : 0.9,
      roughness: 0.22,
      metalness: 0.18,
      transparent: true,
      opacity: locked ? 0.58 : 0.92,
      side: THREE.DoubleSide,
    });
    disposableMats.push(mat);

    const slab = new THREE.Mesh(slabGeo, mat);
    slab.position.set((i - 3) * 0.92, 2.75 + (i % 2 === 0 ? 0.28 : -0.18), i % 2 === 0 ? 0.35 : -0.25);
    slab.name = locked ? `KAT04_RESERVED_SLOT_${i + 1}` : `KAT04_MEMORY_SLAB_${i + 1}`;
    diaryGroup.add(slab);
    diarySlabs.push(slab);
  }
  group.add(diaryGroup);

  // --- KAT-06: The Incomplete Geometric Symbol (3-part broken emblem; NEVER shown complete) ---
  function createIncompleteGlyph(scale: number, mat: THREE.Material, name: string): THREE.Group {
    const g = new THREE.Group();
    g.name = name;
    const barLen = 1.65 * scale;
    const thick = 0.08 * scale;
    const barGeo = trackGeo(new THREE.BoxGeometry(barLen, thick, thick));

    // Three sides of a rotated diamond/chevron — 4th diagonal deliberately absent
    const seg1 = new THREE.Mesh(barGeo, mat);
    seg1.position.set(-barLen * 0.36, barLen * 0.35, 0);
    seg1.rotation.z = Math.PI * 0.25;
    g.add(seg1);

    const seg2 = new THREE.Mesh(barGeo, mat);
    seg2.position.set(barLen * 0.36, barLen * 0.35, 0);
    seg2.rotation.z = -Math.PI * 0.25;
    g.add(seg2);

    const seg3 = new THREE.Mesh(barGeo, mat);
    seg3.position.set(-barLen * 0.36, -barLen * 0.35, 0);
    seg3.rotation.z = -Math.PI * 0.25;
    g.add(seg3);

    // Subtle interior broken offset tick hinting at missing vertex
    const tick = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(barLen * 0.32, thick * 0.7, thick * 0.7)),
      mat,
    );
    tick.position.set(0.18 * scale, 0, 0);
    g.add(tick);

    return g;
  }

  // Instance A: Floor inlay on south side of central dais
  const glyphFloor = createIncompleteGlyph(1.15, materials.brushedGold, 'KAT_06_GLYPH_FLOOR');
  glyphFloor.rotation.x = -Math.PI / 2;
  glyphFloor.position.set(0, 0.34, 7.8);
  group.add(glyphFloor);

  // Instance B: High oculus hanging fragment
  const glyphOculus = createIncompleteGlyph(1.85, materials.deepPurpleEmissive, 'KAT_06_GLYPH_OCULUS');
  glyphOculus.position.set(0, 22.8, 0);
  group.add(glyphOculus);

  // Instance C: Ephemeral projection near the core revealed briefly in Act V
  const glyphActVMat = new THREE.MeshBasicMaterial({
    color: 0xf0b429,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(glyphActVMat);
  const glyphActV = createIncompleteGlyph(2.4, glyphActVMat, 'KAT_06_GLYPH_ACT_V_PROJECTION');
  glyphActV.position.set(0, 6.4, 4.35);
  group.add(glyphActV);

  const update = (timeSec: number, actIndex: number) => {
    // Slow solemn rotation of the audit chain ring
    auditGroup.rotation.y = timeSec * 0.075;

    // Gentle levitation for memory slabs
    diarySlabs.forEach((slab, idx) => {
      slab.position.y = (idx % 2 === 0 ? 3.03 : 2.57) + Math.sin(timeSec * 0.9 + idx * 0.8) * 0.09;
    });

    // Subtle rotation of high oculus incomplete symbol
    glyphOculus.rotation.y = -timeSec * 0.06;

    // Momentary manifestation of the incomplete glyph during Act V (42s - 53s)
    const inActV = actIndex === 4;
    const actVPeak =
      inActV ? Math.sin(((timeSec - 42) / 11) * Math.PI) : 0;
    const targetOpacity = inActV ? Math.max(0, actVPeak * 0.85) : 0;
    glyphActVMat.opacity = THREE.MathUtils.lerp(glyphActVMat.opacity, targetOpacity, 0.08);
    glyphActV.rotation.z = Math.sin(timeSec * 0.35) * 0.05;
  };

  const dispose = () => {
    disposableGeos.forEach((g) => g.dispose());
    disposableMats.forEach((m) => m.dispose());
  };

  return { group, update, dispose };
}

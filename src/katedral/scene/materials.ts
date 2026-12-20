import * as THREE from 'three';

export interface KatedralMaterialLibrary {
  obsidianFloor: THREE.MeshStandardMaterial;
  obsidianSlab: THREE.MeshStandardMaterial;
  satinBlackMetal: THREE.MeshPhysicalMaterial;
  brushedGold: THREE.MeshPhysicalMaterial;
  warmGoldEmissive: THREE.MeshStandardMaterial;
  luminousOrangeEmissive: THREE.MeshStandardMaterial;
  deepPurpleEmissive: THREE.MeshStandardMaterial;
  faintCyanEmissive: THREE.MeshStandardMaterial;
  smokedGlass: THREE.MeshPhysicalMaterial;
  capsuleGlass: THREE.MeshPhysicalMaterial;
  darkVoidMetal: THREE.MeshStandardMaterial;
  auditRingEtched: THREE.MeshStandardMaterial;
  ownerDoorSlats: THREE.MeshStandardMaterial;
  floorInlayGrid: THREE.MeshBasicMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  diaryActiveTextures: THREE.CanvasTexture[];
  diaryLockedTextures: THREE.CanvasTexture[];
  dispose: () => void;
}

function createObsidianFloorMaps(maxAnisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  // Base dark obsidian
  cctx.fillStyle = '#0d0c13';
  cctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#383838';
  rctx.fillRect(0, 0, size, size);

  // Subtle mineral veins & architectural slab seams
  const tile = 128;
  for (let y = 0; y < size; y += tile) {
    for (let x = 0; x < size; x += tile) {
      const shade = 12 + Math.floor(Math.random() * 8);
      cctx.fillStyle = `rgb(${shade}, ${shade - 1}, ${shade + 7})`;
      cctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);

      const rough = 42 + Math.floor(Math.random() * 44);
      rctx.fillStyle = `rgb(${rough}, ${rough}, ${rough})`;
      rctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }

  // Hairline slab grooves
  cctx.strokeStyle = '#07060a';
  cctx.lineWidth = 3;
  rctx.strokeStyle = '#a0a0a0';
  rctx.lineWidth = 3;
  for (let i = 0; i <= size; i += tile) {
    cctx.beginPath();
    cctx.moveTo(i, 0);
    cctx.lineTo(i, size);
    cctx.stroke();
    cctx.beginPath();
    cctx.moveTo(0, i);
    cctx.lineTo(size, i);
    cctx.stroke();

    rctx.beginPath();
    rctx.moveTo(i, 0);
    rctx.lineTo(i, size);
    rctx.stroke();
    rctx.beginPath();
    rctx.moveTo(0, i);
    rctx.lineTo(size, i);
    rctx.stroke();
  }

  // Fine mineral grain speckles
  for (let i = 0; i < 1600; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const r = Math.random() * 1.4;
    const alpha = 0.04 + Math.random() * 0.07;
    cctx.fillStyle = `rgba(164, 158, 194, ${alpha})`;
    cctx.fillRect(px, py, r, r);
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(6, 6);
  colorMap.anisotropy = maxAnisotropy;

  const roughMap = new THREE.CanvasTexture(roughCanvas);
  roughMap.colorSpace = THREE.NoColorSpace;
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.repeat.set(6, 6);
  roughMap.anisotropy = maxAnisotropy;

  return { colorMap, roughMap };
}

function createEtchedRingTexture(maxAnisotropy: number) {
  const width = 1024;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#15131c';
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal brushed grooves
  for (let y = 0; y < height; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, width, 1);
  }

  // Engraved precision degree ticks
  for (let i = 0; i < 128; i++) {
    const x = (i / 128) * width;
    const isMajor = i % 16 === 0;
    const isMid = i % 8 === 0;
    const h = isMajor ? 52 : isMid ? 34 : 16;
    ctx.fillStyle = isMajor ? '#f0b429' : isMid ? '#b38a32' : '#58516d';
    ctx.fillRect(x, (height - h) / 2, isMajor ? 3 : 1.5, h);
  }

  // Top & bottom warm gold edge hairlines
  ctx.fillStyle = 'rgba(240, 180, 41, 0.5)';
  ctx.fillRect(0, 6, width, 2);
  ctx.fillRect(0, height - 8, width, 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDoorSlatsTexture(maxAnisotropy: number) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0d0c12';
  ctx.fillRect(0, 0, size, size);

  // Mirroring #puertas vertical slat rhythm from katedral.onrender.com
  const slatW = 24;
  for (let x = 0; x < size; x += slatW * 2) {
    ctx.fillStyle = '#14131c';
    ctx.fillRect(x, 0, slatW, size);
    ctx.fillStyle = '#181623';
    ctx.fillRect(x + slatW, 0, slatW, size);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x + slatW - 2, 0, 2, size);
  }

  // Subtle gold inner border framing
  ctx.strokeStyle = 'rgba(240, 180, 41, 0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, size - 16, size - 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createFloorGridTexture(maxAnisotropy: number) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Concentric calibration rings
  const radii = [120, 200, 285, 360, 445, 498];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx === 1 || idx === 4 ? 'rgba(240, 180, 41, 0.42)' : 'rgba(164, 158, 194, 0.16)';
    ctx.lineWidth = idx === 1 ? 3 : 1.5;
    ctx.stroke();
  });

  // Radial spokes
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const isCardinal = i % 6 === 0;
    const innerR = isCardinal ? 80 : 200;
    const outerR = 498;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
    ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
    ctx.strokeStyle = isCardinal ? 'rgba(240, 180, 41, 0.3)' : 'rgba(164, 158, 194, 0.1)';
    ctx.lineWidth = isCardinal ? 2 : 1;
    ctx.stroke();
  }

  // Degree marks on outer ring
  for (let i = 0; i < 96; i++) {
    const angle = (i / 96) * Math.PI * 2;
    const innerR = i % 4 === 0 ? 430 : 438;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
    ctx.lineTo(cx + Math.cos(angle) * 445, cy + Math.sin(angle) * 445);
    ctx.strokeStyle = i % 8 === 0 ? 'rgba(255, 122, 26, 0.45)' : 'rgba(164, 158, 194, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDiarySlabTexture(
  index: number,
  locked: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 256;
  const height = 384;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = locked ? '#0e0c14' : '#14111e';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = locked ? 'rgba(139, 92, 246, 0.35)' : 'rgba(240, 180, 41, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  // Header timestamp bar
  ctx.fillStyle = locked ? '#4a435f' : '#f0b429';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(locked ? `REG — --` : `REG 0${index + 1}`, 26, 48);

  ctx.fillStyle = locked ? '#322d44' : '#a49ec2';
  ctx.font = '400 13px "JetBrains Mono", monospace';
  ctx.fillText(locked ? 'RESERVADO' : `T+00:${index * 14 + 12} · FRAG`, 26, 72);

  // Abstract visual waveform / entry bars (no invented text data)
  if (!locked) {
    for (let row = 0; row < 9; row++) {
      const y = 112 + row * 24;
      const barW = 48 + ((index * 37 + row * 53) % 140);
      ctx.fillStyle = row === 2 ? 'rgba(255, 122, 26, 0.72)' : 'rgba(233, 230, 242, 0.25)';
      ctx.fillRect(26, y, barW, 6);
    }
    ctx.strokeStyle = 'rgba(55, 200, 224, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, 342);
    ctx.lineTo(132, 342);
    ctx.stroke();
  } else {
    // Locked geometric placeholder
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(78, 170);
    ctx.lineTo(178, 170);
    ctx.lineTo(128, 255);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createKatedralMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): KatedralMaterialLibrary {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const { colorMap: floorColor, roughMap: floorRough } = createObsidianFloorMaps(maxAniso);
  const etchedRingMap = createEtchedRingTexture(maxAniso);
  const doorSlatsMap = createDoorSlatsTexture(maxAniso);
  const floorGridMap = createFloorGridTexture(maxAniso);
  const contactShadowMap = createContactShadowTexture();

  const diaryActiveTextures = [0, 1, 2, 3].map((i) =>
    createDiarySlabTexture(i, false, maxAniso),
  );
  const diaryLockedTextures = [4, 5, 6].map((i) =>
    createDiarySlabTexture(i, true, maxAniso),
  );

  // Varied roughness (>= 0.25 delta between neighboring metal/stone/glass surfaces)
  const obsidianFloor = new THREE.MeshStandardMaterial({
    color: 0x16141d,
    map: floorColor,
    roughnessMap: floorRough,
    roughness: 0.48,
    metalness: 0.18,
  });

  const obsidianSlab = new THREE.MeshStandardMaterial({
    color: 0x131118,
    roughness: 0.62,
    metalness: 0.12,
  });

  const satinBlackMetal = new THREE.MeshPhysicalMaterial({
    color: 0x1e1b28,
    metalness: 0.88,
    roughness: 0.34,
    clearcoat: 0.25,
    clearcoatRoughness: 0.42,
  });

  const brushedGold = new THREE.MeshPhysicalMaterial({
    color: 0xf0b429,
    metalness: 0.94,
    roughness: 0.22,
    anisotropy: isSoftwareGl ? 0 : 0.72,
    anisotropyRotation: Math.PI / 4,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
  });

  const warmGoldEmissive = new THREE.MeshStandardMaterial({
    color: 0xf0b429,
    emissive: 0xf0b429,
    emissiveIntensity: 1.55,
    roughness: 0.25,
    metalness: 0.4,
    toneMapped: false,
  });

  const luminousOrangeEmissive = new THREE.MeshStandardMaterial({
    color: 0xff8c33,
    emissive: 0xff7a1a,
    emissiveIntensity: 2.1,
    roughness: 0.18,
    metalness: 0.1,
    toneMapped: false,
  });

  const deepPurpleEmissive = new THREE.MeshStandardMaterial({
    color: 0x8b5cf6,
    emissive: 0x6d3ae0,
    emissiveIntensity: 1.35,
    roughness: 0.35,
    metalness: 0.2,
    toneMapped: false,
  });

  const faintCyanEmissive = new THREE.MeshStandardMaterial({
    color: 0x37c8e0,
    emissive: 0x25adc5,
    emissiveIntensity: 1.15,
    roughness: 0.3,
    metalness: 0.15,
    toneMapped: false,
  });

  const smokedGlass = new THREE.MeshPhysicalMaterial({
    color: 0x1a1626,
    metalness: 0.08,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.46 : 0.86,
    ior: 1.56,
    thickness: 0.9,
    attenuationColor: new THREE.Color(0x1f1730),
    attenuationDistance: 2.8,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const capsuleGlass = new THREE.MeshPhysicalMaterial({
    color: 0x252038,
    metalness: 0.05,
    roughness: 0.1,
    transmission: isSoftwareGl ? 0 : 0.65,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 0.78,
    ior: 1.5,
    thickness: 0.45,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const darkVoidMetal = new THREE.MeshStandardMaterial({
    color: 0x0b0a10,
    roughness: 0.86,
    metalness: 0.35,
  });

  const auditRingEtched = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: etchedRingMap,
    metalness: 0.78,
    roughness: 0.32,
  });

  const ownerDoorSlats = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: doorSlatsMap,
    metalness: 0.64,
    roughness: 0.46,
  });

  const floorInlayGrid = new THREE.MeshBasicMaterial({
    map: floorGridMap,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: contactShadowMap,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });

  const dispose = () => {
    [
      floorColor,
      floorRough,
      etchedRingMap,
      doorSlatsMap,
      floorGridMap,
      contactShadowMap,
      ...diaryActiveTextures,
      ...diaryLockedTextures,
    ].forEach((tex) => tex.dispose());

    [
      obsidianFloor,
      obsidianSlab,
      satinBlackMetal,
      brushedGold,
      warmGoldEmissive,
      luminousOrangeEmissive,
      deepPurpleEmissive,
      faintCyanEmissive,
      smokedGlass,
      capsuleGlass,
      darkVoidMetal,
      auditRingEtched,
      ownerDoorSlats,
      floorInlayGrid,
      contactShadow,
    ].forEach((mat) => mat.dispose());
  };

  return {
    obsidianFloor,
    obsidianSlab,
    satinBlackMetal,
    brushedGold,
    warmGoldEmissive,
    luminousOrangeEmissive,
    deepPurpleEmissive,
    faintCyanEmissive,
    smokedGlass,
    capsuleGlass,
    darkVoidMetal,
    auditRingEtched,
    ownerDoorSlats,
    floorInlayGrid,
    contactShadow,
    diaryActiveTextures,
    diaryLockedTextures,
    dispose,
  };
}

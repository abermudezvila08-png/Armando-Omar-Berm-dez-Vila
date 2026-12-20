import * as THREE from 'three';
import { KatedralMaterialLibrary } from './materials';

export interface CoreHandles {
  group: THREE.Group;
  update: (timeSec: number, delta: number, explodeTarget: number, actIndex: number) => void;
  getExplodeCurrent: () => number;
  dispose: () => void;
}

interface PetalRecord {
  pivot: THREE.Group;
  dir: THREE.Vector3;
  baseRadius: number;
  isMissingAperture: boolean;
}

export function buildKatedralCore(materials: KatedralMaterialLibrary): CoreHandles {
  const group = new THREE.Group();
  group.name = 'KATEDRAL_CORE';
  group.position.set(0, 6.4, 0);

  const petals: PetalRecord[] = [];
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };

  // --- 1. Luminous Inner Core (Custom subtle plasma Fresnel shader) ---
  const coreShaderMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uInnerColor: { value: new THREE.Color(0xff7a1a) },
      uEdgeColor: { value: new THREE.Color(0xf0b429) },
      uDarkColor: { value: new THREE.Color(0x4a1608) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uPulse;
      uniform vec3 uInnerColor;
      uniform vec3 uEdgeColor;
      uniform vec3 uDarkColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      void main() {
        float ndv = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
        float fresnel = pow(1.0 - ndv, 2.2);
        float latBand = sin(vLocalPos.y * 10.5 - uTime * 1.4) * 0.5 + 0.5;
        float lonBand = cos(atan(vLocalPos.z, vLocalPos.x) * 6.0 + uTime * 0.65) * 0.5 + 0.5;
        float energy = mix(0.45, 1.0, latBand * 0.6 + lonBand * 0.4);
        vec3 col = mix(uDarkColor, uInnerColor, ndv * energy + 0.25);
        col = mix(col, uEdgeColor, fresnel * (0.85 + uPulse * 0.25));
        gl_FragColor = vec4(col * (1.1 + uPulse * 0.28), 0.96);
      }
    `,
    transparent: true,
  });
  disposableMats.push(coreShaderMat);

  const coreHeart = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.18, 40, 32)), coreShaderMat);
  coreHeart.name = 'CORE_HEART_PLASMA';
  group.add(coreHeart);

  // Inner subtle equatorial corona ring
  const coronaMat = new THREE.MeshBasicMaterial({
    color: 0xff8f30,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(coronaMat);

  const coronaRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.62, 0.045, 12, 64)), coronaMat);
  coronaRing.name = 'CORE_INNER_CORONA';
  coronaRing.rotation.x = Math.PI / 2;
  group.add(coronaRing);

  // --- 2. Inner Geodesic Structural Cage (deliberately asymmetric missing face) ---
  const innerCageGroup = new THREE.Group();
  innerCageGroup.name = 'CORE_INNER_LATTICE';
  group.add(innerCageGroup);

  const icoGeo = trackGeo(new THREE.IcosahedronGeometry(1.92, 1));
  const icoEdges = trackGeo(new THREE.EdgesGeometry(icoGeo, 1));
  const cageLineMat = new THREE.LineBasicMaterial({
    color: 0xf0b429,
    transparent: true,
    opacity: 0.62,
  });
  disposableMats.push(cageLineMat);
  const cageWire = new THREE.LineSegments(icoEdges, cageLineMat);
  cageWire.name = 'CORE_GEODESIC_EDGES';
  innerCageGroup.add(cageWire);

  // Inner structural fins (instanced faceted gold nodes around the lattice)
  const nodeBoxGeo = trackGeo(new THREE.OctahedronGeometry(0.085, 0));
  const nodePositions = icoGeo.attributes.position;
  const uniqueMap = new Map<string, THREE.Vector3>();
  for (let i = 0; i < nodePositions.count; i++) {
    const vx = nodePositions.getX(i);
    const vy = nodePositions.getY(i);
    const vz = nodePositions.getZ(i);
    const key = `${vx.toFixed(2)}_${vy.toFixed(2)}_${vz.toFixed(2)}`;
    // Intentionally omit a small northeast cluster to echo KAT-01 mismatch
    if (vx > 0.7 && vy > 0.35 && vz > 0.6) continue;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, new THREE.Vector3(vx, vy, vz));
    }
  }
  const uniqueVerts = Array.from(uniqueMap.values());
  const latticeNodes = new THREE.InstancedMesh(nodeBoxGeo, materials.brushedGold, uniqueVerts.length);
  latticeNodes.name = 'CORE_LATTICE_VERTICES';
  const dummy = new THREE.Object3D();
  uniqueVerts.forEach((v, idx) => {
    dummy.position.copy(v);
    dummy.lookAt(0, 0, 0);
    dummy.scale.setScalar(0.85 + (idx % 3) * 0.14);
    dummy.updateMatrix();
    latticeNodes.setMatrixAt(idx, dummy.matrix);
  });
  latticeNodes.instanceMatrix.needsUpdate = true;
  latticeNodes.computeBoundingSphere();
  innerCageGroup.add(latticeNodes);

  // --- 3. Recessed VTS Architectural Chevron Frame inside the core ---
  const vtsCoreEmblem = new THREE.Group();
  vtsCoreEmblem.name = 'CORE_VTS_EMBLEM';
  const chevShape = new THREE.Shape();
  chevShape.moveTo(-0.55, 0.42);
  chevShape.lineTo(0, -0.68);
  chevShape.lineTo(0.55, 0.42);
  chevShape.lineTo(0.36, 0.42);
  chevShape.lineTo(0, -0.32);
  chevShape.lineTo(-0.36, 0.42);
  chevShape.closePath();

  const chevGeo = trackGeo(
    new THREE.ExtrudeGeometry(chevShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    }),
  );
  chevGeo.center();
  const frontChev = new THREE.Mesh(chevGeo, materials.brushedGold);
  frontChev.position.set(0, 0, 1.56);
  frontChev.name = 'CORE_VTS_CHEVRON_FRONT';
  vtsCoreEmblem.add(frontChev);

  const backChev = new THREE.Mesh(chevGeo, materials.brushedGold);
  backChev.position.set(0, 0, -1.56);
  backChev.rotation.y = Math.PI;
  backChev.name = 'CORE_VTS_CHEVRON_BACK';
  vtsCoreEmblem.add(backChev);
  group.add(vtsCoreEmblem);

  // --- 4. Three Concentric Counter-Rotating Gimbal Rings ---
  const gimbalGroup = new THREE.Group();
  gimbalGroup.name = 'CORE_GIMBAL_RINGS';
  group.add(gimbalGroup);

  const ringInner = new THREE.Group();
  ringInner.name = 'CORE_RING_INNER';
  const ringInnerBody = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.38, 0.095, 16, 96)),
    materials.brushedGold,
  );
  ringInnerBody.castShadow = true;
  ringInner.add(ringInnerBody);
  const ringInnerBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.44, 2.44, 0.18, 64, 1, true)),
    materials.auditRingEtched,
  );
  ringInner.add(ringInnerBand);
  ringInner.rotation.x = Math.PI * 0.36;
  gimbalGroup.add(ringInner);

  const ringMid = new THREE.Group();
  ringMid.name = 'CORE_RING_MIDDLE';
  const ringMidBody = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.86, 0.11, 18, 96)),
    materials.satinBlackMetal,
  );
  ringMidBody.castShadow = true;
  ringMid.add(ringMidBody);
  const ringMidTrimA = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.96, 0.022, 10, 96)),
    materials.warmGoldEmissive,
  );
  ringMid.add(ringMidTrimA);
  // 4 mounting trunnions on middle ring
  const trunnionGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.22, 0.36));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const tr = new THREE.Mesh(trunnionGeo, materials.brushedGold);
    tr.position.set(Math.cos(a) * 2.86, Math.sin(a) * 2.86, 0);
    tr.rotation.z = a;
    ringMid.add(tr);
  }
  ringMid.rotation.y = Math.PI * 0.22;
  gimbalGroup.add(ringMid);

  const ringOuter = new THREE.Group();
  ringOuter.name = 'CORE_RING_OUTER';
  const ringOuterBody = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.48, 0.13, 18, 112)),
    materials.satinBlackMetal,
  );
  ringOuter.add(ringOuterBody);
  const ringOuterGlow = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.48, 0.022, 8, 112, Math.PI * 1.72)),
    materials.luminousOrangeEmissive,
  );
  ringOuter.add(ringOuterGlow);
  ringOuter.rotation.x = Math.PI * 0.52;
  ringOuter.rotation.z = Math.PI * 0.08;
  gimbalGroup.add(ringOuter);

  // --- 5. Outer Hollow Spherical Shell (8 Articulated Petals; 1 mismatched aperture = KAT-01) ---
  const shellGroup = new THREE.Group();
  shellGroup.name = 'CORE_OUTER_SHELL_PETALS';
  group.add(shellGroup);

  const shellRadius = 3.16;
  const cols = 4;
  const rows = 2;
  const phiSpan = (Math.PI * 2) / cols;
  const gapPhi = 0.12;
  const gapTheta = 0.1;

  for (let r = 0; r < rows; r++) {
    const thetaStart = r === 0 ? 0.26 : Math.PI * 0.5 + gapTheta * 0.5;
    const thetaLength = r === 0 ? Math.PI * 0.5 - 0.26 - gapTheta * 0.5 : Math.PI * 0.5 - 0.26 - gapTheta * 0.5;

    for (let c = 0; c < cols; c++) {
      const isMissingAperture = r === 0 && c === 0; // Northeast upper quadrant (KAT-01)
      const phiStart = c * phiSpan + gapPhi * 0.5;
      const phiLength = phiSpan - gapPhi;

      const midPhi = phiStart + phiLength * 0.5;
      const midTheta = thetaStart + thetaLength * 0.5;
      const dir = new THREE.Vector3(
        Math.sin(midTheta) * Math.cos(midPhi),
        Math.cos(midTheta),
        Math.sin(midTheta) * Math.sin(midPhi),
      ).normalize();

      const pivot = new THREE.Group();
      pivot.name = isMissingAperture
        ? 'CORE_PETAL_KAT01_APERTURE'
        : `CORE_PETAL_R${r}_C${c}`;

      if (isMissingAperture) {
        // Deliberately mismatched partial frame leaving a dark opening into the core
        const frameArc = new THREE.Mesh(
          trackGeo(
            new THREE.SphereGeometry(
              shellRadius,
              20,
              12,
              phiStart,
              phiLength * 0.42,
              thetaStart,
              thetaLength * 0.65,
            ),
          ),
          materials.darkVoidMetal,
        );
        frameArc.name = 'KAT01_PARTIAL_SHUTTER';
        pivot.add(frameArc);

        const edgeGeo = trackGeo(new THREE.EdgesGeometry(frameArc.geometry, 12));
        const edgeMat = new THREE.LineBasicMaterial({ color: 0xff7a1a });
        disposableMats.push(edgeMat);
        const rimLines = new THREE.LineSegments(edgeGeo, edgeMat);
        pivot.add(rimLines);

        // Recessed internal bevel suggesting an absent piece
        const bracketGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.72, 0.16));
        const bracket = new THREE.Mesh(bracketGeo, materials.luminousOrangeEmissive);
        bracket.position.copy(dir).multiplyScalar(shellRadius - 0.16);
        bracket.lookAt(0, 0, 0);
        pivot.add(bracket);
      } else {
        // Multi-part curved petal: smoked glass panel + satin-black metal rib + gold chamfer trim
        const glassGeo = trackGeo(
          new THREE.SphereGeometry(shellRadius, 24, 16, phiStart, phiLength, thetaStart, thetaLength),
        );
        const glassMesh = new THREE.Mesh(glassGeo, materials.smokedGlass);
        glassMesh.renderOrder = 3;
        pivot.add(glassMesh);

        const ribGeo = trackGeo(
          new THREE.SphereGeometry(
            shellRadius + 0.06,
            24,
            16,
            phiStart + 0.03,
            phiLength - 0.06,
            thetaStart + thetaLength * 0.78,
            thetaLength * 0.2,
          ),
        );
        const ribMesh = new THREE.Mesh(ribGeo, materials.satinBlackMetal);
        ribMesh.castShadow = true;
        pivot.add(ribMesh);

        const trimGeo = trackGeo(
          new THREE.SphereGeometry(
            shellRadius + 0.085,
            20,
            6,
            phiStart + 0.04,
            phiLength - 0.08,
            thetaStart + thetaLength * 0.12,
            0.035,
          ),
        );
        const trimMesh = new THREE.Mesh(trimGeo, materials.brushedGold);
        pivot.add(trimMesh);

        // Outer structural seam outline
        const seamGeo = trackGeo(new THREE.EdgesGeometry(glassGeo, 20));
        const seamMat = new THREE.LineBasicMaterial({
          color: 0x3b344d,
          transparent: true,
          opacity: 0.55,
        });
        disposableMats.push(seamMat);
        pivot.add(new THREE.LineSegments(seamGeo, seamMat));
      }

      shellGroup.add(pivot);
      petals.push({
        pivot,
        dir,
        baseRadius: 0,
        isMissingAperture,
      });
    }
  }

  // --- 6. Upper & Lower Pole Caps (separate along Y during exploded view) ---
  const poleTop = new THREE.Group();
  poleTop.name = 'CORE_POLE_NORTH';
  const poleCapGeo = trackGeo(new THREE.CylinderGeometry(0.45, 1.15, 0.42, 32));
  const poleTopMesh = new THREE.Mesh(poleCapGeo, materials.satinBlackMetal);
  poleTopMesh.position.y = 3.22;
  poleTop.add(poleTopMesh);
  const poleTopGold = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.86, 0.04, 12, 48)),
    materials.brushedGold,
  );
  poleTopGold.rotation.x = Math.PI / 2;
  poleTopGold.position.y = 3.43;
  poleTop.add(poleTopGold);
  group.add(poleTop);

  const poleBottom = new THREE.Group();
  poleBottom.name = 'CORE_POLE_SOUTH';
  const poleBotMesh = new THREE.Mesh(poleCapGeo, materials.satinBlackMetal);
  poleBotMesh.rotation.x = Math.PI;
  poleBotMesh.position.y = -3.22;
  poleBottom.add(poleBotMesh);
  const poleBotGold = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.86, 0.04, 12, 48)),
    materials.brushedGold,
  );
  poleBotGold.rotation.x = Math.PI / 2;
  poleBotGold.position.y = -3.43;
  poleBottom.add(poleBotGold);
  group.add(poleBottom);

  let currentExplode = 0;

  const update = (timeSec: number, delta: number, explodeTarget: number, actIndex: number) => {
    currentExplode = THREE.MathUtils.damp(currentExplode, explodeTarget, 3.8, delta);

    // Subtle harmonic levitation
    group.position.y = 6.4 + Math.sin(timeSec * 0.72) * 0.14;

    // Plasma core uniforms
    coreShaderMat.uniforms.uTime.value = timeSec;
    coreShaderMat.uniforms.uPulse.value =
      Math.sin(timeSec * 1.9) * 0.5 + 0.5 + (actIndex === 4 ? 0.35 : 0);
    coreHeart.rotation.y = timeSec * 0.22;

    // Counter-rotating gimbal rings
    ringInner.rotation.y = timeSec * 0.34;
    ringInner.rotation.z = timeSec * 0.12;
    ringMid.rotation.x = -timeSec * 0.18 + Math.PI * 0.14;
    ringMid.rotation.y = timeSec * 0.15;
    ringOuter.rotation.z = timeSec * 0.08;

    innerCageGroup.rotation.y = -timeSec * 0.14;
    innerCageGroup.rotation.x = Math.sin(timeSec * 0.28) * 0.18;
    vtsCoreEmblem.rotation.y = timeSec * 0.16;

    // Separate shell petals smoothly along their surface normals
    const shellBreath = 0.04 * (Math.sin(timeSec * 0.9) * 0.5 + 0.5);
    const petalOffset = currentExplode * 2.15 + shellBreath;
    petals.forEach((p, idx) => {
      const extra = p.isMissingAperture ? 0.45 * currentExplode + 0.12 : 0;
      p.pivot.position.copy(p.dir).multiplyScalar(petalOffset + extra);
      p.pivot.rotation.y = currentExplode * (idx % 2 === 0 ? 0.14 : -0.14);
    });

    shellGroup.rotation.y = timeSec * 0.055;
    poleTop.position.y = currentExplode * 1.85;
    poleBottom.position.y = -currentExplode * 1.85;
    ringInner.scale.setScalar(1 + currentExplode * 0.08);
    ringMid.scale.setScalar(1 + currentExplode * 0.18);
    ringOuter.scale.setScalar(1 + currentExplode * 0.26);
    innerCageGroup.scale.setScalar(1 + currentExplode * 0.16);
  };

  const dispose = () => {
    disposableGeos.forEach((g) => g.dispose());
    disposableMats.forEach((m) => m.dispose());
  };

  return {
    group,
    update,
    getExplodeCurrent: () => currentExplode,
    dispose,
  };
}

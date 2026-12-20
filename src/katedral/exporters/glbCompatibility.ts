import * as THREE from 'three';

export interface GlbAuditReport {
  meshCount: number;
  instancedMeshCount: number;
  skippedLinesOrPoints: number;
  convertedShaderMaterials: number;
  convertedTransmissionMaterials: number;
  estimatedTriangles: number;
  namedTopGroups: string[];
  warnings: string[];
}

export interface SanitizedGlbPayload {
  clone: THREE.Group;
  report: GlbAuditReport;
  dispose: () => void;
}

/**
 * Inspects a live Three.js root hierarchy and builds a clean, GLB-safe clone
 * without mutating the active WebGL scene:
 *  - Converts custom ShaderMaterial (not serializable in standard glTF 2.0) to emissive PBR.
 *  - Converts MeshPhysicalMaterial transmission fallback for reliable viewer rendering.
 *  - Removes non-mesh helpers (invisible hit proxies, Points, LineSegments) when incompatible.
 *  - Counts real triangles, meshes, and named top-level resource groups.
 */
export function prepareSceneForGLB(root: THREE.Object3D): SanitizedGlbPayload {
  const clone = root.clone(true) as THREE.Group;
  const tempMaterials: THREE.Material[] = [];
  const warnings: string[] = [];

  let meshCount = 0;
  let instancedMeshCount = 0;
  let skippedLinesOrPoints = 0;
  let convertedShaderMaterials = 0;
  let convertedTransmissionMaterials = 0;
  let estimatedTriangles = 0;

  const toRemove: THREE.Object3D[] = [];

  clone.traverse((obj) => {
    // Strip invisible raycast hit proxies from GLB geometry export
    if (obj.name.startsWith('DROP_QUEST_HIT_')) {
      toRemove.push(obj);
      return;
    }

    if (obj instanceof THREE.Points || obj instanceof THREE.LineSegments || obj instanceof THREE.Line) {
      skippedLinesOrPoints += 1;
      toRemove.push(obj);
      return;
    }

    if (obj instanceof THREE.InstancedMesh) {
      instancedMeshCount += 1;
      const geo = obj.geometry;
      const trisPerInstance = geo.index
        ? geo.index.count / 3
        : (geo.attributes.position?.count ?? 0) / 3;
      estimatedTriangles += Math.round(trisPerInstance * obj.count);
    } else if (obj instanceof THREE.Mesh) {
      meshCount += 1;
      const geo = obj.geometry;
      const tris = geo.index
        ? geo.index.count / 3
        : (geo.attributes.position?.count ?? 0) / 3;
      estimatedTriangles += Math.round(tris);
    }

    if (obj instanceof THREE.Mesh) {
      const mat = obj.material;
      if (mat instanceof THREE.ShaderMaterial) {
        convertedShaderMaterials += 1;
        const pbrReplacement = new THREE.MeshStandardMaterial({
          name: `${obj.name}_PBR_EXPORT`,
          color: 0xff8524,
          emissive: 0xff7a1a,
          emissiveIntensity: 1.65,
          roughness: 0.22,
          metalness: 0.15,
        });
        tempMaterials.push(pbrReplacement);
        obj.material = pbrReplacement;
      } else if (
        mat instanceof THREE.MeshPhysicalMaterial &&
        mat.transmission > 0
      ) {
        convertedTransmissionMaterials += 1;
        const mobileSafeGlass = new THREE.MeshStandardMaterial({
          name: `${mat.name || 'SMOKED_GLASS'}_GLB`,
          color: mat.color.clone(),
          roughness: Math.max(0.08, mat.roughness),
          metalness: mat.metalness,
          transparent: true,
          opacity: 0.44,
          side: THREE.DoubleSide,
        });
        tempMaterials.push(mobileSafeGlass);
        obj.material = mobileSafeGlass;
      }
    }
  });

  toRemove.forEach((node) => {
    node.parent?.remove(node);
  });

  if (convertedShaderMaterials > 0) {
    warnings.push(
      `${convertedShaderMaterials} ShaderMaterial convertido(s) a PBR emisivo compatible con glTF 2.0.`,
    );
  }
  if (convertedTransmissionMaterials > 0) {
    warnings.push(
      `${convertedTransmissionMaterials} cristal(es) con transmission adaptados a transparencia estándar para compatibilidad móvil.`,
    );
  }
  if (skippedLinesOrPoints > 0) {
    warnings.push(
      `${skippedLinesOrPoints} línea(s)/nube(s) de puntos omitidos en el GLB (usar mallas extruidas para render offline).`,
    );
  }

  const namedTopGroups = clone.children.map((c) => c.name || 'UNNAMED_GROUP');

  const dispose = () => {
    tempMaterials.forEach((m) => m.dispose());
  };

  return {
    clone,
    report: {
      meshCount,
      instancedMeshCount,
      skippedLinesOrPoints,
      convertedShaderMaterials,
      convertedTransmissionMaterials,
      estimatedTriangles,
      namedTopGroups,
      warnings,
    },
    dispose,
  };
}

import { QualityProfile } from '../types';

export interface PerformanceBudgetSpec {
  profile: QualityProfile;
  label: string;
  maxPixelRatio: number;
  shadowMapSize: number;
  postProcessingBloom: boolean;
  glassTransmission: boolean;
  maxAtmosphericParticles: number;
  recommendedTextureSizePx: number;
  targetTrianglesMax: number;
  targetDrawCallsMax: number;
  glbRecommendedCompression: string;
}

export const PERFORMANCE_BUDGETS: Record<QualityProfile, PerformanceBudgetSpec> = {
  studio: {
    profile: 'studio',
    label: 'Estudio (Desktop GPU)',
    maxPixelRatio: 2,
    shadowMapSize: 2048,
    postProcessingBloom: true,
    glassTransmission: true,
    maxAtmosphericParticles: 560,
    recommendedTextureSizePx: 1024,
    targetTrianglesMax: 180_000,
    targetDrawCallsMax: 160,
    glbRecommendedCompression: 'GLB binario (sin pérdida) para Blender / Cycles / Unreal',
  },
  mobile: {
    profile: 'mobile',
    label: 'Móvil optimizado',
    maxPixelRatio: 1.25,
    shadowMapSize: 1024,
    postProcessingBloom: false,
    glassTransmission: false,
    maxAtmosphericParticles: 220,
    recommendedTextureSizePx: 512,
    targetTrianglesMax: 65_000,
    targetDrawCallsMax: 75,
    glbRecommendedCompression: 'GLB + Draco/Meshopt + texturas KTX2 (Basis) ≤ 512px',
  },
};

export const GLB_NAMING_RULES = [
  'Usar nombres en UPPER_SNAKE_CASE sin espacios ni tildes (ej. KATEDRAL_CORE, ARCH_COLUMN_1).',
  'Aplicar escala (1, 1, 1) y rotaciones nominales antes de exportar desde herramientas DCC.',
  'Materiales PBR basados exclusivamente en metallic-roughness (sin ShaderMaterial personalizado en GLB).',
  'Pivotes apoyados en bottom-center (Y=0) para arquitectura y axis-center para anillos giratorios.',
  'Agrupar elementos repetitivos > 20 unidades en InstancedMesh o mallas fusionadas por material.',
  'Sustituir transmission costosa por alpha BLEND (depthWrite: false) en perfiles móviles.',
];

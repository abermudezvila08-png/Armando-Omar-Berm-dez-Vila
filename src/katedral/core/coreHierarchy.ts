export interface SceneNodeSpec {
  name: string;
  role: 'root' | 'assembly' | 'mesh' | 'instanced' | 'socket' | 'mystery';
  pivot: 'center' | 'bottom-center' | 'axis-center' | 'surface-normal';
  glbExportable: boolean;
  lodLevel: 'LOD0' | 'LOD1' | 'LOD2' | 'ALL';
  materialSlot: string;
  mobileNotes: string;
  children?: SceneNodeSpec[];
}

/**
 * Canonical GLB-safe hierarchy for KATEDRAL_CORE.
 * Naming convention: UPPER_SNAKE_CASE without spaces or accents for reliable
 * import in Blender, Unreal Engine, Unity, Godot, and mobile glTF viewers.
 */
export const KATEDRAL_CORE_HIERARCHY: SceneNodeSpec = {
  name: 'KATEDRAL_CORE',
  role: 'root',
  pivot: 'center',
  glbExportable: true,
  lodLevel: 'ALL',
  materialSlot: 'multi-material',
  mobileNotes: 'Grupo raíz elevado en Y=+6.4m. Mantener transformaciones aplicadas (escala 1,1,1).',
  children: [
    {
      name: 'CORE_HEART_PLASMA',
      role: 'mesh',
      pivot: 'center',
      glbExportable: true,
      lodLevel: 'ALL',
      materialSlot: 'MAT_CORE_EMISSIVE_ORANGE',
      mobileNotes:
        'En tiempo real usa ShaderMaterial Fresnel; al exportar GLB se sustituye automáticamente por MeshStandardMaterial emisivo PBR.',
    },
    {
      name: 'CORE_INNER_CORONA',
      role: 'mesh',
      pivot: 'center',
      glbExportable: true,
      lodLevel: 'LOD0',
      materialSlot: 'MAT_CORE_CORONA_ADDITIVE',
      mobileNotes: 'En LOD2 móvil puede omitirse o fundirse en el glow del núcleo.',
    },
    {
      name: 'CORE_INNER_LATTICE',
      role: 'assembly',
      pivot: 'center',
      glbExportable: true,
      lodLevel: 'ALL',
      materialSlot: 'multi-material',
      mobileNotes: 'Mantener vértices en InstancedMesh para minimizar draw calls.',
      children: [
        {
          name: 'CORE_GEODESIC_EDGES',
          role: 'mesh',
          pivot: 'center',
          glbExportable: false,
          lodLevel: 'LOD0',
          materialSlot: 'MAT_LINE_GOLD',
          mobileNotes: 'LineSegments no es estándar en todos los visores GLB; sustituir por cilindros finos en Blender para master offline.',
        },
        {
          name: 'CORE_LATTICE_VERTICES',
          role: 'instanced',
          pivot: 'center',
          glbExportable: true,
          lodLevel: 'LOD1',
          materialSlot: 'MAT_BRUSHED_GOLD',
          mobileNotes: 'InstancedMesh único (1 draw call para todos los nodos octaédricos).',
        },
      ],
    },
    {
      name: 'CORE_VTS_EMBLEM',
      role: 'assembly',
      pivot: 'center',
      glbExportable: true,
      lodLevel: 'ALL',
      materialSlot: 'MAT_BRUSHED_GOLD',
      mobileNotes: 'Reutilizar geometría extruida frontal y trasera.',
      children: [
        {
          name: 'CORE_VTS_CHEVRON_FRONT',
          role: 'mesh',
          pivot: 'center',
          glbExportable: true,
          lodLevel: 'ALL',
          materialSlot: 'MAT_BRUSHED_GOLD',
          mobileNotes: 'Bisel de 2 segmentos suficiente para reflejos especulares.',
        },
        {
          name: 'CORE_VTS_CHEVRON_BACK',
          role: 'mesh',
          pivot: 'center',
          glbExportable: true,
          lodLevel: 'ALL',
          materialSlot: 'MAT_BRUSHED_GOLD',
          mobileNotes: 'Instancia rotada 180° en Y del chevron frontal.',
        },
      ],
    },
    {
      name: 'CORE_GIMBAL_RINGS',
      role: 'assembly',
      pivot: 'axis-center',
      glbExportable: true,
      lodLevel: 'ALL',
      materialSlot: 'multi-material',
      mobileNotes: 'Tres anillos contrarrotativos con pivote centrado en (0,0,0) local.',
      children: [
        {
          name: 'CORE_RING_INNER',
          role: 'assembly',
          pivot: 'axis-center',
          glbExportable: true,
          lodLevel: 'ALL',
          materialSlot: 'MAT_BRUSHED_GOLD / MAT_AUDIT_ETCHED',
          mobileNotes: 'Textura de diales en SRGB con anisotropía máxima.',
        },
        {
          name: 'CORE_RING_MIDDLE',
          role: 'assembly',
          pivot: 'axis-center',
          glbExportable: true,
          lodLevel: 'ALL',
          materialSlot: 'MAT_SATIN_BLACK_METAL / MAT_GOLD_EMISSIVE',
          mobileNotes: '4 soportes (trunnions) compartiendo BufferGeometry.',
        },
        {
          name: 'CORE_RING_OUTER',
          role: 'assembly',
          pivot: 'axis-center',
          glbExportable: true,
          lodLevel: 'LOD1',
          materialSlot: 'MAT_SATIN_BLACK_METAL / MAT_ORANGE_EMISSIVE',
          mobileNotes: 'Arco emisivo incompleto preparado para narrativa futura.',
        },
      ],
    },
    {
      name: 'CORE_OUTER_SHELL_PETALS',
      role: 'assembly',
      pivot: 'center',
      glbExportable: true,
      lodLevel: 'ALL',
      materialSlot: 'MAT_SMOKED_GLASS / MAT_SATIN_BLACK_METAL',
      mobileNotes: '7 pétalos completos + 1 abertura asimétrica (KAT-01). Usar alpha BLEND en móvil en lugar de transmission.',
      children: [
        {
          name: 'CORE_PETAL_KAT01_APERTURE',
          role: 'mystery',
          pivot: 'surface-normal',
          glbExportable: true,
          lodLevel: 'ALL',
          materialSlot: 'MAT_VOID_METAL / MAT_ORANGE_EMISSIVE',
          mobileNotes: 'Conservar nombre exacto para raycasting y lógica de DROP QUEST.',
        },
        {
          name: 'CORE_PETAL_R0_C1..R1_C3',
          role: 'mesh',
          pivot: 'surface-normal',
          glbExportable: true,
          lodLevel: 'ALL',
          materialSlot: 'MAT_SMOKED_GLASS / MAT_BRUSHED_GOLD',
          mobileNotes: 'Separación radial animable mediante offset sobre su normal.',
        },
      ],
    },
    {
      name: 'CORE_POLE_NORTH',
      role: 'assembly',
      pivot: 'axis-center',
      glbExportable: true,
      lodLevel: 'ALL',
      materialSlot: 'MAT_SATIN_BLACK_METAL / MAT_BRUSHED_GOLD',
      mobileNotes: 'Desplazamiento en +Y durante vista explotada.',
    },
    {
      name: 'CORE_POLE_SOUTH',
      role: 'assembly',
      pivot: 'axis-center',
      glbExportable: true,
      lodLevel: 'ALL',
      materialSlot: 'MAT_SATIN_BLACK_METAL / MAT_BRUSHED_GOLD',
      mobileNotes: 'Desplazamiento en -Y durante vista explotada.',
    },
  ],
};

export const CORE_MATERIAL_SLOTS = [
  'MAT_CORE_EMISSIVE_ORANGE',
  'MAT_SMOKED_GLASS',
  'MAT_SATIN_BLACK_METAL',
  'MAT_BRUSHED_GOLD',
  'MAT_VOID_METAL',
  'MAT_AUDIT_ETCHED',
] as const;

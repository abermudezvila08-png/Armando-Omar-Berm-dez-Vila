# Estructura de Directorios y Organización 3D GLB — KATEDRAL

Guía técnica para **KATEDRAL_CORE** y **KATEDRAL_ARCHITECTURE**, compatible con **GLB / glTF 2.0** y optimizada para dispositivos móviles.

## 1. Estructura de directorios

```text
/
├── assets/
│   ├── models/
│   │   ├── core/                     # Fuente DCC y variantes LOD de KATEDRAL_CORE
│   │   └── architecture/             # Fuente DCC y bloques modulares de KATEDRAL_ARCHITECTURE
│   ├── textures/
│   │   └── mobile/                   # Mapas PBR ≤ 512px (KTX2/Basis, sRGB / lineal)
│   └── exports/
│       └── glb/                      # Salidas .glb / .gltf (Draco / Meshopt para móvil)
└── src/
    ├── components/
    │   ├── KatedralViewport.tsx      # Host WebGL aislado, cámara, raycasting y API GLB
    │   ├── BottomDock.tsx            # Dock colapsable (Secuencia, Núcleo, Pistas)
    │   └── DeliverablesModal.tsx     # Exportaciones, Estructura GLB, Pistas y Procedencia
    └── katedral/
        ├── core/
        │   ├── index.ts              # Punto de entrada del módulo KATEDRAL_CORE
        │   └── coreHierarchy.ts      # Árbol de nodos, pivotes, LODs y slots de material
        ├── architecture/
        │   ├── index.ts              # Punto de entrada del módulo KATEDRAL_ARCHITECTURE
        │   └── architectureHierarchy.ts
        ├── mobile/
        │   └── mobileBudget.ts       # Presupuestos Estudio vs Móvil y reglas GLB
        ├── scene/
        │   ├── materials.ts          # Librería PBR procedural y texturas anisótropas
        │   ├── buildLighting.ts      # RoomEnvironment + 3 puntos + softboxes GPU
        │   ├── buildCore.ts          # Construcción procedural KATEDRAL_CORE
        │   ├── buildArchitecture.ts  # Construcción procedural KATEDRAL_ARCHITECTURE
        │   ├── buildNodes.ts         # KATEDRAL_NODES (cápsulas y conductos)
        │   ├── buildMysteries.ts     # KATEDRAL_MYSTERIES (KAT-02, 03, 04, 06)
        │   ├── buildBranding.ts      # VTS_BRANDING
        │   ├── dropQuestLayer.ts     # DROP_QUEST_LAYER (capa raycast 1)
        │   └── cinematicTimeline.ts  # Director de 60s (6 actos)
        ├── data/
        │   ├── cinematicActs.ts
        │   ├── dropQuestData.ts
        │   └── provenance.ts         # Clasificación A / B / C / D
        └── exporters/
            ├── glbCompatibility.ts   # Auditoría y saneamiento no destructivo GLB
            └── exportEngine.ts       # GLTFExporter, capturas reales y WebM
```

## 2. Jerarquía de objetos 3D (compatible GLB)

### `KATEDRAL_CORE` (pivote centrado en `Y = +6.4 m`)
- `CORE_HEART_PLASMA` — Shader Fresnel en vivo; al exportar GLB se sustituye en el clon por `MeshStandardMaterial` emisivo.
- `CORE_INNER_CORONA` — Anillo ecuatorial ligero (`LOD0`).
- `CORE_INNER_LATTICE`
  - `CORE_GEODESIC_EDGES` (`LineSegments`, solo WebGL; extruir en Blender para master offline).
  - `CORE_LATTICE_VERTICES` (`InstancedMesh`, 1 draw call).
- `CORE_VTS_EMBLEM`
  - `CORE_VTS_CHEVRON_FRONT` / `CORE_VTS_CHEVRON_BACK` (geometría extruida compartida).
- `CORE_GIMBAL_RINGS`
  - `CORE_RING_INNER`, `CORE_RING_MIDDLE`, `CORE_RING_OUTER` (pivote `axis-center`).
- `CORE_OUTER_SHELL_PETALS`
  - `CORE_PETAL_KAT01_APERTURE` (abertura asimétrica `KAT-01`).
  - `CORE_PETAL_R0_C1..R1_C3` (7 pétalos articulables).
- `CORE_POLE_NORTH` / `CORE_POLE_SOUTH`.

### `KATEDRAL_ARCHITECTURE` (apoyada en `Y = 0`)
- `ARCH_ABYSS_BASE`, `ARCH_CENTRAL_DAIS_OUTER`, `ARCH_CENTRAL_DAIS_MID`, `ARCH_CENTRAL_DAIS_INNER`.
- `ARCH_FLOOR_CALIBRATION_GRID` (`Y +0.04`, `polygonOffset`) y `ARCH_CORE_CONTACT_SHADOW`.
- `ARCH_ORBITAL_GALLERY_WALKWAY`, `ARCH_BRIDGE_1..4`.
- `ARCH_COLUMN_1..8` (pivote `bottom-center`, geometría compartida) y `ARCH_VAULT_RIB_1..8`.
- `ARCH_OCULUS_CROWN`, `ARCH_ORBITAL_RING_MID`, `ARCH_ORBITAL_RING_UPPER`.
- `ARCH_ENTRANCE_PORTAL_PUERTAS` (`PORTAL_DOOR_LEFT`, `PORTAL_DOOR_RIGHT`).
- `ARCH_ATMOSPHERIC_PARTICLES` (solo WebGL; reducido de 560 a 220 puntos en móvil).
- `ARCH_EXPANSION_SOCKETS_RESERVED` (bahías despejadas para futuras ampliaciones).

## 3. Presupuestos de rendimiento móvil vs estudio

| Parámetro | Estudio (Desktop GPU) | Móvil optimizado |
| --- | --- | --- |
| DPR máximo | `2.0` | `1.25` |
| Shadow map | `2048 × 2048` | `1024 × 1024` |
| Bloom / Transmission | Activos | Desactivados (alpha BLEND) |
| Partículas | `560` | `220` |
| Texturas PBR | ≤ `1024 px` | ≤ `512 px` |
| Triángulos objetivo | ≤ `180 000` | ≤ `65 000` |
| Draw calls objetivo | ≤ `160` | ≤ `75` |
| Compresión GLB | Binario sin pérdida | Draco / Meshopt + KTX2 |

## 4. Saneamiento automático antes de exportar `.glb`

El módulo `src/katedral/exporters/glbCompatibility.ts` genera un **clon temporal** sin alterar la escena activa para:
1. Convertir `ShaderMaterial` personalizados en `MeshStandardMaterial` emisivos glTF 2.0.
2. Adaptar cristales con `transmission` a transparencia estándar para evitar fallos en visores móviles.
3. Omitir proxies invisibles de raycasting (`DROP_QUEST_HIT_*`), `LineSegments` y `Points`.
4. Contar mallas, `InstancedMesh` y triángulos reales estimados antes de descargar.

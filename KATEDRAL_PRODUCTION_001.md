# KATEDRAL — The Sealed World (Producción 001)

Representación tridimensional cinematográfica e interactiva de **KATEDRAL**, núcleo conceptual del ecosistema **VERBUM Tech Solution (VTS)**, preparada como escenario arquitectónico de exploración para **DROP QUEST**.

## Estructura de recursos en la escena 3D

Los módulos y grupos exportables (`.glb` / `.gltf`) respetan la separación exigida:

- `KATEDRAL_CORE` — `src/katedral/scene/buildCore.ts` (esfera hueca multicapa, 7 pétalos de cristal ahumado articulables, abertura asimétrica `KAT-01`, 3 anillos concéntricos grabados, entramado geodésico, emblema VTS y núcleo luminoso con shader Fresnel).
- `KATEDRAL_ARCHITECTURE` — `src/katedral/scene/buildArchitecture.ts` (plataforma escalonada de obsidiana, retícula radial con `polygonOffset`, sombra de contacto suave, 8 columnas nervadas con arcos curvos, 4 pasarelas radiales, anillos orbitales, portón acanalado inspirado en `#puertas` y partículas atmosféricas).
- `KATEDRAL_NODES` — `src/katedral/scene/buildNodes.ts` (cápsulas transparentes periféricas activas y latentes, conductos cian/oro continuos e interrumpidos y bahía reservada para futuras ampliaciones).
- `KATEDRAL_MYSTERIES` — `src/katedral/scene/buildMysteries.ts` (`KAT-02` anillo de auditoría con bloques apagados/desplazados, `KAT-03` cámara de acceso del propietario sin credenciales, `KAT-04` cámara de memoria/diario con 7 láminas, `KAT-06` símbolo geométrico incompleto).
- `DROP_QUEST_LAYER` — `src/katedral/data/dropQuestData.ts` y `src/katedral/scene/dropQuestLayer.ts` (bus de eventos, proxies de raycasting en capa 1, registro local en `localStorage`, sin base de datos real ni soluciones).
- `VTS_BRANDING` — `src/katedral/scene/buildBranding.ts` (emblema VTS en suelo y sobre dintel) y títulos del Acto VI en `src/App.tsx`.
- `CINEMATIC_CAMERAS` — `src/katedral/scene/cinematicTimeline.ts` y `src/katedral/data/cinematicActs.ts` (secuencia de 60 segundos dividida en 6 actos y 7 presets configurables).
- `LIGHTING` — `src/katedral/scene/buildLighting.ts` (`RoomEnvironment`, luz clave cálida con sombras suaves, relleno hemisférico frío, contra púrpura, luz puntual del núcleo y softboxes `RectAreaLight` en GPU).
- `EXPORTS` — `src/katedral/exporters/exportEngine.ts` (exportador `GLB` / `glTF`, captura PNG real verificando `maxTextureSize`, grabador WebM `24/30 fps`, esquemas JSON y guía Markdown).

## Inspección de referencia (`https://katedral.onrender.com`)

Elementos públicos observados directamente (Categoría **A**):

- Paleta: obsidiana `#0a0b0e` / `#0f0d14` / `#131118`, bordes `#262233`, texto `#e9e6f2` / `#a49ec2`, naranja `#ff7a1a`, oro `#f0b429`, púrpura `#8b5cf6`, cian tenue `#37c8e0`.
- Tipografías: `Plus Jakarta Sans` y `JetBrains Mono`.
- Etiquetas públicas: `KATEDRAL · VTS`, `núcleo sellado`, `núcleo cifrado · auditoría encadenada · acceso del propietario`, `Ecosistema VERBUM`, `Comunicación y diario`, `Mesa`, `bóveda de repos con candado propio`, `catálogo`, `laboratorio`, `evidencias`, `tienda`, `sentinel`.
- Motivo visual de entrada: puertas verticales acanaladas oscuras con filos dorados (`#puertas`) y leyenda `VERBUM TECH SOLUTION`.
- Nota: no se extrajeron ni incluyeron credenciales, datos privados ni funciones de backend; tampoco se implementa chatbot alguno para `Fo`.

## Alcance técnico y honestidad de resolución 8K

- La estética del núcleo cifrado y del anillo de auditoría es **conceptual y narrativa**; no demuestra seguridad criptográfica real.
- Ningún enigma (`KAT-01` a `KAT-06`) tiene solución definida en esta Producción 001.
- La exportación de capturas PNG nunca reescala artificialmente una imagen pequeña para simular 8K: consulta `renderer.capabilities.maxTextureSize` y reporta exactamente la resolución real conseguida. Para un master 7680×4320 sin límites de navegador, exporta `katedral_production_001.glb` e impórtalo en Blender (Cycles) o Unreal Engine.

## Instalación y ejecución

```bash
npm install
npm run dev      # Servidor local en http://localhost:3000
npm run build    # Compilación de producción
```

## Atajos de teclado

- `H`: ocultar / mostrar barra de controles (modo cine limpio).
- `Espacio`: reproducir / pausar la secuencia de 60 segundos.
- `Esc`: cerrar el panel de entregables y procedencia.

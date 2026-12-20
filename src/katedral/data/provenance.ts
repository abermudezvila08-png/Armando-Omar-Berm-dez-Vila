import { ProvenanceCategory, ProvenanceItem } from '../types';

export const PROVENANCE_LABELS: Record<ProvenanceCategory, { short: string; title: string }> = {
  A: {
    short: 'A · Web',
    title: 'Observado en katedral.onrender.com',
  },
  B: {
    short: 'B · Doc.',
    title: 'Documentación adicional / Brief',
  },
  C: {
    short: 'C · Arte',
    title: 'Elemento artístico conceptual 3D',
  },
  D: {
    short: 'D · Enigma',
    title: 'Narrativa pendiente de definición',
  },
};

export const PROVENANCE_ITEMS: ProvenanceItem[] = [
  {
    id: 'PROV-A1',
    category: 'A',
    label: 'Identidad cromática y tipográfica',
    detail:
      'Obsidiana (#0a0b0e / #131118), líneas #262233, oro cálido (#f0b429), naranja (#ff7a1a), púrpura (#8b5cf6), cian tenue (#37c8e0) y fuentes Plus Jakarta Sans + JetBrains Mono.',
    source: 'https://katedral.onrender.com (HTML/CSS público)',
  },
  {
    id: 'PROV-A2',
    category: 'A',
    label: 'Etiquetas públicas de estado y pie',
    detail:
      'Encabezado «KATEDRAL · VTS», indicador «núcleo sellado» y pie «núcleo cifrado · auditoría encadenada · acceso del propietario».',
    source: 'https://katedral.onrender.com (HTML público)',
  },
  {
    id: 'PROV-A3',
    category: 'A',
    label: 'Portón de entrada acanalado (#puertas)',
    detail:
      'La animación pública de apertura utiliza hojas verticales oscuras con filos dorados y la leyenda VERBUM TECH SOLUTION, traducidas aquí a portales arquitectónicos 3D.',
    source: 'https://katedral.onrender.com (estilo #puertas)',
  },
  {
    id: 'PROV-A4',
    category: 'A',
    label: 'Módulos mencionados y Mesa',
    detail:
      'Metadatos públicos citan bóveda de repositorios con candado propio, núcleo, ecosistema, catálogo, laboratorio, evidencias, tienda, sentinel, Mesa, «Ecosistema VERBUM» y «Comunicación y diario».',
    source: 'https://katedral.onrender.com (meta description y #mesa)',
  },
  {
    id: 'PROV-A5',
    category: 'A',
    label: 'Nota de alcance sobre el copiloto «Fo»',
    detail:
      'La web pública incluye un acceso visual al elemento «Fo». No se implementa ningún chatbot ni IA inventada en esta producción 3D.',
    source: 'https://katedral.onrender.com (botón público #foCop)',
  },
  {
    id: 'PROV-B1',
    category: 'B',
    label: 'Producción 001 y frase de cierre',
    detail:
      'Estructura de seis actos (60 s), objetivo 8K UHD 16:9, entrega móvil y cierre «CADA CONEXIÓN ABRE UNA POSIBILIDAD.»',
    source: 'Brief maestro de producción VTS',
  },
  {
    id: 'PROV-B2',
    category: 'B',
    label: 'Separación modular de recursos',
    detail:
      'Organización del grafo de escena en KATEDRAL_CORE, KATEDRAL_ARCHITECTURE, KATEDRAL_NODES, KATEDRAL_MYSTERIES, DROP_QUEST_LAYER, VTS_BRANDING, CINEMATIC_CAMERAS, LIGHTING y EXPORTS.',
    source: 'Brief maestro de producción VTS',
  },
  {
    id: 'PROV-C1',
    category: 'C',
    label: 'Catedral tecnológica radial y esfera hueca',
    detail:
      'Plataforma escalonada de obsidiana, ocho arcos nervados, anillos orbitales, pasarelas radiales y coraza esférica de cristal ahumado con pétalos articulables.',
    source: 'Diseño arquitectónico 3D conceptual',
  },
  {
    id: 'PROV-C2',
    category: 'C',
    label: 'Bahías vacías y arquitectura abierta',
    detail:
      'Espacios periféricos deliberadamente despejados en el anillo exterior para futuras ampliaciones sin reconstruir la escena base.',
    source: 'Diseño arquitectónico 3D conceptual',
  },
  {
    id: 'PROV-D1',
    category: 'D',
    label: 'Enigmas ambientales KAT-01 a KAT-06',
    detail:
      'La abertura asimétrica del núcleo, los huecos del anillo de auditoría, la cámara de acceso, las láminas del diario, los conductos apagados y el símbolo incompleto son propuestas narrativas sin solución definida.',
    source: 'Capa preparatoria DROP QUEST (no implementado en backend)',
  },
];

export function buildProvenanceMarkdown(): string {
  const lines = [
    '# KATEDRAL — The Sealed World (Producción 001)',
    '',
    '## Aviso de alcance técnico',
    '- Esta experiencia es una representación arquitectónica y cinematográfica **conceptual**.',
    '- La estética del «núcleo cifrado» o la «auditoría encadenada» **no constituye prueba de seguridad técnica**.',
    '- No existen contraseñas, credenciales, bases de datos reales ni modificaciones sobre `https://katedral.onrender.com`.',
    '',
    '## Clasificación de elementos (A / B / C / D)',
    '',
  ];

  (['A', 'B', 'C', 'D'] as ProvenanceCategory[]).forEach((cat) => {
    lines.push(`### ${PROVENANCE_LABELS[cat].short} — ${PROVENANCE_LABELS[cat].title}`);
    PROVENANCE_ITEMS.filter((item) => item.category === cat).forEach((item) => {
      lines.push(`- **${item.label}** (${item.id}): ${item.detail} — *Fuente: ${item.source}*`);
    });
    lines.push('');
  });

  lines.push(
    '## Instalación y ejecución local',
    '1. Instalar dependencias: `npm install`',
    '2. Entorno de desarrollo: `npm run dev` (puerto 3000)',
    '3. Compilación de producción: `npm run build`',
    '',
    '## Nota sobre resolución 8K UHD (7680 × 4320)',
    'La captura directa en navegador consulta `renderer.capabilities.maxTextureSize` y el límite real del framebuffer WebGL.',
    'Nunca se escala artificialmente una imagen pequeña: si el hardware limita la resolución, la interfaz informa el tamaño real exacto exportado.',
    'Para renderizado offline 8K sin límites de navegador, exporte el archivo `.glb` desde la pestaña Entregables e impórtelo en Blender/Cycles o Unreal Engine manteniendo los grupos nombrados.',
  );

  return lines.join('\n');
}

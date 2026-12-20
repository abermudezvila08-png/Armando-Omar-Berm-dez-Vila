import {
  DropQuestClue,
  DropQuestDiscoveryEntry,
  DropQuestEventMap,
  NodeCapsuleSpec,
  ClueId,
} from '../types';

export const DROP_QUEST_CLUES: DropQuestClue[] = [
  {
    id: 'KAT-01',
    shortLabel: 'Núcleo',
    title: 'Pista 01 — El núcleo sellado',
    resourceGroup: 'KATEDRAL_CORE',
    narrativeStatus: 'sellado',
    provenance: 'D',
    disclaimer:
      'Representación conceptual narrativa. No acredita ni simula mecanismos criptográficos reales en KATEDRAL.',
    architecturalLocation: 'Eje central suspendido · Abertura asimétrica noreste',
    observableHint:
      'Un segmento de la coraza exterior no coincide con el entramado interior. La cavidad vacía sugiere un volumen que todavía no forma parte de esta vista.',
    futureHooks: [
      'onCoreSegmentInspected',
      'onApertureAlignmentQuery',
      'unlockInnerFragmentSlot',
    ],
    anchor: { x: 2.3, y: 7.4, z: 2.1 },
    cameraPosition: { x: 8.6, y: 9.2, z: 8.4 },
    cameraTarget: { x: 0.4, y: 6.4, z: 0.2 },
    accentHex: '#ff7a1a',
    solutionDefined: false,
  },
  {
    id: 'KAT-02',
    shortLabel: 'Auditoría',
    title: 'Pista 02 — La auditoría encadenada',
    resourceGroup: 'KATEDRAL_MYSTERIES',
    narrativeStatus: 'fragmentado',
    provenance: 'D',
    disclaimer:
      'Metáfora espacial inspirada en el concepto público «auditoría encadenada». No ejecuta validación ni registro real.',
    architecturalLocation: 'Anillo ecuatorial exterior · 24 bloques escalonados',
    observableHint:
      'La mayoría de los eslabones mantienen un trazo dorado continuo, pero tres bloques permanecen apagados y dos están desplazados fuera del eje nominal.',
    futureHooks: [
      'onAuditBlockFocused',
      'registerSequenceOrderAttempt',
      'readChainGapState',
    ],
    anchor: { x: -5.6, y: 6.4, z: 4.5 },
    cameraPosition: { x: -13.2, y: 10.6, z: 11.4 },
    cameraTarget: { x: -2.2, y: 6.2, z: 1.8 },
    accentHex: '#f0b429',
    solutionDefined: false,
  },
  {
    id: 'KAT-03',
    shortLabel: 'Cámara de acceso',
    title: 'Pista 03 — El acceso del propietario',
    resourceGroup: 'KATEDRAL_MYSTERIES',
    narrativeStatus: 'restringido',
    provenance: 'D',
    disclaimer:
      'Representa únicamente la distinción arquitectónica entre observar y acceder. No contiene contraseñas, claves ni datos privados.',
    architecturalLocation: 'Cuadrante noroeste · Monolito con puertas acanaladas',
    observableHint:
      'Esta cámara elevada rompe la simetría de las pasarelas públicas. Su umbral dorado permanece cerrado ante un pedestal sin iluminación.',
    futureHooks: [
      'onOwnerChamberApproached',
      'checkNarrativeClearanceFlag',
      'openSealPreviewState',
    ],
    anchor: { x: -12.6, y: 3.1, z: -12.6 },
    cameraPosition: { x: -22.5, y: 8.2, z: -3.2 },
    cameraTarget: { x: -12.0, y: 2.8, z: -12.0 },
    accentHex: '#8b5cf6',
    solutionDefined: false,
  },
  {
    id: 'KAT-04',
    shortLabel: 'Diario',
    title: 'Pista 04 — Cámara de memoria y diario',
    resourceGroup: 'KATEDRAL_MYSTERIES',
    narrativeStatus: 'incompleto',
    provenance: 'D',
    disclaimer:
      'Propuesta de narrativa ambiental basada en el módulo público «Comunicación y diario». Sin registros reales conectados.',
    architecturalLocation: 'Galería noreste · Siete láminas suspendidas',
    observableHint:
      'Cuatro láminas conservan trazos luminosos parciales y marcas temporales; tres permanecen oscuras como espacios reservados para futuros capítulos.',
    futureHooks: [
      'onMemorySlabSelected',
      'emitChronicleEntryRead',
      'listReservedMemorySlots',
    ],
    anchor: { x: 12.6, y: 3.4, z: -12.4 },
    cameraPosition: { x: 22.8, y: 7.8, z: -3.6 },
    cameraTarget: { x: 11.8, y: 3.2, z: -11.6 },
    accentHex: '#f0b429',
    solutionDefined: false,
  },
  {
    id: 'KAT-05',
    shortLabel: 'Red',
    title: 'Pista 05 — La red de conexiones',
    resourceGroup: 'KATEDRAL_NODES',
    narrativeStatus: 'inactivo',
    provenance: 'D',
    disclaimer:
      'Visualización artística de nodos y enlaces potenciales. No representa integraciones de red ni servicios activos.',
    architecturalLocation: 'Anillo orbital periférico · Cápsulas y conductos',
    observableHint:
      'Varios enlaces cian convergen hacia el núcleo, pero otros se interrumpen en mitad del vacío apuntando hacia bahías deliberadamente sin construir.',
    futureHooks: [
      'onNodeCapsuleInspected',
      'queryDormantConduitState',
      'toggleExpansionBayMarker',
    ],
    anchor: { x: 17.5, y: 2.6, z: 7.2 },
    cameraPosition: { x: 25.0, y: 12.8, z: 18.8 },
    cameraTarget: { x: 9.0, y: 3.5, z: 2.5 },
    accentHex: '#37c8e0',
    solutionDefined: false,
  },
  {
    id: 'KAT-06',
    shortLabel: 'Símbolo',
    title: 'Pista 06 — El símbolo incompleto',
    resourceGroup: 'KATEDRAL_MYSTERIES',
    narrativeStatus: 'reservado',
    provenance: 'D',
    disclaimer:
      'Motivo geométrico inacabado cuya interpretación queda reservada para etapas posteriores de DROP QUEST.',
    architecturalLocation: 'Incrustación del suelo, óculo superior y núcleo (Acto V)',
    observableHint:
      'Tres aristas doradas idénticas reaparecen en escalas distintas. En ningún punto de esta producción se muestra el cuarto segmento que cerraría la figura.',
    futureHooks: [
      'onGlyphOccurrenceSpotted',
      'recordGlyphPerspectiveAngle',
      'evaluateSealCompletionState',
    ],
    anchor: { x: 0, y: 0.45, z: 7.8 },
    cameraPosition: { x: 0.5, y: 15.2, z: 21.0 },
    cameraTarget: { x: 0, y: 4.8, z: 0 },
    accentHex: '#f0b429',
    solutionDefined: false,
  },
];

export const NODE_CAPSULE_SPECS: NodeCapsuleSpec[] = [
  {
    id: 'NODE-ECOSYSTEM',
    label: 'Ecosistema',
    angleDeg: 0,
    radius: 19.5,
    active: true,
    connectedToCore: true,
    provenance: 'A',
    accentHex: '#f0b429',
    note: 'Grupo público observado en la mesa de KATEDRAL.',
  },
  {
    id: 'NODE-LAB',
    label: 'Laboratorio',
    angleDeg: 45,
    radius: 19.5,
    active: true,
    connectedToCore: true,
    provenance: 'A',
    accentHex: '#37c8e0',
    note: 'Referenciado en metadatos públicos de Katedral VTS.',
  },
  {
    id: 'NODE-CATALOG',
    label: 'Catálogo',
    angleDeg: 90,
    radius: 19.5,
    active: false,
    connectedToCore: false,
    provenance: 'A',
    accentHex: '#8b5cf6',
    note: 'Concepto observado; cápsula en estado conceptual latente.',
  },
  {
    id: 'NODE-EVIDENCE',
    label: 'Evidencias',
    angleDeg: 135,
    radius: 19.5,
    active: true,
    connectedToCore: true,
    provenance: 'A',
    accentHex: '#ff7a1a',
    note: 'Área mencionada en la descripción pública; sin conexión real.',
  },
  {
    id: 'NODE-STORE',
    label: 'Tienda',
    angleDeg: 180,
    radius: 19.5,
    active: false,
    connectedToCore: false,
    provenance: 'A',
    accentHex: '#37c8e0',
    note: 'Cápsula periférica en reposo; enlace incompleto hacia el vacío.',
  },
  {
    id: 'NODE-SENTINEL',
    label: 'Sentinel',
    angleDeg: 225,
    radius: 19.5,
    active: true,
    connectedToCore: true,
    provenance: 'A',
    accentHex: '#8b5cf6',
    note: 'Mencionado públicamente; representado como nodo de observación.',
  },
  {
    id: 'NODE-VAULT',
    label: 'Bóveda',
    angleDeg: 270,
    radius: 19.5,
    active: false,
    connectedToCore: false,
    provenance: 'A',
    accentHex: '#f0b429',
    note: 'Referencia simbólica a la bóveda de repositorios; sin credenciales.',
  },
  {
    id: 'NODE-EXPANSION',
    label: 'Bahía reservada',
    angleDeg: 315,
    radius: 19.5,
    active: false,
    connectedToCore: false,
    provenance: 'C',
    accentHex: '#37c8e0',
    note: 'Espacio deliberadamente vacío reservado para futuras ampliaciones.',
  },
];

const STORAGE_KEY = 'katedral_vts_drop_quest_log_v1';

export class DropQuestEventBus {
  private listeners = new Map<
    keyof DropQuestEventMap,
    Set<(payload: unknown) => void>
  >();

  on<K extends keyof DropQuestEventMap>(
    event: K,
    handler: (payload: DropQuestEventMap[K]) => void,
  ): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    const wrapped = handler as (payload: unknown) => void;
    set.add(wrapped);
    return () => {
      set?.delete(wrapped);
    };
  }

  emit<K extends keyof DropQuestEventMap>(event: K, payload: DropQuestEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((handler) => handler(payload));
  }
}

export function loadDiscoveryLog(): DropQuestDiscoveryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is DropQuestDiscoveryEntry =>
        item && typeof item.clueId === 'string' && typeof item.observedAt === 'string',
    );
  } catch {
    return [];
  }
}

export function saveDiscoveryEntry(entry: DropQuestDiscoveryEntry): DropQuestDiscoveryEntry[] {
  const existing = loadDiscoveryLog();
  const already = existing.some((item) => item.clueId === entry.clueId);
  const next = already
    ? existing.map((item) => (item.clueId === entry.clueId ? { ...item, ...entry } : item))
    : [entry, ...existing];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues in restricted iframes.
  }
  return next;
}

export function clearDiscoveryLog(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function getClueById(id: ClueId): DropQuestClue {
  return DROP_QUEST_CLUES.find((clue) => clue.id === id) ?? DROP_QUEST_CLUES[0];
}

export function buildDropQuestSchemaExport() {
  return {
    schema: 'vts.drop_quest.foundation.v1',
    production: 'Production 001 — KATEDRAL: The Sealed World',
    persistenceMode: 'localStorage-only (no live database or credentials)',
    solutionsIncluded: false,
    events: [
      'clue:hovered',
      'clue:selected',
      'clue:observed',
      'act:changed',
      'core:explodedChanged',
      'scene:ready',
    ],
    clues: DROP_QUEST_CLUES,
    peripheralNodes: NODE_CAPSULE_SPECS,
  };
}

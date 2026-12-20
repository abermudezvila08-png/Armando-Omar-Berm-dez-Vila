import { CinematicAct } from '../types';

export const TOTAL_DURATION_SEC = 60;

export const CINEMATIC_ACTS: CinematicAct[] = [
  {
    index: 0,
    roman: 'I',
    title: 'La aparición',
    startSec: 0,
    endSec: 8,
    description:
      'La cámara atraviesa el umbral de obsidiana. La arquitectura emerge y el núcleo suspendido domina el centro.',
    defaultExplode: 0.0,
  },
  {
    index: 1,
    roman: 'II',
    title: 'Capas del núcleo',
    startSec: 8,
    endSec: 18,
    description:
      'Aproximación frontal. La esfera se abre en segmentos y revela una estructura interior deliberadamente incompleta.',
    defaultExplode: 0.85,
  },
  {
    index: 2,
    roman: 'III',
    title: 'Órbita periférica',
    startSec: 18,
    endSec: 30,
    description:
      'Movimiento orbital amplio. Cápsulas y conductos aparecen: algunos activos, otros interrumpidos en la penumbra.',
    defaultExplode: 0.45,
  },
  {
    index: 3,
    roman: 'IV',
    title: 'Interior y cámaras',
    startSec: 30,
    endSec: 42,
    description:
      'Recorrido por pasarelas junto al acceso del propietario, la cámara del diario y las interrupciones del anillo de auditoría.',
    defaultExplode: 0.25,
  },
  {
    index: 4,
    roman: 'V',
    title: 'El símbolo incompleto',
    startSec: 42,
    endSec: 53,
    description:
      'Regreso al núcleo. Las conexiones se iluminan parcialmente y el glifo inacabado se insinúa durante unos instantes.',
    defaultExplode: 0.62,
  },
  {
    index: 5,
    roman: 'VI',
    title: 'KATEDRAL',
    startSec: 53,
    endSec: 60,
    description:
      'La arquitectura completa queda suspendida ante la cámara en composición 16:9 junto a la firma de VERBUM Tech Solution.',
    defaultExplode: 0.12,
  },
];

export function getActForTime(timeSec: number): CinematicAct {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC, timeSec));
  for (let i = CINEMATIC_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= CINEMATIC_ACTS[i].startSec) {
      return CINEMATIC_ACTS[i];
    }
  }
  return CINEMATIC_ACTS[0];
}

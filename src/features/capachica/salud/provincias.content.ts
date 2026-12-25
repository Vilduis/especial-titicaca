import type { ProvinceId } from './provincias.paths'

export const mapaProvincias = {
  image: 'media/capachica/salud/mapa-seleccion.webp',
  label: 'Mapa de las provincias de Puno',
  hint: 'Haz clic en cada provincia para conocer más información',
  touchTitle: 'Toca una provincia',
  touchHint: 'Toca una provincia en el mapa para seleccionarla',
  enter: 'Entrar',
} as const

const pointHint = 'Haz clic en cualquier punto para conocer más información por color'
// Each sentence was drawn at the foot of its map; Chucuito's says something else.
const notes: Partial<Record<ProvinceId, string>> = { chucuito: 'No se ha registrado presencia de minería' }

export const vistaProvincia = {
  image: (id: ProvinceId) => `media/capachica/salud/provincia-${id}.webp`,
  hint: (id: ProvinceId) => notes[id] ?? pointHint,
  showLegend: 'Ver leyenda',
  hideLegend: 'Ocultar leyenda',
} as const

export const sectores = [
  { id: 'salud', label: 'SÉCTOR SALUD' },
  { id: 'mineria', label: 'SÉCTOR MINERÍA' },
] as const

export type Sector = (typeof sectores)[number]['id']

export const zonas = [
  { id: 'segura', label: 'ZONA SEGURA', subtitle: 'Hospital (II-1/II-2/II-E)' },
  { id: 'riesgo', label: 'ZONA RIESGO MEDIO', subtitle: 'Centro de Salud y Centro c/especialidades' },
  { id: 'critica', label: 'ZONA CRÍTICA', subtitle: 'Posta básica y Puesto c/médico' },
] as const

export const mineria = [
  { id: 'formal', label: 'MINERÍA FORMAL REGISTRADA', name: 'Minería formal registrada' },
  { id: 'informal', label: 'MINERÍA INFORMAL (REINFO)', name: 'Minería informal (REINFO)' },
] as const

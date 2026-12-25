// Transcribed without reinterpretation from 03-MapaTiticaca/mapData.ts.
// Coordinates are percentages of the original 1920 × 1080 desktop map.
export const levels = {
  critical: { color: '#E91E8C', label: 'Crítico', description: 'Relaves mineros, drenaje ácido' },
  high: { color: '#F06292', label: 'Alto', description: 'Daño bacteriológico' },
  moderate: { color: '#CE93D8', label: 'Moderado', description: 'Excedencias menores de uso urbano' },
  none: { color: '#90A4AE', label: 'Sin excedencias', description: 'No se registran excedencias' },
} as const

export const basins = [
  { id: 'azangaro', name: 'Cuenca Azángaro', short: 'Azángaro', contaminant: 'Mercurio', value: '2.15 mg/L', reference: '2153 veces', level: 'critical', x: 30.5, y: 8.5 },
  { id: 'lagunillas', name: 'Cuenca Lagunillas', short: 'Lagunillas', contaminant: 'Hierro', value: '2.67 mg/L', reference: '0.6 veces', level: 'none', x: 30.5, y: 57 },
  { id: 'pucara', name: 'Cuenca Pucará', short: 'Pucará', contaminant: 'Hierro', value: '128.07 mg/L', reference: '25.6 veces', level: 'high', x: 25.5, y: 11.5 },
  { id: 'ilave', name: 'Cuenca Ilave', short: 'Ilave', contaminant: 'Arsénico', value: '0.03 mg/L', reference: '3.4 veces', level: 'moderate', x: 41.5, y: 81.5 },
  { id: 'illpa', name: 'Cuenca Illpa', short: 'Illpa', contaminant: 'Aluminio', value: '13.13 mg/L', reference: '2.6 veces', level: 'moderate', x: 26.5, y: 41.5 },
  { id: 'suches', name: 'Cuencas Suches', short: 'Suches', contaminant: 'Aluminio', value: '40.28 mg/L', reference: '5.0 veces', level: 'high', x: 45.5, y: 7 },
  { id: 'ramis', name: 'Intercuenca Ramis', short: 'Ramis', contaminant: 'Hierro', value: '178.05 mg/L', reference: '35.6 veces', level: 'critical', x: 35.5, y: 24 },
  { id: 'huancane', name: 'Cuenca Huancané', short: 'Huancané', contaminant: 'Cobre', value: '3.00 mg/L', reference: '15 veces', level: 'high', x: 47, y: 12.5 },
] as const

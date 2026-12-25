// Source: original public/images/cuencas2.png … cuencas8.png.
// Coata's four in-situ records remain separate, as in the original graphic.
export const discharges = [
  { id: 'suches', name: 'Suches', frame: 2, total: 10, waste: 1, municipal: 2, mining: 7, industrial: 0 },
  { id: 'huancane', name: 'Huancané', frame: 3, total: 31, waste: 7, municipal: 22, mining: 1, industrial: 1 },
  { id: 'azangaro', name: 'Azángaro', frame: 4, total: 40, waste: 7, municipal: 25, mining: 8, industrial: 0 },
  { id: 'pucara', name: 'Pucará', frame: 5, total: 21, waste: 3, municipal: 15, mining: 0, industrial: 3 },
  { id: 'coata', name: 'Coata', frame: 6, total: 23, waste: 7, municipal: 10, mining: 2, industrial: 0, inSitu: 4 },
  { id: 'illpa', name: 'Illpa', frame: 7, total: 7, waste: 4, municipal: 3, mining: 0, industrial: 0 },
  { id: 'ilave', name: 'Ilave', frame: 8, total: 16, waste: 3, municipal: 13, mining: 0, industrial: 0 },
] as const

export const dischargeCategories = [
  { key: 'waste', label: 'Botadero de residuos sólidos', color: '#89a1ae' },
  { key: 'municipal', label: 'Vertimientos municipales', color: '#607982' },
  { key: 'mining', label: 'Vertimientos mineros caudal', color: '#11a388' },
  { key: 'industrial', label: 'Vertimiento industrial', color: '#bd3884' },
] as const

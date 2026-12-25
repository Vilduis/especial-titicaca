import type { ProvinceId } from './provincias.paths'

export type Zona = 'segura' | 'riesgo' | 'critica'

export interface Ficha {
  zona: Zona
  provincia: string
  cantidadTotal: number
  activo: number
  desactivado: number
  categoria: string
  clasificacion: string
}

export interface Mina {
  x: number
  y: number
  tipo: 'formal' | 'informal'
  nombre: string
  eessMasCercano: string
  distanciaKm: number
  descripcion?: string
}

interface Provincia {
  fichas: readonly Ficha[]
  /** x, y on the province map's 1920×1080, and the zone of the post. */
  salud: readonly (readonly [number, number, Zona])[]
  minas: readonly Mina[]
}

// Copied as published: names, figures and asterisks are not corrected here.
export const datos = {
  'el-collao': {
    fichas: [
      { zona: 'critica', provincia: 'El Collao', cantidadTotal: 39, activo: 39, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'Puestos de salud o postas de salud' },
      { zona: 'riesgo', provincia: 'El Collao', cantidadTotal: 14, activo: 14, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'El Collao', cantidadTotal: 1, activo: 1, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [709, 655, 'critica'], [902, 981, 'critica'], [927, 956, 'critica'], [983, 964, 'critica'], [982, 896, 'critica'],
      [1006, 861, 'critica'], [1034, 820, 'critica'], [884, 784, 'critica'], [822, 656, 'critica'], [839, 651, 'critica'],
      [872, 506, 'critica'], [961, 630, 'critica'], [972, 635, 'riesgo'], [1072, 605, 'critica'], [1006, 480, 'critica'],
      [1036, 454, 'critica'], [1061, 451, 'critica'], [1005, 400, 'critica'], [983, 400, 'critica'], [970, 197, 'riesgo'],
      [985, 194, 'riesgo'], [1006, 130, 'segura'], [1012, 271, 'critica'], [1006, 250, 'critica'], [1017, 214, 'critica'],
      [1044, 219, 'critica'], [1049, 201, 'critica'], [1038, 193, 'critica'], [1012, 139, 'critica'], [1009, 129, 'critica'],
      [1017, 139, 'riesgo'], [1005, 143, 'riesgo'], [1040, 137, 'critica'], [1073, 151, 'riesgo'], [1081, 180, 'critica'],
      [1085, 177, 'critica'], [1100, 167, 'critica'], [1042, 89, 'critica'], [1074, 79, 'critica'], [1095, 86, 'critica'],
      [1132, 74, 'critica'], [1143, 95, 'critica'], [1121, 115, 'critica'], [1072, 98, 'riesgo'], [1111, 128, 'riesgo'],
      [954, 536, 'riesgo'],
    ],
    minas: [],
  },
  puno: {
    fichas: [
      { zona: 'critica', provincia: 'Puno', cantidadTotal: 81, activo: 81, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Puno', cantidadTotal: 37, activo: 37, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Puno', cantidadTotal: 6, activo: 6, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [584, 433, 'critica'], [597, 536, 'critica'], [786, 785, 'critica'], [901, 917, 'critica'], [970, 910, 'critica'],
      [717, 575, 'riesgo'], [684, 256, 'critica'], [714, 289, 'riesgo'], [802, 259, 'riesgo'], [792, 186, 'critica'],
      [892, 181, 'riesgo'], [970, 199, 'riesgo'], [1027, 95, 'riesgo'], [1055, 64, 'riesgo'], [1103, 38, 'critica'],
      [1158, 120, 'riesgo'], [1162, 162, 'critica'], [1178, 182, 'critica'], [1201, 146, 'critica'], [1250, 138, 'critica'],
      [1262, 223, 'critica'], [873, 266, 'critica'], [869, 364, 'critica'], [1181, 289, 'critica'], [1194, 297, 'critica'],
      [1163, 332, 'critica'], [1214, 355, 'critica'], [1257, 386, 'critica'], [1284, 357, 'critica'], [1284, 411, 'critica'],
      [1319, 428, 'critica'], [1336, 466, 'critica'], [1314, 484, 'critica'], [1094, 355, 'riesgo'], [984, 300, 'segura'],
      [1001, 310, 'segura'], [972, 326, 'segura'], [997, 326, 'riesgo'], [989, 313, 'riesgo'], [976, 312, 'riesgo'],
      [954, 306, 'riesgo'], [970, 318, 'riesgo'], [983, 330, 'riesgo'], [1019, 318, 'riesgo'], [1001, 299, 'riesgo'],
      [970, 291, 'riesgo'], [996, 347, 'critica'], [1005, 338, 'critica'], [1027, 335, 'critica'], [985, 295, 'critica'],
      [954, 284, 'critica'], [938, 287, 'critica'], [996, 452, 'critica'], [1066, 471, 'critica'], [1091, 549, 'critica'],
      [1132, 556, 'critica'], [894, 574, 'critica'], [952, 632, 'riesgo'], [976, 729, 'critica'], [1079, 730, 'critica'],
      [1088, 649, 'critica'], [1201, 678, 'critica'], [1214, 631, 'critica'], [1267, 617, 'critica'], [1283, 587, 'critica'],
      [1202, 429, 'riesgo'], [1211, 439, 'riesgo'], [1156, 428, 'critica'], [1178, 382, 'critica'], [1197, 394, 'critica'],
      [1252, 443, 'critica'], [1259, 485, 'critica'], [1275, 518, 'critica'], [1250, 509, 'critica'], [1229, 496, 'critica'],
      [1236, 516, 'critica'], [1254, 533, 'critica'],
    ],
    minas: [],
  },
  chucuito: {
    fichas: [
      { zona: 'critica', provincia: 'Chucuito', cantidadTotal: 38, activo: 38, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Chucuito', cantidadTotal: 11, activo: 11, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Chucuito', cantidadTotal: 1, activo: 1, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [855, 960, 'critica'], [881, 942, 'critica'], [967, 840, 'riesgo'], [785, 310, 'critica'], [760, 283, 'critica'],
      [922, 301, 'critica'], [931, 266, 'critica'], [843, 160, 'critica'], [850, 136, 'critica'], [860, 89, 'riesgo'],
      [862, 74, 'critica'], [950, 108, 'segura'], [931, 128, 'riesgo'], [952, 125, 'riesgo'], [1006, 113, 'critica'],
      [1014, 145, 'critica'], [1048, 162, 'critica'], [927, 139, 'critica'], [1100, 162, 'riesgo'], [1112, 205, 'critica'],
      [1130, 210, 'critica'], [1150, 218, 'critica'], [1079, 249, 'critica'], [1117, 256, 'critica'], [1176, 282, 'critica'],
      [1167, 306, 'critica'], [1195, 313, 'critica'], [1111, 326, 'critica'], [1147, 346, 'critica'], [1186, 382, 'critica'],
      [1219, 407, 'critica'], [1227, 437, 'critica'], [1280, 389, 'riesgo'], [1321, 312, 'riesgo'], [1302, 346, 'critica'],
      [1272, 330, 'critica'], [1121, 425, 'critica'], [1163, 464, 'critica'], [967, 492, 'critica'], [991, 466, 'critica'],
      [1043, 515, 'riesgo'], [1125, 621, 'riesgo'], [1128, 711, 'critica'], [1152, 678, 'critica'], [1005, 655, 'critica'],
      [1211, 546, 'critica'], [1331, 537, 'critica'], [1314, 446, 'riesgo'], [1305, 432, 'riesgo'],
    ],
    minas: [],
  },
  yunguyo: {
    fichas: [
      { zona: 'critica', provincia: 'Yunguyo', cantidadTotal: 7, activo: 7, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Yunguyo', cantidadTotal: 10, activo: 10, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Yunguyo', cantidadTotal: 1, activo: 1, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [413, 360, 'riesgo'], [504, 359, 'riesgo'], [847, 253, 'segura'], [824, 256, 'riesgo'], [758, 301, 'riesgo'],
      [1008, 270, 'critica'], [1069, 291, 'critica'], [1111, 162, 'critica'], [1045, 389, 'critica'], [1158, 400, 'riesgo'],
      [1210, 507, 'riesgo'], [1163, 837, 'riesgo'], [1113, 627, 'critica'], [1207, 166, 'riesgo'], [1315, 151, 'riesgo'],
      [1391, 104, 'riesgo'], [1447, 39, 'critica'], [1763, 325, 'critica'],
    ],
    minas: [],
  },
  'san-roman': {
    fichas: [
      { zona: 'critica', provincia: 'San Román', cantidadTotal: 24, activo: 24, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'San Román', cantidadTotal: 59, activo: 59, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'San Román', cantidadTotal: 9, activo: 9, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [704, 977, 'critica'], [592, 806, 'critica'], [1116, 501, 'critica'], [1142, 455, 'riesgo'], [1163, 455, 'riesgo'],
      [1176, 433, 'riesgo'], [1210, 467, 'riesgo'], [1215, 379, 'critica'], [1268, 403, 'critica'], [1335, 419, 'critica'],
      [1201, 151, 'critica'], [1253, 218, 'critica'], [1301, 173, 'critica'], [1368, 159, 'critica'], [1398, 85, 'critica'],
      [1478, 125, 'critica'], [1403, 164, 'riesgo'], [1467, 246, 'segura'], [1481, 250, 'segura'], [1518, 245, 'segura'],
      [1527, 219, 'segura'], [1465, 314, 'segura'], [1472, 321, 'segura'], [1395, 356, 'critica'], [1360, 287, 'critica'],
      [1582, 348, 'critica'], [1503, 366, 'riesgo'], [1433, 342, 'riesgo'], [1518, 331, 'critica'], [1523, 331, 'critica'],
      [1563, 219, 'critica'], [1537, 250, 'critica'], [1503, 224, 'critica'], [1497, 266, 'critica'], [1468, 306, 'critica'],
      [1485, 301, 'critica'], [1434, 308, 'critica'], [1505, 291, 'critica'], [1408, 256, 'riesgo'], [1422, 237, 'riesgo'],
      [1442, 240, 'riesgo'], [1445, 224, 'riesgo'], [1438, 261, 'riesgo'], [1455, 283, 'riesgo'], [1482, 275, 'riesgo'],
      [1512, 276, 'riesgo'], [1502, 313, 'riesgo'], [1545, 300, 'riesgo'], [1525, 254, 'riesgo'], [1476, 199, 'riesgo'],
      [1501, 207, 'riesgo'], [1545, 203, 'riesgo'],
    ],
    minas: [
      { x: 863, y: 646, tipo: 'formal', nombre: 'Arasi-Aruntani', eessMasCercano: 'CENTRO SALUD SANTA LUCIA (I-4)', distanciaKm: 13.6, descripcion: '*Con cobertura a 13.6 km del EESS más cercano' },
    ],
  },
  lampa: {
    fichas: [
      { zona: 'critica', provincia: 'Lampa', cantidadTotal: 21, activo: 21, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Lampa', cantidadTotal: 5, activo: 5, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Lampa', cantidadTotal: 2, activo: 2, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [860, 85, 'critica'], [929, 86, 'critica'], [931, 137, 'critica'], [985, 162, 'riesgo'], [942, 227, 'critica'],
      [876, 379, 'critica'], [782, 386, 'riesgo'], [717, 332, 'critica'], [661, 353, 'critica'], [594, 323, 'critica'],
      [432, 246, 'critica'], [430, 412, 'critica'], [1145, 466, 'critica'], [1028, 417, 'critica'], [989, 506, 'segura'],
      [1017, 505, 'segura'], [1008, 527, 'critica'], [982, 600, 'critica'], [1006, 646, 'critica'], [1009, 797, 'riesgo'],
      [1032, 694, 'critica'], [1075, 730, 'critica'], [438, 771, 'critica'], [564, 935, 'critica'], [713, 889, 'riesgo'],
      [646, 630, 'critica'], [704, 579, 'riesgo'],
    ],
    minas: [],
  },
  huancane: {
    fichas: [
      { zona: 'critica', provincia: 'Huancané', cantidadTotal: 44, activo: 40, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Huancané', cantidadTotal: 8, activo: 8, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Huancané', cantidadTotal: 1, activo: 1, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [562, 1000, 'critica'], [562, 904, 'riesgo'], [558, 827, 'critica'], [576, 793, 'critica'], [615, 709, 'critica'],
      [601, 649, 'critica'], [666, 699, 'critica'], [747, 689, 'critica'], [794, 729, 'critica'], [811, 690, 'critica'],
      [796, 659, 'critica'], [833, 638, 'critica'], [833, 602, 'critica'], [533, 730, 'riesgo'], [638, 619, 'critica'],
      [662, 596, 'critica'], [698, 569, 'critica'], [803, 572, 'segura'], [808, 591, 'riesgo'], [818, 584, 'riesgo'],
      [751, 520, 'critica'], [807, 493, 'critica'], [859, 482, 'critica'], [855, 428, 'critica'], [888, 355, 'critica'],
      [766, 396, 'riesgo'], [924, 625, 'riesgo'], [959, 662, 'critica'], [1006, 632, 'critica'], [1048, 606, 'critica'],
      [1058, 657, 'critica'], [991, 553, 'critica'], [1111, 651, 'riesgo'], [1176, 642, 'critica'], [1079, 497, 'critica'],
      [1154, 511, 'critica'], [1216, 540, 'critica'], [1064, 425, 'critica'], [1168, 229, 'critica'], [1310, 376, 'riesgo'],
    ],
    minas: [],
  },
  moho: {
    fichas: [
      { zona: 'critica', provincia: 'Moho', cantidadTotal: 13, activo: 13, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Moho', cantidadTotal: 3, activo: 3, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
    ],
    salud: [
      [349, 396, 'critica'], [346, 480, 'critica'], [374, 540, 'critica'], [526, 553, 'critica'], [547, 469, 'riesgo'],
      [678, 395, 'critica'], [847, 372, 'critica'], [988, 479, 'critica'], [1058, 584, 'critica'], [1168, 506, 'critica'],
      [787, 812, 'riesgo'], [1192, 1003, 'riesgo'], [1116, 994, 'critica'], [1036, 949, 'critica'], [1173, 883, 'critica'],
    ],
    minas: [],
  },
  azangaro: {
    fichas: [
      { zona: 'critica', provincia: 'Azángaro', cantidadTotal: 34, activo: 34, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Azángaro', cantidadTotal: 14, activo: 14, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Azángaro', cantidadTotal: 1, activo: 1, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [876, 73, 'critica'], [1012, 111, 'riesgo'], [962, 132, 'riesgo'], [738, 248, 'critica'], [799, 209, 'critica'],
      [826, 231, 'critica'], [766, 308, 'riesgo'], [718, 389, 'riesgo'], [764, 464, 'critica'], [714, 505, 'riesgo'],
      [722, 489, 'critica'], [685, 647, 'critica'], [735, 682, 'riesgo'], [758, 742, 'critica'], [792, 704, 'critica'],
      [786, 827, 'critica'], [815, 779, 'critica'], [855, 759, 'critica'], [907, 935, 'critica'], [937, 906, 'critica'],
      [916, 1009, 'critica'], [970, 969, 'riesgo'], [1006, 939, 'riesgo'], [996, 976, 'critica'], [1035, 1006, 'critica'],
      [1012, 901, 'critica'], [968, 870, 'critica'], [1049, 880, 'critica'], [1095, 871, 'critica'], [1103, 859, 'critica'],
      [1122, 832, 'critica'], [1083, 794, 'critica'], [1081, 762, 'critica'], [1043, 772, 'riesgo'], [1028, 730, 'critica'],
      [1002, 766, 'critica'], [958, 767, 'riesgo'], [974, 691, 'critica'], [959, 647, 'critica'], [949, 589, 'critica'],
      [938, 537, 'critica'], [902, 505, 'critica'], [835, 574, 'segura'], [833, 593, 'riesgo'], [855, 582, 'critica'],
      [850, 571, 'riesgo'], [867, 558, 'riesgo'], [1060, 468, 'riesgo'], [996, 443, 'critica'], [914, 415, 'critica'],
      [881, 365, 'riesgo'],
    ],
    minas: [
      { x: 903, y: 511, tipo: 'informal', nombre: 'S.A. de Poto', eessMasCercano: 'V.ROSARIO SOLLOCOTA (I-1)', distanciaKm: 4, descripcion: '*Con cobertura a 4 km del EESS más cercano' },
      { x: 985, y: 535, tipo: 'formal', nombre: 'Corani-Bear Creek', eessMasCercano: 'MORORCO (I-2)', distanciaKm: 2.4, descripcion: '*Con cobertura a 2.4 km del EESS más cercano' },
    ],
  },
  'san-antonio-de-putina': {
    fichas: [
      { zona: 'critica', provincia: 'San Antonio de Putina', cantidadTotal: 6, activo: 6, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'San Antonio de Putina', cantidadTotal: 3, activo: 3, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
    ],
    salud: [
      [1345, 215, 'critica'], [1104, 426, 'critica'], [1116, 441, 'riesgo'], [983, 473, 'riesgo'], [1139, 626, 'critica'],
      [562, 861, 'riesgo'], [547, 1022, 'critica'], [678, 832, 'critica'], [731, 805, 'critica'],
    ],
    minas: [
      { x: 605, y: 325, tipo: 'formal', nombre: 'Untuca-Cori Puno', eessMasCercano: 'CAPILLA PAMPA (I-1)', distanciaKm: 13.3, descripcion: '*Con cobertura a 13.3 km del EESS más cercano' },
      { x: 1072, y: 623, tipo: 'informal', nombre: 'Pampa Blanca', eessMasCercano: 'TRAPICHE (I-1)', distanciaKm: 7.6, descripcion: ' *Con cobertura a 7.6 km del EESS más cercano' },
      { x: 855, y: 587, tipo: 'informal', nombre: 'Lunar de Oro', eessMasCercano: 'ANANEA (I-3)', distanciaKm: 9, descripcion: '*Con cobertura a 9 km del EESS más cercano' },
      { x: 897, y: 556, tipo: 'informal', nombre: 'Cerro Lunar', eessMasCercano: 'ANANEA (I-3)', distanciaKm: 5.8, descripcion: '*Con cobertura a 5.8 km del EESS más cercano' },
      { x: 987, y: 548, tipo: 'informal', nombre: 'Ananea', eessMasCercano: 'ANANEA (I-3)', distanciaKm: 1.1, descripcion: '*Con cobertura a 1.1 km del EESS más cercano' },
      { x: 953, y: 495, tipo: 'informal', nombre: 'La Rinconada', eessMasCercano: 'ANANEA (I-3)', distanciaKm: 5.2, descripcion: ' *Con cobertura a 5.2 km del EESS más cercano' },
    ],
  },
  sandia: {
    fichas: [
      { zona: 'critica', provincia: 'Sandia', cantidadTotal: 26, activo: 26, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Sandia', cantidadTotal: 9, activo: 9, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Sandia', cantidadTotal: 1, activo: 1, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [820, 800, 'segura'], [845, 790, 'riesgo'], [700, 420, 'riesgo'], [830, 560, 'riesgo'], [670, 660, 'riesgo'],
      [790, 720, 'riesgo'], [1060, 210, 'riesgo'], [1315, 309, 'riesgo'], [1400, 310, 'riesgo'], [920, 880, 'riesgo'],
      [580, 430, 'critica'], [660, 470, 'critica'], [1435, 516, 'critica'], [1421, 476, 'critica'], [763, 550, 'critica'],
      [1452, 551, 'critica'], [568, 570, 'critica'], [593, 577, 'critica'], [600, 645, 'critica'], [614, 654, 'critica'],
      [643, 728, 'critica'], [660, 638, 'critica'], [672, 648, 'critica'], [681, 698, 'critica'], [696, 704, 'critica'],
      [718, 657, 'critica'], [726, 664, 'critica'], [734, 724, 'critica'], [762, 764, 'critica'], [788, 763, 'critica'],
      [810, 789, 'critica'], [838, 765, 'critica'], [852, 790, 'critica'], [866, 781, 'critica'], [894, 778, 'critica'],
      [864, 824, 'critica'],
    ],
    minas: [
      { x: 1163, y: 935, tipo: 'informal', nombre: 'Cuyo Cuyo', eessMasCercano: 'CUYO CUYO (I-3)', distanciaKm: 2.2, descripcion: '*Con cobertura a 2.2 km del EESS más cercano' },
      { x: 1244, y: 874, tipo: 'informal', nombre: 'Sina', eessMasCercano: 'QUIACA (I-2)', distanciaKm: 1, descripcion: '*Con cobertura a 1 km del EESS más cercano' },
      { x: 1170, y: 757, tipo: 'informal', nombre: 'Sandia', eessMasCercano: 'QUENEQUE (I-1)', distanciaKm: 1.9, descripcion: '*Con cobertura a 1.9 km del EESS más cercano' },
      { x: 1028, y: 703, tipo: 'informal', nombre: 'Limbani', eessMasCercano: 'EESS más cercano: LIMBANI (I-3)', distanciaKm: 1.1, descripcion: '*Con cobertura a 1.1 km del EESS más cercano' },
      { x: 985, y: 689, tipo: 'informal', nombre: 'Alto Inambari', eessMasCercano: 'LIMBANI (I-3)', distanciaKm: 8.5, descripcion: '*Con cobertura a 8.5 km del EESS más cercano' },
    ],
  },
  carabaya: {
    fichas: [
      { zona: 'critica', provincia: 'Carabaya', cantidadTotal: 29, activo: 29, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Carabaya', cantidadTotal: 8, activo: 8, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Carabaya', cantidadTotal: 1, activo: 1, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [1482, 616, 'critica'], [1503, 655, 'critica'], [1531, 685, 'critica'], [1061, 546, 'critica'], [1074, 992, 'critica'],
      [1042, 876, 'critica'], [1053, 861, 'critica'], [1314, 934, 'critica'], [1261, 908, 'critica'], [1246, 987, 'critica'],
      [1091, 897, 'critica'], [1146, 902, 'riesgo'], [1168, 882, 'critica'], [1090, 829, 'riesgo'], [1079, 816, 'critica'],
      [1082, 741, 'critica'], [1004, 736, 'critica'], [1012, 709, 'riesgo'], [1035, 717, 'riesgo'], [1433, 709, 'riesgo'],
      [1442, 703, 'critica'], [1468, 741, 'critica'], [1429, 773, 'critica'], [1372, 777, 'riesgo'], [1366, 789, 'riesgo'],
      [1177, 809, 'segura'], [1173, 828, 'critica'], [1194, 809, 'critica'], [1189, 789, 'critica'], [1195, 771, 'critica'],
      [1301, 662, 'critica'], [1291, 674, 'riesgo'], [1318, 643, 'riesgo'], [1349, 553, 'critica'], [1276, 575, 'critica'],
      [1220, 542, 'critica'], [1180, 596, 'critica'],
    ],
    minas: [
      { x: 950, y: 901, tipo: 'informal', nombre: 'Crucero', eessMasCercano: 'IPRESS CRUCERO (I-4)', distanciaKm: 0.8, descripcion: 'Con cobertura a 0.8 km del EESS mas cercano' },
      { x: 996, y: 652, tipo: 'informal', nombre: 'Carabaya Norte', eessMasCercano: 'TAHUANA(I-1)', distanciaKm: 0.3, descripcion: 'Con cobertura a 0.3 km del EESS mas cercano' },
      { x: 749, y: 566, tipo: 'informal', nombre: 'Ollachea', eessMasCercano: 'KCANA(I-2)', distanciaKm: 2.4, descripcion: 'Con cobertura a 2.4 km del EESS mas cercano' },
    ],
  },
  melgar: {
    fichas: [
      { zona: 'critica', provincia: 'Melgar', cantidadTotal: 33, activo: 33, desactivado: 0, categoria: 'Posta básica (I-1) y Puesto c/médico (I-2)', clasificacion: 'PUESTOS DE SALUD O POSTAS DE SALUD' },
      { zona: 'riesgo', provincia: 'Melgar', cantidadTotal: 7, activo: 7, desactivado: 0, categoria: 'Centro de Salud (I-3) y Centro c/especialidades (I-4)', clasificacion: 'Centros de salud o centros médicos y/o centros de salud con camas de internamiento' },
      { zona: 'segura', provincia: 'Melgar', cantidadTotal: 1, activo: 1, desactivado: 0, categoria: 'Hospitales (II-1/II-2/II-E)', clasificacion: 'Hospitales o clínicas de atención general' },
    ],
    salud: [
      [982, 162, 'critica'], [989, 186, 'critica'], [1006, 219, 'riesgo'], [338, 553, 'critica'], [485, 840, 'riesgo'],
      [495, 809, 'critica'], [507, 781, 'critica'], [569, 811, 'critica'], [610, 832, 'critica'], [666, 819, 'critica'],
      [691, 793, 'critica'], [709, 737, 'segura'], [719, 749, 'riesgo'], [698, 755, 'critica'], [957, 407, 'critica'],
      [558, 728, 'critica'], [552, 657, 'critica'], [505, 632, 'critica'], [461, 618, 'critica'], [415, 614, 'critica'],
      [444, 662, 'riesgo'], [479, 550, 'critica'], [444, 527, 'critica'], [468, 497, 'critica'], [464, 468, 'critica'],
      [443, 446, 'critica'], [504, 426, 'critica'], [533, 335, 'critica'], [580, 501, 'riesgo'], [719, 202, 'critica'],
      [653, 240, 'critica'], [670, 421, 'riesgo'], [719, 366, 'critica'], [782, 408, 'critica'], [766, 499, 'critica'],
      [824, 511, 'critica'], [881, 571, 'critica'], [860, 640, 'critica'], [792, 636, 'riesgo'], [693, 527, 'critica'],
      [688, 563, 'critica'],
    ],
    minas: [
      { x: 959, y: 136, tipo: 'formal', nombre: 'San Rafael-Minsur', eessMasCercano: 'PULSO SALUD SAN RAFAEL (I-2)', distanciaKm: 2.5, descripcion: '*Con cobertura a 2.5 km del EESS más cercano' },
    ],
  },
} as const satisfies Record<ProvinceId, Provincia>

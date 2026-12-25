export const creditsTitle = 'Créditos'

export const creditsLogo = { image: 'media/creditos/logo-mesa.webp', alt: 'El Comercio y Laboratorio Universitario', width: 640, height: 165 }

interface Department {
  title: string
  groups: { role?: string; names: string[] }[]
}

export const credits: Department[] = [
  {
    title: 'Coordinación de Proyecto',
    groups: [
      { role: 'Coordinación general', names: ['Mayté Ciriaco'] },
      { role: 'Edición general', names: ['Lorena Obregón'] },
      { role: 'Coordinación de proyecto', names: ['Andre Poma', 'Maria Isabel Jiménez'] },
    ],
  },
  {
    title: 'Diseño Gráfico',
    groups: [
      { role: 'Coordinación de Diseño Gráfico', names: ['Maria Isabel Jiménez'] },
      { role: 'Diseño de personajes', names: ['Jessica Quispe', 'Stefania Pastus', 'Claudia Navarrete', 'Rosa Palpa'] },
      { role: 'Diseño de props', names: ['Kimberly Zevallos', 'Claudia Navarrete'] },
      { role: 'Diseño de entornos', names: ['Stefany More', 'Camila Medina', 'Betzabeth Chavez', 'Diana Anaya'] },
      { role: 'Diseño de gráficos', names: ['Stefany More', 'Claudia Navarrete', 'Betzabeth Chavez', 'Jessica Quispe', 'Flavia Torres', 'Stefania Pastus', 'Kimberly Zevallos', 'Rosa Palpa', 'Diana Anaya', 'Camila Medina'] },
      { role: 'Animación y modelado 3D', names: ['Xiomara Pucllas', 'Edgar Viviano', 'Camila Lara'] },
    ],
  },
  {
    title: 'Audiovisuales y redes sociales',
    groups: [
      { role: 'Coordinación de Audiovisuales y redes sociales', names: ['Andre Poma'] },
      { role: 'Montajista Documental', names: ['Ximena Maticorena'] },
      { role: 'Community manager', names: ['Jhordan Canchari'] },
      { role: 'Redes sociales', names: ['Paolo Alejandro Lovaton Flores', 'Diana Anaya', 'Claudia Navarrete'] },
      { role: 'Diseño de campañas', names: ['Letymar Namoc'] },
    ],
  },
  {
    title: 'Análisis de datos y políticas públicas',
    groups: [
      { role: 'Coordinación de Análisis de datos y políticas públicas', names: ['Fabrizio Monge'] },
      { names: ['Angel Chavez', 'Antony Alvarez', 'Kimberly Rojas', 'Valentina Elías', 'Diego Jesús', 'Rosa Retuerto', 'José Bellido'] },
    ],
  },
  {
    title: 'Desarrollo',
    groups: [
      { role: 'Coordinación de Desarrollo', names: ['Matías Ascasibe'] },
      { names: ['Rody Vilchez', 'Lucero Obispo', 'Vilder Sandoval', 'Alfredo Aragón', 'Luciano Ruiz'] },
    ],
  },
  {
    title: 'Periodismo',
    groups: [
      { role: 'Coordinación de Periodismo', names: ['Joselyn Gavancho', 'Nadira Jave Berríos'] },
      { names: ['Joshua Durán', 'Dayanara Velázquez', 'Romina Briceño', 'Greta Lomas', 'Dana Toro', 'Luciana López'] },
    ],
  },
  {
    title: 'Pedidos y recopilación inicial',
    groups: [
      { names: ['Renzo Peña', 'Maria Fe Chirinos', 'Gabriel Morales', 'Xiomara Yon', 'Sunmy Soto', 'Joaquín Suazo'] },
    ],
  },
  {
    title: 'Agradecimientos especiales',
    groups: [
      { role: 'Revisión visual', names: ['Nuevas Narrativas'] },
    ],
  },
]

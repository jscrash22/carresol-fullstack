// Provincias y ciudades (cabeceras cantonales) de Ecuador.
// Datos en un módulo aparte para que el formulario no los tenga incrustados:
// se pueden corregir o ampliar aquí sin tocar los componentes.
// Cada provincia lista sus cantones; la primera ciudad es la cabecera provincial.
export const PROVINCIAS = [
  {
    nombre: 'Azuay',
    ciudades: ['Cuenca', 'Camilo Ponce Enríquez', 'Chordeleg', 'El Pan', 'Girón', 'Guachapala', 'Gualaceo', 'Nabón', 'Oña', 'Paute', 'Pucará', 'San Fernando', 'Santa Isabel', 'Sevilla de Oro', 'Sígsig'],
  },
  {
    nombre: 'Bolívar',
    ciudades: ['Guaranda', 'Caluma', 'Chillanes', 'Chimbo', 'Echeandía', 'Las Naves', 'San Miguel'],
  },
  {
    nombre: 'Cañar',
    ciudades: ['Azogues', 'Biblián', 'Cañar', 'Déleg', 'El Tambo', 'La Troncal', 'Suscal'],
  },
  {
    nombre: 'Carchi',
    ciudades: ['Tulcán', 'Bolívar', 'El Ángel', 'Mira', 'San Gabriel', 'San Pedro de Huaca'],
  },
  {
    nombre: 'Chimborazo',
    ciudades: ['Riobamba', 'Alausí', 'Cajabamba', 'Chambo', 'Chunchi', 'Cumandá', 'Guamote', 'Guano', 'Pallatanga', 'Penipe'],
  },
  {
    nombre: 'Cotopaxi',
    ciudades: ['Latacunga', 'El Corazón', 'La Maná', 'Pujilí', 'Salcedo', 'Saquisilí', 'Sigchos'],
  },
  {
    nombre: 'El Oro',
    ciudades: ['Machala', 'Arenillas', 'Balsas', 'Chilla', 'El Guabo', 'Huaquillas', 'Las Lajas', 'Marcabelí', 'Pasaje', 'Piñas', 'Portovelo', 'Santa Rosa', 'Zaruma'],
  },
  {
    nombre: 'Esmeraldas',
    ciudades: ['Esmeraldas', 'Atacames', 'Muisne', 'Quinindé', 'Río Verde', 'San Lorenzo', 'Valdez'],
  },
  {
    nombre: 'Galápagos',
    ciudades: ['Puerto Baquerizo Moreno', 'Puerto Ayora', 'Puerto Villamil'],
  },
  {
    nombre: 'Guayas',
    ciudades: ['Guayaquil', 'Balao', 'Balzar', 'Bucay', 'Colimes', 'Coronel Marcelino Maridueña', 'Daule', 'Durán', 'El Empalme', 'El Triunfo', 'Isidro Ayora', 'Juján', 'Lomas de Sargentillo', 'Milagro', 'Naranjal', 'Naranjito', 'Nobol', 'Palestina', 'Pedro Carbo', 'Playas', 'Salitre', 'Samborondón', 'Santa Lucía', 'Simón Bolívar', 'Yaguachi'],
  },
  {
    nombre: 'Imbabura',
    ciudades: ['Ibarra', 'Atuntaqui', 'Cotacachi', 'Otavalo', 'Pimampiro', 'Urcuquí'],
  },
  {
    nombre: 'Loja',
    ciudades: ['Loja', 'Alamor', 'Amaluza', 'Cariamanga', 'Catacocha', 'Catamayo', 'Celica', 'Chaguarpamba', 'Gonzanamá', 'Macará', 'Olmedo', 'Pindal', 'Quilanga', 'Saraguro', 'Sozoranga', 'Zapotillo'],
  },
  {
    nombre: 'Los Ríos',
    ciudades: ['Babahoyo', 'Baba', 'Buena Fe', 'Catarama', 'Mocache', 'Montalvo', 'Palenque', 'Pueblo Viejo', 'Quevedo', 'Quinsaloma', 'Urdaneta', 'Valencia', 'Ventanas', 'Vinces'],
  },
  {
    nombre: 'Manabí',
    ciudades: ['Portoviejo', 'Bahía de Caráquez', 'Bolívar', 'Calceta', 'Chone', 'El Carmen', 'Jama', 'Jipijapa', 'Junín', 'Manta', 'Montecristi', 'Olmedo', 'Paján', 'Pedernales', 'Pichincha', 'Puerto López', 'Rocafuerte', 'San Vicente', 'Santa Ana', 'Sucre', 'Tosagua'],
  },
  {
    nombre: 'Morona Santiago',
    ciudades: ['Macas', 'Gualaquiza', 'Huamboya', 'Limón Indanza', 'Palora', 'Pablo Sexto', 'San Juan Bosco', 'Santiago de Méndez', 'Sucúa', 'Taisha', 'Tiwintza'],
  },
  {
    nombre: 'Napo',
    ciudades: ['Tena', 'Archidona', 'Baeza', 'Carlos Julio Arosemena Tola', 'El Chaco'],
  },
  {
    nombre: 'Orellana',
    ciudades: ['El Coca', 'Aguarico', 'La Joya de los Sachas', 'Loreto'],
  },
  {
    nombre: 'Pastaza',
    ciudades: ['Puyo', 'Arajuno', 'Mera', 'Santa Clara'],
  },
  {
    nombre: 'Pichincha',
    ciudades: ['Quito', 'Cayambe', 'Machachi', 'Pedro Vicente Maldonado', 'Puerto Quito', 'San Miguel de los Bancos', 'Sangolquí', 'Tabacundo'],
  },
  {
    nombre: 'Santa Elena',
    ciudades: ['Santa Elena', 'La Libertad', 'Salinas'],
  },
  {
    nombre: 'Santo Domingo de los Tsáchilas',
    ciudades: ['Santo Domingo', 'La Concordia'],
  },
  {
    nombre: 'Sucumbíos',
    ciudades: ['Nueva Loja', 'Cascales', 'Cuyabeno', 'Gonzalo Pizarro', 'Lumbaquí', 'Puerto El Carmen del Putumayo', 'Shushufindi', 'La Bonita'],
  },
  {
    nombre: 'Tungurahua',
    ciudades: ['Ambato', 'Baños de Agua Santa', 'Cevallos', 'Mocha', 'Patate', 'Pelileo', 'Píllaro', 'Quero', 'Tisaleo'],
  },
  {
    nombre: 'Zamora Chinchipe',
    ciudades: ['Zamora', 'El Pangui', 'Guayzimi', 'Palanda', 'Paquisha', 'Yacuambi', 'Yantzaza', 'Zumba', 'Zumbi'],
  },
]

// Normaliza para comparar sin tildes ni mayúsculas.
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

// Ciudades de la provincia escrita (coincidencia exacta o por prefijo);
// si aún no coincide ninguna, devuelve todas para no bloquear la búsqueda.
export function ciudadesDeProvincia(texto) {
  const clave = normalizar(texto)
  if (!clave) return PROVINCIAS.flatMap((p) => p.ciudades)
  const provincia =
    PROVINCIAS.find((p) => normalizar(p.nombre) === clave) ??
    PROVINCIAS.find((p) => normalizar(p.nombre).startsWith(clave))
  return provincia ? provincia.ciudades : PROVINCIAS.flatMap((p) => p.ciudades)
}

// Preparación de Vitest en el backend: carga server/.env sin imprimir secretos
// y garantiza un JWT_SECRET de pruebas si el entorno no lo define.
import 'dotenv/config'

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'secreto-de-pruebas-rda3-con-mas-de-32-caracteres'
}

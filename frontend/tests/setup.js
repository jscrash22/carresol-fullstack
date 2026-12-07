// Preparación global de Vitest: limpia el almacenamiento entre pruebas para que
// no se filtren datos de un test a otro.
import { afterEach } from 'vitest'

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

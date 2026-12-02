/**
 * Notificaciones del sistema premium.
 *
 *   import { toast } from '@/design/toast'
 *   toast.success('Gasto guardado', 'Comprobante #1234')
 *   toast.error('No se pudo eliminar', err.message)
 *
 * <RmToaster /> (montado una sola vez en App.vue) las pinta abajo a la
 * derecha, apiladas, con barra de tiempo y pausa al pasar el cursor.
 */
import { reactive } from 'vue'

let siguiente = 1
export const toasts = reactive([])

const DURACION = { success: 3800, info: 4200, warning: 6000, error: 7000 }

function agregar(tipo, titulo, detalle = '', opciones = {}) {
  const t = {
    id: siguiente++,
    tipo,
    titulo: String(titulo || ''),
    detalle: detalle ? String(detalle) : '',
    duracion: opciones.duracion ?? DURACION[tipo] ?? 4000,
  }
  toasts.push(t)
  if (toasts.length > 4) toasts.splice(0, toasts.length - 4)
  return t.id
}

export function cerrarToast(id) {
  const i = toasts.findIndex((t) => t.id === id)
  if (i >= 0) toasts.splice(i, 1)
}

export const toast = {
  success: (titulo, detalle, o) => agregar('success', titulo, detalle, o),
  error: (titulo, detalle, o) => agregar('error', titulo, detalle, o),
  warning: (titulo, detalle, o) => agregar('warning', titulo, detalle, o),
  info: (titulo, detalle, o) => agregar('info', titulo, detalle, o),
}

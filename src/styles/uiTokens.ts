import type { EstadoPostulacion, EstadoVacante } from '../models/types';

export const STATUS_TEXT_CLASSES: Record<EstadoPostulacion | EstadoVacante, string> = {
  Abierta: 'text-emerald-700',
  Cerrada: 'text-slate-500',
  Pendiente: 'text-amber-700',
  'En revisión': 'text-cyan-700',
  Aprobada: 'text-emerald-700',
  Rechazada: 'text-rose-700',
};

export const UCN_BRAND = {
  name: 'Prácticas UCN',
  institution: 'Fundación Universitaria Católica del Norte',
};

import { MapPin, Monitor, X } from 'lucide-react';
import { formatFirestoreDate } from '../firebase/firebase';
import type { Vacante } from '../models/types';
import { EstadoTexto } from './EstadoTexto';

interface ModalDetalleVacanteProps {
  vacante: Vacante;
  yaPostulado: boolean;
  onClose: () => void;
  onPostular?: () => Promise<void>;
  postulando?: boolean;
}

export function ModalDetalleVacante({
  vacante,
  yaPostulado,
  onClose,
  onPostular,
  postulando = false,
}: ModalDetalleVacanteProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-detalle-titulo"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#0891b2]">{vacante.nombre_empresa}</p>
            <h2 id="modal-detalle-titulo" className="mt-1 text-xl font-semibold text-[#3b1e6d]">
              {vacante.titulo}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {vacante.ubicacion}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Monitor className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {vacante.modalidad}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Publicada: {formatFirestoreDate(vacante.fecha_publicacion)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar detalle"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 py-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-medium text-slate-700">Estado de la convocatoria</span>
            <EstadoTexto estado={vacante.estado} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Descripción</h3>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {vacante.descripcion}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Requisitos</h3>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {vacante.requisitos}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Cerrar
          </button>
          {onPostular && (
            <button
              type="button"
              disabled={yaPostulado || vacante.estado !== 'Abierta' || postulando}
              onClick={onPostular}
              className="rounded-lg bg-[#0891b2] px-4 py-2 text-sm font-medium text-white hover:bg-[#0e7490] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap"
            >
              {yaPostulado
                ? 'Ya postulado'
                : vacante.estado !== 'Abierta'
                  ? 'Vacante cerrada'
                  : postulando
                    ? 'Enviando postulación...'
                    : 'Postularme a esta vacante'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

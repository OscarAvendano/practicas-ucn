import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { FIELD_LIMITS, type InformeInput, type Postulacion } from '../models/types';
import { validarInforme } from '../services/validation';

interface ModalInformeFormProps {
  postulacionesElegibles: Postulacion[];
  onClose: () => void;
  onSubmit: (datos: InformeInput) => Promise<void>;
}

export function ModalInformeForm({
  postulacionesElegibles,
  onClose,
  onSubmit,
}: ModalInformeFormProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [idPostulacion, setIdPostulacion] = useState(
    postulacionesElegibles[0]?.id_postulacion ?? '',
  );
  const [fechaInforme, setFechaInforme] = useState(today);
  const [descripcion, setDescripcion] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedPostulacion = postulacionesElegibles.find(
    (p) => p.id_postulacion === idPostulacion,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: InformeInput = {
      id_postulacion: idPostulacion,
      fecha_informe: fechaInforme,
      descripcion,
      observaciones,
    };

    const validationError = validarInforme(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el informe.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-informe-titulo"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 id="modal-informe-titulo" className="text-lg font-semibold text-[#3b1e6d]">
              Registrar informe de seguimiento
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Asocia el reporte a una postulación vigente de tu empresa.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar formulario"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="informe-postulacion"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Estudiante y vacante relacionada
            </label>
            <select
              id="informe-postulacion"
              required
              value={idPostulacion}
              onChange={(e) => setIdPostulacion(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
            >
              {postulacionesElegibles.map((p) => (
                <option key={p.id_postulacion} value={p.id_postulacion}>
                  {p.nombre_estudiante} — {p.titulo_vacante} ({p.estado})
                </option>
              ))}
            </select>
          </div>

          {selectedPostulacion && (
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 sm:grid-cols-2">
              <div>
                <span className="block text-slate-500">Estudiante</span>
                <span className="font-medium text-slate-900">
                  {selectedPostulacion.nombre_estudiante}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Práctica / Vacante</span>
                <span className="font-medium text-slate-900">
                  {selectedPostulacion.titulo_vacante}
                </span>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="informe-fecha" className="mb-1.5 block text-sm font-medium text-slate-800">
              Fecha del informe
            </label>
            <input
              id="informe-fecha"
              type="date"
              required
              value={fechaInforme}
              onChange={(e) => setFechaInforme(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
            />
          </div>

          <div>
            <label
              htmlFor="informe-descripcion"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Descripción del avance
            </label>
            <textarea
              id="informe-descripcion"
              required
              rows={4}
              maxLength={FIELD_LIMITS.informeDescripcionMax}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Resume las actividades realizadas y el progreso del estudiante en el periodo."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
            />
          </div>

          <div>
            <label
              htmlFor="informe-observaciones"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Observaciones
            </label>
            <textarea
              id="informe-observaciones"
              rows={3}
              maxLength={FIELD_LIMITS.informeObservacionesMax}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Comentarios adicionales o recomendaciones para la siguiente etapa (opcional)."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#3b1e6d] px-4 py-2 text-sm font-medium text-white hover:bg-[#2a1352] disabled:opacity-60 whitespace-nowrap"
            >
              {saving ? 'Registrando...' : 'Registrar informe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

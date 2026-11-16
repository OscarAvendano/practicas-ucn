import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  ESTADOS_VACANTE,
  FIELD_LIMITS,
  MODALIDADES_VACANTE,
  type EstadoVacante,
  type ModalidadVacante,
  type Vacante,
  type VacanteInput,
} from '../models/types';
import { validarVacante } from '../services/validation';

interface ModalVacanteFormProps {
  vacanteInicial?: Vacante | null;
  onClose: () => void;
  onSubmit: (datos: VacanteInput) => Promise<void>;
}

export function ModalVacanteForm({
  vacanteInicial,
  onClose,
  onSubmit,
}: ModalVacanteFormProps) {
  const [titulo, setTitulo] = useState(vacanteInicial?.titulo ?? '');
  const [descripcion, setDescripcion] = useState(vacanteInicial?.descripcion ?? '');
  const [requisitos, setRequisitos] = useState(vacanteInicial?.requisitos ?? '');
  const [ubicacion, setUbicacion] = useState(vacanteInicial?.ubicacion ?? '');
  const [modalidad, setModalidad] = useState<ModalidadVacante>(
    vacanteInicial?.modalidad ?? 'Presencial',
  );
  const [estado, setEstado] = useState<EstadoVacante>(vacanteInicial?.estado ?? 'Abierta');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: VacanteInput = {
      titulo,
      descripcion,
      requisitos,
      ubicacion,
      modalidad,
      estado,
    };

    const validationError = validarVacante(payload);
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
      setError(err instanceof Error ? err.message : 'No se pudo guardar la vacante.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-vacante-titulo"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 id="modal-vacante-titulo" className="text-lg font-semibold text-[#3b1e6d]">
              {vacanteInicial ? 'Editar vacante de práctica' : 'Publicar nueva vacante'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Define el perfil requerido y las condiciones de la práctica profesional.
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
            <label htmlFor="vacante-titulo" className="mb-1.5 block text-sm font-medium text-slate-800">
              Título de la vacante
            </label>
            <input
              id="vacante-titulo"
              type="text"
              required
              maxLength={FIELD_LIMITS.tituloMax}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Practicante de Desarrollo de Software"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="vacante-ubicacion" className="mb-1.5 block text-sm font-medium text-slate-800">
                Ubicación
              </label>
              <input
                id="vacante-ubicacion"
                type="text"
                required
                maxLength={FIELD_LIMITS.ubicacionMax}
                value={ubicacion}
                onChange={(e) => setUbicacion(e.target.value)}
                placeholder="Medellín, Antioquia"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
              />
            </div>

            <div>
              <label htmlFor="vacante-modalidad" className="mb-1.5 block text-sm font-medium text-slate-800">
                Modalidad
              </label>
              <select
                id="vacante-modalidad"
                value={modalidad}
                onChange={(e) => setModalidad(e.target.value as ModalidadVacante)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
              >
                {MODALIDADES_VACANTE.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vacante-estado" className="mb-1.5 block text-sm font-medium text-slate-800">
                Estado
              </label>
              <select
                id="vacante-estado"
                value={estado}
                onChange={(e) => setEstado(e.target.value as EstadoVacante)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
              >
                {ESTADOS_VACANTE.map((est) => (
                  <option key={est} value={est}>
                    {est}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="vacante-descripcion" className="mb-1.5 block text-sm font-medium text-slate-800">
              Descripción de actividades
            </label>
            <textarea
              id="vacante-descripcion"
              required
              rows={4}
              maxLength={FIELD_LIMITS.descripcionMax}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe las responsabilidades principales del practicante y el área de trabajo."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
            />
          </div>

          <div>
            <label htmlFor="vacante-requisitos" className="mb-1.5 block text-sm font-medium text-slate-800">
              Requisitos
            </label>
            <textarea
              id="vacante-requisitos"
              required
              rows={3}
              maxLength={FIELD_LIMITS.requisitosMax}
              value={requisitos}
              onChange={(e) => setRequisitos(e.target.value)}
              placeholder="Indica programa académico afín, conocimientos técnicos o competencias requeridas."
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
              {saving
                ? 'Guardando...'
                : vacanteInicial
                  ? 'Guardar cambios'
                  : 'Publicar vacante'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

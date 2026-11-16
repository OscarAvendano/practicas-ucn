import { CheckCircle2, FileSpreadsheet, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ModalInformeForm } from '../components/ModalInformeForm';
import { useAuth } from '../contexts/AuthContext';
import { formatFirestoreDate } from '../firebase/firebase';
import type { InformeInput, InformePractica, Postulacion } from '../models/types';
import {
  crearInformePractica,
  listarInformesEmpresa,
  listarInformesEstudiante,
} from '../services/informesService';
import { listarPostulacionesEmpresa } from '../services/postulacionesService';

export function InformesPage() {
  const { rol, empresa, estudiante } = useAuth();
  const [informes, setInformes] = useState<InformePractica[]>([]);
  const [postulacionesEmpresa, setPostulacionesEmpresa] = useState<Postulacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (rol === 'empresa' && empresa) {
        const [infList, postList] = await Promise.all([
          listarInformesEmpresa(empresa.id_empresa),
          listarPostulacionesEmpresa(empresa.id_empresa),
        ]);
        setInformes(infList);
        setPostulacionesEmpresa(postList);
      } else if (rol === 'estudiante' && estudiante) {
        const infList = await listarInformesEstudiante(estudiante.id_estudiante);
        setInformes(infList);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible cargar los informes de práctica.',
      );
    } finally {
      setLoading(false);
    }
  }, [rol, empresa, estudiante]);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const postulacionesElegibles = useMemo(
    () => postulacionesEmpresa.filter((p) => p.estado !== 'Rechazada'),
    [postulacionesEmpresa],
  );

  const handleCrearInforme = async (datos: InformeInput) => {
    if (!empresa) return;
    setFeedback(null);
    await crearInformePractica(empresa.id_empresa, datos);
    setFeedback('Informe de seguimiento registrado correctamente.');
    await cargarDatos();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-base font-semibold text-[#3b1e6d]">
            Seguimiento de práctica profesional
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {rol === 'empresa'
              ? 'Registra avances asociados a una postulación existente y consulta el historial.'
              : 'Consulta los informes de seguimiento registrados sobre tus postulaciones.'}
          </p>
        </div>

        {rol === 'empresa' && (
          <button
            type="button"
            disabled={postulacionesElegibles.length === 0}
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3b1e6d] px-4 py-2 text-sm font-medium text-white hover:bg-[#2a1352] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Registrar informe</span>
          </button>
        )}
      </div>

      {rol === 'empresa' && !loading && postulacionesElegibles.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          Para registrar un informe de práctica primero debe existir al menos una postulación
          vigente (no rechazada) en una de tus vacantes.
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : informes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <FileSpreadsheet className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            No hay informes registrados todavía
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {rol === 'empresa'
              ? 'Cuando registres un informe asociado a una postulación, aparecerá listado aquí con su fecha de creación.'
              : 'Cuando la empresa registre informes de seguimiento sobre tu práctica, podrás consultarlos aquí.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {informes.map((inf) => (
            <article key={inf.id_informe} className="space-y-3 p-6">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-medium text-[#0891b2]">{inf.titulo_vacante}</p>
                  <h3 className="mt-0.5 text-base font-semibold text-[#3b1e6d]">
                    Estudiante: {inf.nombre_estudiante}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-slate-500">
                  <span>Fecha del informe: {inf.fecha_informe}</span>
                  <span aria-hidden="true">·</span>
                  <span>Creado: {formatFirestoreDate(inf.fecha_registro)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500">Descripción del avance</h4>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                    {inf.descripcion}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-500">Observaciones</h4>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {inf.observaciones ? inf.observaciones : 'Sin observaciones adicionales.'}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <ModalInformeForm
          postulacionesElegibles={postulacionesElegibles}
          onClose={() => setModalOpen(false)}
          onSubmit={handleCrearInforme}
        />
      )}
    </div>
  );
}

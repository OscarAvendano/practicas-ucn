import { CheckCircle2, Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FIELD_LIMITS } from '../models/types';
import {
  actualizarPerfilEmpresa,
  actualizarPerfilEstudiante,
} from '../services/authService';

export function PerfilPage() {
  const { usuario, estudiante, empresa, rol, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Student editable fields
  const [estNombre, setEstNombre] = useState(estudiante?.nombre ?? '');
  const [estPrograma, setEstPrograma] = useState(estudiante?.programa ?? '');
  const [estSemestre, setEstSemestre] = useState(String(estudiante?.semestre ?? 1));

  // Company editable fields
  const [empNombre, setEmpNombre] = useState(empresa?.nombre ?? '');
  const [empNit, setEmpNit] = useState(empresa?.nit ?? '');
  const [empCorreo, setEmpCorreo] = useState(empresa?.correo_contacto ?? '');
  const [empTelefono, setEmpTelefono] = useState(empresa?.telefono ?? '');

  const handleSaveStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!estudiante) return;
    setError(null);
    setSavedMsg(null);

    const semestreNum = Number(estSemestre);
    if (estNombre.trim().length < 2 || estPrograma.trim().length < 2) {
      setError('Nombre y programa académico son obligatorios.');
      return;
    }
    if (!Number.isInteger(semestreNum) || semestreNum < 1 || semestreNum > 12) {
      setError('El semestre debe estar entre 1 y 12.');
      return;
    }

    setSaving(true);
    try {
      await actualizarPerfilEstudiante(estudiante.id_estudiante, {
        nombre: estNombre,
        programa: estPrograma,
        semestre: semestreNum,
      });
      await refreshProfile();
      setSavedMsg('Información del estudiante actualizada correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el perfil.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCompany = async (e: FormEvent) => {
    e.preventDefault();
    if (!empresa) return;
    setError(null);
    setSavedMsg(null);

    if (empNombre.trim().length < 2 || empNit.trim().length < 5 || empTelefono.trim().length < 7) {
      setError('Verifica los campos obligatorios de la empresa.');
      return;
    }

    setSaving(true);
    try {
      await actualizarPerfilEmpresa(empresa.id_empresa, {
        nombre: empNombre,
        nit: empNit,
        correo_contacto: empCorreo,
        telefono: empTelefono,
      });
      await refreshProfile();
      setSavedMsg('Información de la empresa actualizada correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el perfil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Institutional Identity Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-[#3b1e6d]">
              Información de cuenta e identidad
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              El rol asignado durante el registro permanece bloqueado por seguridad.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Lock className="h-3.5 w-3.5 text-[#0891b2]" aria-hidden="true" />
            <span>Rol: {rol === 'estudiante' ? 'Estudiante' : 'Empresa'}</span>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-slate-500">Correo de acceso</dt>
            <dd className="mt-1 font-medium text-slate-900">{usuario?.correo}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Perfil funcional</dt>
            <dd className="mt-1 font-medium text-[#3b1e6d]">
              {rol === 'estudiante' ? 'Estudiante UCN' : 'Empresa Aliada'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Identificador de usuario</dt>
            <dd className="mt-1 truncate font-mono text-xs text-slate-700">{usuario?.uid}</dd>
          </div>
        </dl>
      </section>

      {/* Editable Profile Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-[#3b1e6d]">
          {rol === 'estudiante' ? 'Datos académicos del estudiante' : 'Datos institucionales de la empresa'}
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Mantén actualizada tu información registrada en Cloud Firestore.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        {savedMsg && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{savedMsg}</span>
          </div>
        )}

        {rol === 'estudiante' && estudiante && (
          <form onSubmit={handleSaveStudent} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="perfil-est-nombre" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Nombre completo
                </label>
                <input
                  id="perfil-est-nombre"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.nombreMax}
                  value={estNombre}
                  onChange={(e) => setEstNombre(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div>
                <label htmlFor="perfil-est-correo" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Correo electrónico
                </label>
                <input
                  id="perfil-est-correo"
                  type="email"
                  disabled
                  value={estudiante.correo}
                  className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="perfil-est-programa" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Programa académico
                </label>
                <input
                  id="perfil-est-programa"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.programaMax}
                  value={estPrograma}
                  onChange={(e) => setEstPrograma(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div>
                <label htmlFor="perfil-est-semestre" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Semestre
                </label>
                <input
                  id="perfil-est-semestre"
                  type="number"
                  required
                  min={1}
                  max={12}
                  value={estSemestre}
                  onChange={(e) => setEstSemestre(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#3b1e6d] px-4 py-2 text-sm font-medium text-white hover:bg-[#2a1352] disabled:opacity-60 whitespace-nowrap"
              >
                {saving ? 'Guardando...' : 'Actualizar perfil'}
              </button>
            </div>
          </form>
        )}

        {rol === 'empresa' && empresa && (
          <form onSubmit={handleSaveCompany} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="perfil-emp-nombre" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Nombre de la empresa
                </label>
                <input
                  id="perfil-emp-nombre"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.empresaNombreMax}
                  value={empNombre}
                  onChange={(e) => setEmpNombre(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div>
                <label htmlFor="perfil-emp-nit" className="mb-1.5 block text-sm font-medium text-slate-800">
                  NIT
                </label>
                <input
                  id="perfil-emp-nit"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.nitMax}
                  value={empNit}
                  onChange={(e) => setEmpNit(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="perfil-emp-correo" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Correo de contacto
                </label>
                <input
                  id="perfil-emp-correo"
                  type="email"
                  required
                  maxLength={FIELD_LIMITS.correoMax}
                  value={empCorreo}
                  onChange={(e) => setEmpCorreo(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div>
                <label htmlFor="perfil-emp-telefono" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Teléfono
                </label>
                <input
                  id="perfil-emp-telefono"
                  type="tel"
                  required
                  maxLength={FIELD_LIMITS.telefonoMax}
                  value={empTelefono}
                  onChange={(e) => setEmpTelefono(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#3b1e6d] px-4 py-2 text-sm font-medium text-white hover:bg-[#2a1352] disabled:opacity-60 whitespace-nowrap"
              >
                {saving ? 'Guardando...' : 'Actualizar empresa'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

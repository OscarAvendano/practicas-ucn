import {
  Briefcase,
  CheckCircle2,
  Eye,
  Lock,
  MapPin,
  Monitor,
  Pencil,
  Plus,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { EstadoTexto } from '../components/EstadoTexto';
import { ModalDetalleVacante } from '../components/ModalDetalleVacante';
import { ModalVacanteForm } from '../components/ModalVacanteForm';
import { useAuth } from '../contexts/AuthContext';
import { formatFirestoreDate } from '../firebase/firebase';
import {
  ESTADOS_POSTULACION,
  MODALIDADES_VACANTE,
  type EstadoPostulacion,
  type Postulacion,
  type Vacante,
  type VacanteInput,
} from '../models/types';
import {
  actualizarEstadoPostulacion,
  listarPostulacionesEmpresa,
  listarPostulacionesEstudiante,
  postularseAVacante,
} from '../services/postulacionesService';
import {
  actualizarVacante,
  cerrarVacante,
  crearVacante,
  listarVacantesAbiertas,
  listarVacantesEmpresa,
} from '../services/vacantesService';

export function VacantesPage() {
  const { rol, estudiante, empresa } = useAuth();

  const [vacantes, setVacantes] = useState<Vacante[]>([]);
  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filters & Tabs
  const [tab, setTab] = useState<'principal' | 'postulaciones'>('principal');
  const [busqueda, setBusqueda] = useState('');
  const [filtroModalidad, setFiltroModalidad] = useState<string>('Todas');
  const [filtroEstadoVacante, setFiltroEstadoVacante] = useState<string>('Todas');
  const [filtroEstadoPost, setFiltroEstadoPost] = useState<string>('Todas');

  // Modals & action states
  const [modalFormOpen, setModalFormOpen] = useState(false);
  const [vacanteEditando, setVacanteEditando] = useState<Vacante | null>(null);
  const [vacanteDetalle, setVacanteDetalle] = useState<Vacante | null>(null);
  const [postulandoId, setPostulandoId] = useState<string | null>(null);
  const [actualizandoPostId, setActualizandoPostId] = useState<string | null>(null);

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (rol === 'empresa' && empresa) {
        const [vList, pList] = await Promise.all([
          listarVacantesEmpresa(empresa.id_empresa),
          listarPostulacionesEmpresa(empresa.id_empresa),
        ]);
        setVacantes(vList);
        setPostulaciones(pList);
      } else if (rol === 'estudiante' && estudiante) {
        const [vList, pList] = await Promise.all([
          listarVacantesAbiertas(),
          listarPostulacionesEstudiante(estudiante.id_estudiante),
        ]);
        setVacantes(vList);
        setPostulaciones(pList);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No fue posible cargar vacantes y postulaciones.',
      );
    } finally {
      setLoading(false);
    }
  }, [rol, empresa, estudiante]);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const vacantesPostuladasIds = useMemo(
    () => new Set(postulaciones.map((p) => p.id_vacante)),
    [postulaciones],
  );

  const vacantesFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return vacantes.filter((v) => {
      const matchQuery =
        !q ||
        v.titulo.toLowerCase().includes(q) ||
        v.descripcion.toLowerCase().includes(q) ||
        v.requisitos.toLowerCase().includes(q) ||
        v.nombre_empresa.toLowerCase().includes(q) ||
        v.ubicacion.toLowerCase().includes(q);
      const matchModalidad = filtroModalidad === 'Todas' || v.modalidad === filtroModalidad;
      const matchEstado =
        rol === 'estudiante' || filtroEstadoVacante === 'Todas' || v.estado === filtroEstadoVacante;
      return matchQuery && matchModalidad && matchEstado;
    });
  }, [vacantes, busqueda, filtroModalidad, filtroEstadoVacante, rol]);

  const postulacionesFiltradas = useMemo(() => {
    return postulaciones.filter(
      (p) => filtroEstadoPost === 'Todas' || p.estado === filtroEstadoPost,
    );
  }, [postulaciones, filtroEstadoPost]);

  const handleGuardarVacante = async (datos: VacanteInput) => {
    if (!empresa) return;
    setFeedback(null);
    if (vacanteEditando) {
      await actualizarVacante(vacanteEditando.id_vacante, empresa.nombre, datos);
      setFeedback('Vacante actualizada correctamente.');
    } else {
      await crearVacante(empresa, datos);
      setFeedback('Vacante publicada correctamente.');
    }
    setVacanteEditando(null);
    await cargarDatos();
  };

  const handleCerrarVacante = async (vacante: Vacante) => {
    setError(null);
    setFeedback(null);
    try {
      await cerrarVacante(vacante.id_vacante);
      setFeedback(`La vacante "${vacante.titulo}" fue cerrada.`);
      await cargarDatos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cerrar la vacante.');
    }
  };

  const handlePostular = async (vacante: Vacante) => {
    if (!estudiante) return;
    setError(null);
    setFeedback(null);
    setPostulandoId(vacante.id_vacante);
    try {
      await postularseAVacante(estudiante, vacante);
      setFeedback(`Postulación enviada a "${vacante.titulo}".`);
      setVacanteDetalle(null);
      await cargarDatos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la postulación.');
    } finally {
      setPostulandoId(null);
    }
  };

  const handleCambiarEstadoPostulacion = async (
    postulacion: Postulacion,
    nuevoEstado: EstadoPostulacion,
  ) => {
    if (postulacion.estado === nuevoEstado) return;
    setError(null);
    setFeedback(null);
    setActualizandoPostId(postulacion.id_postulacion);
    try {
      await actualizarEstadoPostulacion(postulacion.id_postulacion, nuevoEstado);
      setFeedback(
        `Estado de ${postulacion.nombre_estudiante} actualizado a "${nuevoEstado}".`,
      );
      await cargarDatos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estado.');
    } finally {
      setActualizandoPostId(null);
    }
  };

  const abiertasCount = vacantes.filter((v) => v.estado === 'Abierta').length;
  const aprobadasCount = postulaciones.filter((p) => p.estado === 'Aprobada').length;

  return (
    <div className="space-y-6">
      {/* KPI Overview Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            {rol === 'empresa' ? 'Vacantes publicadas' : 'Vacantes abiertas'}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#3b1e6d]">
            {rol === 'empresa' ? vacantes.length : abiertasCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            {rol === 'empresa' ? 'Vacantes abiertas' : 'Mis postulaciones'}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0891b2]">
            {rol === 'empresa' ? abiertasCount : postulaciones.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            {rol === 'empresa' ? 'Postulaciones recibidas' : 'Postulaciones aprobadas'}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {rol === 'empresa' ? postulaciones.length : aprobadasCount}
          </p>
        </div>
      </div>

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

      {/* Segmented Tabs + Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('principal')}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              tab === 'principal'
                ? 'bg-white text-[#3b1e6d] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {rol === 'empresa' ? 'Mis vacantes' : 'Vacantes disponibles'}
          </button>
          <button
            type="button"
            onClick={() => setTab('postulaciones')}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              tab === 'postulaciones'
                ? 'bg-white text-[#3b1e6d] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {rol === 'empresa' ? 'Postulaciones recibidas' : 'Mis postulaciones'}
          </button>
        </div>

        {rol === 'empresa' && (
          <button
            type="button"
            onClick={() => {
              setVacanteEditando(null);
              setModalFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3b1e6d] px-4 py-2 text-sm font-medium text-white hover:bg-[#2a1352] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Publicar vacante</span>
          </button>
        )}
      </div>

      {/* Main Content Tab */}
      {tab === 'principal' && (
        <section className="space-y-4">
          {/* Search and Filters */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por título, palabra clave, empresa o ciudad..."
                aria-label="Buscar vacantes"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={filtroModalidad}
                onChange={(e) => setFiltroModalidad(e.target.value)}
                aria-label="Filtrar por modalidad"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0891b2] focus:outline-none"
              >
                <option value="Todas">Todas las modalidades</option>
                {MODALIDADES_VACANTE.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              {rol === 'empresa' && (
                <select
                  value={filtroEstadoVacante}
                  onChange={(e) => setFiltroEstadoVacante(e.target.value)}
                  aria-label="Filtrar por estado"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0891b2] focus:outline-none"
                >
                  <option value="Todas">Todos los estados</option>
                  <option value="Abierta">Abierta</option>
                  <option value="Cerrada">Cerrada</option>
                </select>
              )}
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
                />
              ))}
            </div>
          ) : vacantesFiltradas.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
              <Briefcase className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                {rol === 'empresa'
                  ? 'Aún no hay vacantes que coincidan'
                  : 'No encontramos vacantes disponibles'}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {rol === 'empresa'
                  ? 'Publica tu primera oportunidad de práctica para recibir postulaciones de estudiantes UCN.'
                  : 'Intenta ajustar tu búsqueda o vuelve pronto para consultar nuevas convocatorias.'}
              </p>
              {rol === 'empresa' && (
                <button
                  type="button"
                  onClick={() => {
                    setVacanteEditando(null);
                    setModalFormOpen(true);
                  }}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#3b1e6d] px-4 py-2 text-sm font-medium text-white hover:bg-[#2a1352]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Publicar primera vacante</span>
                </button>
              )}
            </div>
          ) : rol === 'empresa' ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">Vacante</th>
                    <th className="px-5 py-3.5">Ubicación y modalidad</th>
                    <th className="px-5 py-3.5">Publicación</th>
                    <th className="px-5 py-3.5">Estado</th>
                    <th className="px-5 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vacantesFiltradas.map((v) => (
                    <tr key={v.id_vacante} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">{v.titulo}</p>
                        <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-slate-500">
                          {v.descripcion}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <span>{v.ubicacion}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{v.modalidad}</span>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs tabular-nums text-slate-600">
                        {formatFirestoreDate(v.fecha_publicacion)}
                      </td>
                      <td className="px-5 py-4">
                        <EstadoTexto estado={v.estado} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setVacanteEditando(v);
                              setModalFormOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Editar</span>
                          </button>
                          {v.estado === 'Abierta' && (
                            <button
                              type="button"
                              onClick={() => void handleCerrarVacante(v)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 whitespace-nowrap"
                            >
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Cerrar</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
              {vacantesFiltradas.map((v) => {
                const yaPostulado = vacantesPostuladasIds.has(v.id_vacante);
                return (
                  <article
                    key={v.id_vacante}
                    className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-slate-50/60 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#0891b2]">{v.nombre_empresa}</p>
                      <h3 className="mt-0.5 text-base font-semibold text-[#3b1e6d]">
                        {v.titulo}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{v.descripcion}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {v.ubicacion}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Monitor className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {v.modalidad}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Publicada: {formatFirestoreDate(v.fecha_publicacion)}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setVacanteDetalle(v)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>Ver detalle</span>
                      </button>

                      <button
                        type="button"
                        disabled={
                          yaPostulado || v.estado !== 'Abierta' || postulandoId === v.id_vacante
                        }
                        onClick={() => void handlePostular(v)}
                        className="rounded-lg bg-[#0891b2] px-4 py-2 text-sm font-medium text-white hover:bg-[#0e7490] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap"
                      >
                        {yaPostulado
                          ? 'Ya postulado'
                          : postulandoId === v.id_vacante
                            ? 'Enviando...'
                            : 'Postularme'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Applications Tab */}
      {tab === 'postulaciones' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-700">
              {rol === 'empresa'
                ? 'Listado de estudiantes postulados a tus vacantes'
                : 'Historial y estado de tus postulaciones'}
            </p>
            <select
              value={filtroEstadoPost}
              onChange={(e) => setFiltroEstadoPost(e.target.value)}
              aria-label="Filtrar postulaciones por estado"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0891b2] focus:outline-none"
            >
              <option value="Todas">Todos los estados</option>
              {ESTADOS_POSTULACION.map((est) => (
                <option key={est} value={est}>
                  {est}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ) : postulacionesFiltradas.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
              <Briefcase className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                Sin postulaciones registradas
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {rol === 'empresa'
                  ? 'Cuando los estudiantes se postulen a tus vacantes abiertas, aparecerán aquí.'
                  : 'Explora la pestaña de vacantes disponibles y postúlate a la práctica de tu interés.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">
                      {rol === 'empresa' ? 'Estudiante' : 'Vacante'}
                    </th>
                    <th className="px-5 py-3.5">
                      {rol === 'empresa' ? 'Vacante relacionada' : 'Empresa y ubicación'}
                    </th>
                    <th className="px-5 py-3.5">Fecha</th>
                    <th className="px-5 py-3.5">Estado</th>
                    {rol === 'empresa' && (
                      <th className="px-5 py-3.5 text-right">Actualizar estado</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {postulacionesFiltradas.map((p) => {
                    const esEstadoTerminal = p.estado === 'Aprobada' || p.estado === 'Rechazada';
                    return (
                      <tr key={p.id_postulacion} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          {rol === 'empresa' ? (
                            <div>
                              <p className="font-medium text-slate-900">{p.nombre_estudiante}</p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {p.programa_estudiante} · Semestre {p.semestre_estudiante} ·{' '}
                                {p.correo_estudiante}
                              </p>
                            </div>
                          ) : (
                            <div>
                              <p className="font-medium text-slate-900">{p.titulo_vacante}</p>
                              <p className="mt-0.5 text-xs text-slate-500">{p.modalidad_vacante}</p>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-700">
                          {rol === 'empresa' ? (
                            <span className="font-medium text-slate-800">{p.titulo_vacante}</span>
                          ) : (
                            <div>
                              <p className="font-medium text-slate-800">{p.nombre_empresa}</p>
                              <p className="text-slate-500">{p.ubicacion_vacante}</p>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 font-mono text-xs tabular-nums text-slate-600">
                          {formatFirestoreDate(p.fecha_postulacion)}
                        </td>
                        <td className="px-5 py-4">
                          <EstadoTexto estado={p.estado} />
                        </td>
                        {rol === 'empresa' && (
                          <td className="px-5 py-4 text-right">
                            {esEstadoTerminal ? (
                              <span className="text-xs text-slate-400">Estado definitivo</span>
                            ) : (
                              <select
                                value={p.estado}
                                disabled={actualizandoPostId === p.id_postulacion}
                                onChange={(e) =>
                                  void handleCambiarEstadoPostulacion(
                                    p,
                                    e.target.value as EstadoPostulacion,
                                  )
                                }
                                aria-label={`Estado de postulación de ${p.nombre_estudiante}`}
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#0891b2] focus:outline-none disabled:opacity-60"
                              >
                                {ESTADOS_POSTULACION.map((est) => (
                                  <option key={est} value={est}>
                                    {est}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {modalFormOpen && (
        <ModalVacanteForm
          vacanteInicial={vacanteEditando}
          onClose={() => {
            setModalFormOpen(false);
            setVacanteEditando(null);
          }}
          onSubmit={handleGuardarVacante}
        />
      )}

      {vacanteDetalle && (
        <ModalDetalleVacante
          vacante={vacanteDetalle}
          yaPostulado={vacantesPostuladasIds.has(vacanteDetalle.id_vacante)}
          postulando={postulandoId === vacanteDetalle.id_vacante}
          onClose={() => setVacanteDetalle(null)}
          onPostular={
            rol === 'estudiante' ? () => handlePostular(vacanteDetalle) : undefined
          }
        />
      )}
    </div>
  );
}

import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  GraduationCap,
  KeyRound,
  UserCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FIELD_LIMITS } from '../models/types';
import {
  iniciarSesion,
  mapAuthErrorMessage,
  recuperarContrasena,
  registrarEmpresa,
  registrarEstudiante,
} from '../services/authService';
import { validarRegistroEmpresa, validarRegistroEstudiante } from '../services/validation';
import { UCN_BRAND } from '../styles/uiTokens';

type AuthMode = 'login' | 'register-student' | 'register-company' | 'reset';

export function AuthPage() {
  const { setDirectProfile } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Login & Reset
  const [loginCorreo, setLoginCorreo] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Registro Estudiante
  const [estNombre, setEstNombre] = useState('');
  const [estCorreo, setEstCorreo] = useState('');
  const [estPrograma, setEstPrograma] = useState('');
  const [estSemestre, setEstSemestre] = useState('1');
  const [estPassword, setEstPassword] = useState('');

  // Registro Empresa
  const [empNombre, setEmpNombre] = useState('');
  const [empNit, setEmpNit] = useState('');
  const [empCorreo, setEmpCorreo] = useState('');
  const [empTelefono, setEmpTelefono] = useState('');
  const [empPassword, setEmpPassword] = useState('');

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setSuccess(null);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!loginCorreo.trim() || !loginPassword) {
      setError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setLoading(true);
    try {
      await iniciarSesion(loginCorreo, loginPassword);
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterStudent = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const payload = {
      nombre: estNombre,
      correo: estCorreo,
      programa: estPrograma,
      semestre: Number(estSemestre),
      password: estPassword,
    };

    const validationError = validarRegistroEstudiante(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const perfil = await registrarEstudiante(payload);
      setSuccess('Cuenta de estudiante registrada correctamente.');
      setDirectProfile(perfil);
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterCompany = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const payload = {
      nombre: empNombre,
      nit: empNit,
      correo_contacto: empCorreo,
      telefono: empTelefono,
      password: empPassword,
    };

    const validationError = validarRegistroEmpresa(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const perfil = await registrarEmpresa(payload);
      setSuccess('Cuenta de empresa registrada correctamente.');
      setDirectProfile(perfil);
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    setLoading(true);
    try {
      await recuperarContrasena(loginCorreo);
      setSuccess(
        'Se envió un enlace de recuperación a tu correo electrónico. Revisa tu bandeja de entrada.',
      );
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
      {/* Left Institutional Panel */}
      <section className="flex flex-col justify-between bg-[#2a1352] px-8 py-10 text-white lg:col-span-5 lg:px-12 lg:py-14">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0891b2] text-white">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight text-white">{UCN_BRAND.name}</p>
              <p className="text-xs text-purple-200">{UCN_BRAND.institution}</p>
            </div>
          </div>

          <div className="mt-12 max-w-md">
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Gestión integral de prácticas profesionales
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-purple-100/85">
              Conecta a los estudiantes de la Fundación Universitaria Católica del Norte con
              empresas aliadas en un entorno claro, seguro y centralizado.
            </p>
          </div>

          <div className="mt-10 space-y-5 border-t border-white/10 pt-8">
            <div className="flex items-start gap-3">
              <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-white">Registro de perfiles</h2>
                <p className="mt-0.5 text-xs text-purple-200/80">
                  Cuentas diferenciadas para estudiantes y empresas con validación institucional.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-white">Vacantes y postulaciones</h2>
                <p className="mt-0.5 text-xs text-purple-200/80">
                  Publicación de oportunidades, búsqueda por palabras clave y seguimiento de estado.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-white">Informes de seguimiento</h2>
                <p className="mt-0.5 text-xs text-purple-200/80">
                  Registro y consulta de avances de práctica asociados a cada postulación.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-10 text-xs text-purple-200/70">
          {UCN_BRAND.institution} · Portal Académico de Prácticas
        </p>
      </section>

      {/* Right Authentication Form Panel */}
      <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:col-span-7">
        <div className="w-full max-w-lg">
          {mode !== 'reset' && (
            <div className="mb-8 flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap sm:text-sm ${
                  mode === 'login'
                    ? 'bg-white text-[#3b1e6d] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => switchMode('register-student')}
                className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap sm:text-sm ${
                  mode === 'register-student'
                    ? 'bg-white text-[#3b1e6d] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Soy estudiante
              </button>
              <button
                type="button"
                onClick={() => switchMode('register-company')}
                className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap sm:text-sm ${
                  mode === 'register-company'
                    ? 'bg-white text-[#3b1e6d] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Soy empresa
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h2 className="text-2xl font-semibold text-[#3b1e6d]">Iniciar sesión</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Accede con tu correo y contraseña registrados en Prácticas UCN.
                </p>
              </div>

              <div>
                <label htmlFor="login-correo" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Correo electrónico
                </label>
                <input
                  id="login-correo"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginCorreo}
                  onChange={(e) => setLoginCorreo(e.target.value)}
                  placeholder="nombre@soyucn.edu.co"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="login-password" className="text-sm font-medium text-slate-800">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs font-medium text-[#0891b2] hover:text-[#0e7490] hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#3b1e6d] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2a1352] disabled:opacity-60"
              >
                {loading ? 'Ingresando...' : 'Ingresar a Prácticas UCN'}
              </button>
            </form>
          )}

          {mode === 'register-student' && (
            <form onSubmit={handleRegisterStudent} className="space-y-4">
              <div>
                <h2 className="text-2xl font-semibold text-[#3b1e6d]">Registro de estudiante</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Crea tu perfil académico para consultar vacantes y postularte a prácticas.
                </p>
              </div>

              <div>
                <label htmlFor="est-nombre" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Nombre completo
                </label>
                <input
                  id="est-nombre"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.nombreMax}
                  value={estNombre}
                  onChange={(e) => setEstNombre(e.target.value)}
                  placeholder="Laura Gómez Martínez"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div>
                <label htmlFor="est-correo" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Correo electrónico
                </label>
                <input
                  id="est-correo"
                  type="email"
                  required
                  maxLength={FIELD_LIMITS.correoMax}
                  value={estCorreo}
                  onChange={(e) => setEstCorreo(e.target.value)}
                  placeholder="estudiante@soyucn.edu.co"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="est-programa" className="mb-1.5 block text-sm font-medium text-slate-800">
                    Programa académico
                  </label>
                  <input
                    id="est-programa"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.programaMax}
                    value={estPrograma}
                    onChange={(e) => setEstPrograma(e.target.value)}
                    placeholder="Ingeniería Informática"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                  />
                </div>

                <div>
                  <label htmlFor="est-semestre" className="mb-1.5 block text-sm font-medium text-slate-800">
                    Semestre
                  </label>
                  <input
                    id="est-semestre"
                    type="number"
                    required
                    min={FIELD_LIMITS.semestreMin}
                    max={FIELD_LIMITS.semestreMax}
                    value={estSemestre}
                    onChange={(e) => setEstSemestre(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="est-password" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Contraseña
                </label>
                <input
                  id="est-password"
                  type="password"
                  required
                  minLength={6}
                  value={estPassword}
                  onChange={(e) => setEstPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#3b1e6d] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2a1352] disabled:opacity-60"
              >
                {loading ? 'Registrando estudiante...' : 'Registrar cuenta de estudiante'}
              </button>
            </form>
          )}

          {mode === 'register-company' && (
            <form onSubmit={handleRegisterCompany} className="space-y-4">
              <div>
                <div className="flex items-center gap-2 text-[#0891b2]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  <span className="text-xs font-medium">Convenio de Prácticas</span>
                </div>
                <h2 className="mt-1 text-2xl font-semibold text-[#3b1e6d]">Registro de empresa</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Registra tu organización para publicar vacantes y hacer seguimiento a practicantes.
                </p>
              </div>

              <div>
                <label htmlFor="emp-nombre" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Nombre de la empresa
                </label>
                <input
                  id="emp-nombre"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.empresaNombreMax}
                  value={empNombre}
                  onChange={(e) => setEmpNombre(e.target.value)}
                  placeholder="Soluciones Tecnológicas S.A.S."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="emp-nit" className="mb-1.5 block text-sm font-medium text-slate-800">
                    NIT
                  </label>
                  <input
                    id="emp-nit"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.nitMax}
                    value={empNit}
                    onChange={(e) => setEmpNit(e.target.value)}
                    placeholder="900123456-7"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                  />
                </div>

                <div>
                  <label htmlFor="emp-telefono" className="mb-1.5 block text-sm font-medium text-slate-800">
                    Teléfono
                  </label>
                  <input
                    id="emp-telefono"
                    type="tel"
                    required
                    maxLength={FIELD_LIMITS.telefonoMax}
                    value={empTelefono}
                    onChange={(e) => setEmpTelefono(e.target.value)}
                    placeholder="3001234567"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="emp-correo" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Correo de contacto
                </label>
                <input
                  id="emp-correo"
                  type="email"
                  required
                  maxLength={FIELD_LIMITS.correoMax}
                  value={empCorreo}
                  onChange={(e) => setEmpCorreo(e.target.value)}
                  placeholder="talento@empresa.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <div>
                <label htmlFor="emp-password" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Contraseña
                </label>
                <input
                  id="emp-password"
                  type="password"
                  required
                  minLength={6}
                  value={empPassword}
                  onChange={(e) => setEmpPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#3b1e6d] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2a1352] disabled:opacity-60"
              >
                {loading ? 'Registrando empresa...' : 'Registrar cuenta de empresa'}
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0891b2] hover:text-[#0e7490]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Volver a iniciar sesión
              </button>

              <div>
                <div className="flex items-center gap-2 text-[#3b1e6d]">
                  <KeyRound className="h-5 w-5" aria-hidden="true" />
                  <h2 className="text-2xl font-semibold">Recuperar contraseña</h2>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  Ingresa tu correo registrado y recibirás instrucciones para restablecer tu clave.
                </p>
              </div>

              <div>
                <label htmlFor="reset-correo" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Correo electrónico
                </label>
                <input
                  id="reset-correo"
                  type="email"
                  required
                  value={loginCorreo}
                  onChange={(e) => setLoginCorreo(e.target.value)}
                  placeholder="nombre@correo.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0891b2] focus:outline-none focus:ring-2 focus:ring-[#0891b2]/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#0891b2] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0e7490] disabled:opacity-60"
              >
                {loading ? 'Enviando enlace...' : 'Enviar enlace de recuperación'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

import { useState } from 'react';
import { Layout, type SeccionActiva } from './components/Layout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { isFirebaseConfigured, missingFirebaseEnvVars } from './firebase/firebase';
import { AuthPage } from './pages/AuthPage';
import { InformesPage } from './pages/InformesPage';
import { PerfilPage } from './pages/PerfilPage';
import { VacantesPage } from './pages/VacantesPage';
import { UCN_BRAND } from './styles/uiTokens';

function FirebaseSetupNotice() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-8">
        <p className="text-xs font-medium text-[#0891b2]">{UCN_BRAND.institution}</p>
        <h1 className="mt-1 text-2xl font-semibold text-[#3b1e6d]">
          Configuración pendiente de Firebase
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Para conectar <strong>{UCN_BRAND.name}</strong> con tu proyecto de Firebase, crea un
          archivo <code className="font-mono text-xs text-slate-800">.env</code> en la raíz del
          proyecto a partir de{' '}
          <code className="font-mono text-xs text-slate-800">.env.example</code> y define las
          siguientes variables de entorno:
        </p>

        <ul className="mt-4 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800">
          {missingFirebaseEnvVars.map((envVar) => (
            <li key={envVar}>{envVar}</li>
          ))}
        </ul>

        <p className="mt-4 text-xs text-slate-500">
          Obtén estos valores en Firebase Console → Configuración del proyecto → Tus apps → App web,
          y reinicia el servidor de desarrollo después de guardar el archivo{' '}
          <code className="font-mono">.env</code>.
        </p>
      </div>
    </div>
  );
}

function AppShell() {
  const { firebaseUser, usuario, estudiante, empresa, rol, loading, error, logout } = useAuth();
  const [seccion, setSeccion] = useState<SeccionActiva>('vacantes');

  if (!isFirebaseConfigured) {
    return <FirebaseSetupNotice />;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#3b1e6d] border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Cargando sesión de Prácticas UCN...
          </p>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !usuario || !rol) {
    return <AuthPage />;
  }

  const nombreUsuario =
    rol === 'estudiante'
      ? (estudiante?.nombre ?? usuario.correo)
      : (empresa?.nombre ?? usuario.correo);

  return (
    <Layout
      rol={rol}
      nombreUsuario={nombreUsuario}
      correoUsuario={usuario.correo}
      seccion={seccion}
      onChangeSeccion={setSeccion}
      onLogout={logout}
    >
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {seccion === 'vacantes' && <VacantesPage />}
      {seccion === 'informes' && <InformesPage />}
      {seccion === 'perfil' && <PerfilPage />}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

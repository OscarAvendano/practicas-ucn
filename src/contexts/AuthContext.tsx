import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { auth, isFirebaseConfigured } from '../firebase/firebase';
import type { Empresa, Estudiante, RolUsuario, Usuario } from '../models/types';
import {
  cerrarSesion,
  obtenerContextoUsuario,
  type PerfilAutenticado,
} from '../services/authService';

interface AuthContextValue {
  firebaseUser: User | null;
  usuario: Usuario | null;
  estudiante: Estudiante | null;
  empresa: Empresa | null;
  rol: RolUsuario | null;
  loading: boolean;
  error: string | null;
  refreshProfile: () => Promise<void>;
  setDirectProfile: (perfil: PerfilAutenticado) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [estudiante, setEstudiante] = useState<Estudiante | null>(null);
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setUsuario(null);
      setEstudiante(null);
      setEmpresa(null);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      const ctx = await obtenerContextoUsuario(user.uid);
      if (ctx) {
        setUsuario(ctx.usuario);
        setEstudiante(ctx.estudiante);
        setEmpresa(ctx.empresa);
        setError(null);
      } else {
        setUsuario(null);
        setEstudiante(null);
        setEmpresa(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible cargar el perfil del usuario.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        setLoading(true);
        void loadProfile(user);
      } else {
        void loadProfile(null);
      }
    });
    return () => unsubscribe();
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (firebaseUser) {
      await loadProfile(firebaseUser);
    }
  }, [firebaseUser, loadProfile]);

  const setDirectProfile = useCallback((perfil: PerfilAutenticado) => {
    setUsuario(perfil.usuario);
    setEstudiante(perfil.estudiante);
    setEmpresa(perfil.empresa);
    setError(null);
    setLoading(false);
  }, []);

  const logout = useCallback(async () => {
    await cerrarSesion();
    setUsuario(null);
    setEstudiante(null);
    setEmpresa(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        usuario,
        estudiante,
        empresa,
        rol: usuario?.rol ?? null,
        loading,
        error,
        refreshProfile,
        setDirectProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  }
  return ctx;
}

import {
  createUserWithEmailAndPassword,
  deleteUser,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase/firebase';
import type {
  Empresa,
  Estudiante,
  RegistroEmpresaInput,
  RegistroEstudianteInput,
  RolUsuario,
  Usuario,
} from '../models/types';
import { validarRegistroEmpresa, validarRegistroEstudiante } from './validation';

export interface PerfilAutenticado {
  usuario: Usuario;
  estudiante: Estudiante | null;
  empresa: Empresa | null;
}

export function mapAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta registrada con este correo electrónico.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos. Verifica tus credenciales.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Espera unos minutos antes de reintentar.';
    case 'auth/operation-not-allowed':
      return 'El inicio de sesión con Correo y Contraseña no está habilitado en Firebase Console (Authentication > Sign-in method).';
    default:
      return error instanceof Error
        ? error.message
        : 'Ocurrió un error inesperado en la autenticación.';
  }
}

export async function registrarEstudiante(
  input: RegistroEstudianteInput,
): Promise<PerfilAutenticado> {
  const validationError = validarRegistroEstudiante(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const correoLimpio = input.correo.trim().toLowerCase();
  const cred = await createUserWithEmailAndPassword(auth, correoLimpio, input.password);
  const uid = cred.user.uid;

  const usuarioDoc: Usuario = {
    uid,
    rol: 'estudiante',
    correo: correoLimpio,
    creado_en: serverTimestamp(),
  };

  const estudianteDoc: Estudiante = {
    id_estudiante: uid,
    uid_usuario: uid,
    nombre: input.nombre.trim(),
    correo: correoLimpio,
    programa: input.programa.trim(),
    semestre: Number(input.semestre),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'usuarios', uid), usuarioDoc);
    batch.set(doc(db, 'estudiantes', uid), estudianteDoc);
    await batch.commit();
  } catch (error) {
    await deleteUser(cred.user).catch(() => undefined);
    handleFirestoreError(error, OperationType.WRITE, `usuarios/${uid}`);
  }

  return {
    usuario: usuarioDoc,
    estudiante: estudianteDoc,
    empresa: null,
  };
}

export async function registrarEmpresa(
  input: RegistroEmpresaInput,
): Promise<PerfilAutenticado> {
  const validationError = validarRegistroEmpresa(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const correoLimpio = input.correo_contacto.trim().toLowerCase();
  const cred = await createUserWithEmailAndPassword(auth, correoLimpio, input.password);
  const uid = cred.user.uid;

  const usuarioDoc: Usuario = {
    uid,
    rol: 'empresa',
    correo: correoLimpio,
    creado_en: serverTimestamp(),
  };

  const empresaDoc: Empresa = {
    id_empresa: uid,
    uid_usuario: uid,
    nombre: input.nombre.trim(),
    nit: input.nit.trim(),
    correo_contacto: correoLimpio,
    telefono: input.telefono.trim(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'usuarios', uid), usuarioDoc);
    batch.set(doc(db, 'empresas', uid), empresaDoc);
    await batch.commit();
  } catch (error) {
    await deleteUser(cred.user).catch(() => undefined);
    handleFirestoreError(error, OperationType.WRITE, `usuarios/${uid}`);
  }

  return {
    usuario: usuarioDoc,
    estudiante: null,
    empresa: empresaDoc,
  };
}

export async function iniciarSesion(correo: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, correo.trim().toLowerCase(), password);
}

export async function cerrarSesion(): Promise<void> {
  await signOut(auth);
}

export async function recuperarContrasena(correo: string): Promise<void> {
  const cleanEmail = correo.trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error('Ingresa el correo electrónico de tu cuenta.');
  }
  await sendPasswordResetEmail(auth, cleanEmail);
}

export async function obtenerContextoUsuario(uid: string): Promise<PerfilAutenticado | null> {
  const usuarioPath = `usuarios/${uid}`;
  let usuarioSnap;
  try {
    usuarioSnap = await getDoc(doc(db, 'usuarios', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, usuarioPath);
  }

  if (!usuarioSnap.exists()) {
    return null;
  }

  const usuario = usuarioSnap.data() as Usuario;
  const rol: RolUsuario = usuario.rol;

  if (rol === 'estudiante') {
    const estPath = `estudiantes/${uid}`;
    try {
      const estSnap = await getDoc(doc(db, 'estudiantes', uid));
      return {
        usuario,
        estudiante: estSnap.exists() ? (estSnap.data() as Estudiante) : null,
        empresa: null,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, estPath);
    }
  }

  const empPath = `empresas/${uid}`;
  try {
    const empSnap = await getDoc(doc(db, 'empresas', uid));
    return {
      usuario,
      estudiante: null,
      empresa: empSnap.exists() ? (empSnap.data() as Empresa) : null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, empPath);
  }
}

export async function actualizarPerfilEstudiante(
  uid: string,
  datos: Pick<Estudiante, 'nombre' | 'programa' | 'semestre'>,
): Promise<void> {
  const path = `estudiantes/${uid}`;
  try {
    await updateDoc(doc(db, 'estudiantes', uid), {
      nombre: datos.nombre.trim(),
      programa: datos.programa.trim(),
      semestre: Number(datos.semestre),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function actualizarPerfilEmpresa(
  uid: string,
  datos: Pick<Empresa, 'nombre' | 'nit' | 'correo_contacto' | 'telefono'>,
): Promise<void> {
  const path = `empresas/${uid}`;
  try {
    await updateDoc(doc(db, 'empresas', uid), {
      nombre: datos.nombre.trim(),
      nit: datos.nit.trim(),
      correo_contacto: datos.correo_contacto.trim().toLowerCase(),
      telefono: datos.telefono.trim(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

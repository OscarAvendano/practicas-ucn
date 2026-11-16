import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockCreateUserWithEmailAndPassword = vi.fn();
const mockDeleteUser = vi.fn();
const mockSignInWithEmailAndPassword = vi.fn();
const mockSignOut = vi.fn();
const mockSendPasswordResetEmail = vi.fn();

const mockBatchSet = vi.fn();
const mockBatchCommit = vi.fn();
const mockSetDoc = vi.fn();
const mockGetDoc = vi.fn();
const mockGetDocs = vi.fn();
const mockUpdateDoc = vi.fn();
const mockDoc = vi.fn();
const mockCollection = vi.fn();
const mockQuery = vi.fn();
const mockWhere = vi.fn();
const mockServerTimestamp = vi.fn(() => 'SERVER_TIMESTAMP');

vi.mock('../firebase/firebase', () => ({
  auth: { currentUser: { uid: 'uid-test', email: 'test@soyucn.edu.co' } },
  db: {},
  isFirebaseConfigured: true,
  missingFirebaseEnvVars: [],
  OperationType: {
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    LIST: 'list',
    GET: 'get',
    WRITE: 'write',
  },
  handleFirestoreError: (err: unknown) => {
    throw err instanceof Error ? err : new Error(String(err));
  },
  getTimestampMillis: () => 0,
}));

vi.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: (...args: unknown[]) =>
    mockCreateUserWithEmailAndPassword(...args),
  deleteUser: (...args: unknown[]) => mockDeleteUser(...args),
  signInWithEmailAndPassword: (...args: unknown[]) =>
    mockSignInWithEmailAndPassword(...args),
  signOut: (...args: unknown[]) => mockSignOut(...args),
  sendPasswordResetEmail: (...args: unknown[]) => mockSendPasswordResetEmail(...args),
}));

vi.mock('firebase/firestore', () => ({
  doc: (...args: unknown[]) => mockDoc(...args),
  collection: (...args: unknown[]) => mockCollection(...args),
  query: (...args: unknown[]) => mockQuery(...args),
  where: (...args: unknown[]) => mockWhere(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  serverTimestamp: () => mockServerTimestamp(),
  writeBatch: () => ({
    set: mockBatchSet,
    commit: mockBatchCommit,
  }),
}));

import {
  cerrarSesion,
  iniciarSesion,
  registrarEmpresa,
  registrarEstudiante,
} from '../services/authService';
import { crearVacante, listarVacantesAbiertas } from '../services/vacantesService';
import {
  actualizarEstadoPostulacion,
  postularseAVacante,
} from '../services/postulacionesService';
import { crearInformePractica } from '../services/informesService';
import type { Empresa, Estudiante, Vacante } from '../models/types';

describe('Prácticas UCN — Pruebas Unitarias de Servicios', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDoc.mockImplementation((_dbOrCol: unknown, colOrId?: string, id?: string) => ({
      id: id ?? colOrId ?? 'auto-doc-id',
      path: id ? `${colOrId}/${id}` : `${String(colOrId)}`,
    }));
    mockCollection.mockImplementation((_db: unknown, name: string) => ({ name }));
    mockQuery.mockImplementation((...args: unknown[]) => ({ args }));
    mockWhere.mockImplementation((...args: unknown[]) => ({ args }));
  });

  it('PRU-01: Verifica el registro correcto de un estudiante en Auth y Firestore', async () => {
    mockCreateUserWithEmailAndPassword.mockResolvedValueOnce({
      user: { uid: 'est-uid-001', email: 'laura@soyucn.edu.co' },
    });
    mockBatchCommit.mockResolvedValueOnce(undefined);

    const perfil = await registrarEstudiante({
      nombre: 'Laura Gómez Martínez',
      correo: 'Laura@SoyUCN.edu.co',
      programa: 'Ingeniería Informática',
      semestre: 8,
      password: 'Password123',
    });

    expect(mockCreateUserWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      'laura@soyucn.edu.co',
      'Password123',
    );
    expect(mockBatchSet).toHaveBeenCalledTimes(2);
    expect(mockBatchCommit).toHaveBeenCalledTimes(1);
    expect(perfil.usuario.rol).toBe('estudiante');
    expect(perfil.estudiante).toEqual({
      id_estudiante: 'est-uid-001',
      uid_usuario: 'est-uid-001',
      nombre: 'Laura Gómez Martínez',
      correo: 'laura@soyucn.edu.co',
      programa: 'Ingeniería Informática',
      semestre: 8,
    });
  });

  it('PRU-02: Verifica el registro correcto de una empresa en Auth y Firestore', async () => {
    mockCreateUserWithEmailAndPassword.mockResolvedValueOnce({
      user: { uid: 'emp-uid-001', email: 'talento@empresa.com' },
    });
    mockBatchCommit.mockResolvedValueOnce(undefined);

    const perfil = await registrarEmpresa({
      nombre: 'Soluciones Tecnológicas S.A.S.',
      nit: '900123456-7',
      correo_contacto: 'Talento@Empresa.com',
      telefono: '3001234567',
      password: 'Password123',
    });

    expect(mockCreateUserWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      'talento@empresa.com',
      'Password123',
    );
    expect(mockBatchSet).toHaveBeenCalledTimes(2);
    expect(perfil.usuario.rol).toBe('empresa');
    expect(perfil.empresa).toEqual({
      id_empresa: 'emp-uid-001',
      uid_usuario: 'emp-uid-001',
      nombre: 'Soluciones Tecnológicas S.A.S.',
      nit: '900123456-7',
      correo_contacto: 'talento@empresa.com',
      telefono: '3001234567',
    });
  });

  it('PRU-03: Verifica inicio y cierre de sesión con Firebase Auth', async () => {
    mockSignInWithEmailAndPassword.mockResolvedValueOnce({
      user: { uid: 'est-uid-001' },
    });
    mockSignOut.mockResolvedValueOnce(undefined);

    await iniciarSesion('Laura@SoyUCN.edu.co', 'Password123');
    expect(mockSignInWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      'laura@soyucn.edu.co',
      'Password123',
    );

    await cerrarSesion();
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it('PRU-04: Verifica la publicación correcta de una vacante por una empresa', async () => {
    mockDoc.mockReturnValueOnce({ id: 'vac-001', path: 'vacantes/vac-001' });
    mockSetDoc.mockResolvedValueOnce(undefined);

    const empresa: Empresa = {
      id_empresa: 'emp-uid-001',
      uid_usuario: 'emp-uid-001',
      nombre: 'Soluciones Tecnológicas S.A.S.',
      nit: '900123456-7',
      correo_contacto: 'talento@empresa.com',
      telefono: '3001234567',
    };

    const vacante = await crearVacante(empresa, {
      titulo: 'Practicante de Desarrollo Web',
      descripcion: 'Apoyo en desarrollo de módulos React y TypeScript para plataforma interna.',
      requisitos: 'Estudiante de últimos semestres de Ingeniería Informática.',
      ubicacion: 'Medellín',
      modalidad: 'Híbrido',
      estado: 'Abierta',
    });

    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    expect(vacante.id_vacante).toBe('vac-001');
    expect(vacante.id_empresa).toBe('emp-uid-001');
    expect(vacante.estado).toBe('Abierta');
    expect(vacante.modalidad).toBe('Híbrido');
  });

  it('PRU-05: Verifica la consulta de vacantes abiertas para estudiantes', async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        {
          data: () => ({
            id_vacante: 'vac-001',
            id_empresa: 'emp-uid-001',
            nombre_empresa: 'Soluciones Tecnológicas S.A.S.',
            titulo: 'Practicante de Desarrollo Web',
            descripcion: 'Desarrollo web en React.',
            requisitos: 'TypeScript',
            ubicacion: 'Medellín',
            modalidad: 'Remoto',
            estado: 'Abierta',
          }),
        },
      ],
    });

    const abiertas = await listarVacantesAbiertas();
    expect(mockWhere).toHaveBeenCalledWith('estado', '==', 'Abierta');
    expect(abiertas).toHaveLength(1);
    expect(abiertas[0].titulo).toBe('Practicante de Desarrollo Web');
  });

  it('PRU-06: Evita que un estudiante se postule dos veces a la misma vacante', async () => {
    const estudiante: Estudiante = {
      id_estudiante: 'est-uid-001',
      uid_usuario: 'est-uid-001',
      nombre: 'Laura Gómez Martínez',
      correo: 'laura@soyucn.edu.co',
      programa: 'Ingeniería Informática',
      semestre: 8,
    };

    const vacante: Vacante = {
      id_vacante: 'vac-001',
      id_empresa: 'emp-uid-001',
      nombre_empresa: 'Soluciones Tecnológicas S.A.S.',
      titulo: 'Practicante de Desarrollo Web',
      descripcion: 'Apoyo en desarrollo web.',
      requisitos: 'Conocimientos en TypeScript.',
      ubicacion: 'Medellín',
      modalidad: 'Remoto',
      estado: 'Abierta',
      fecha_publicacion: 'SERVER_TIMESTAMP',
    };

    // Primera postulación: documento no existe todavía
    mockGetDoc.mockResolvedValueOnce({ exists: () => false });
    mockSetDoc.mockResolvedValueOnce(undefined);

    const primera = await postularseAVacante(estudiante, vacante);
    expect(primera.id_postulacion).toBe('vac-001__est-uid-001');
    expect(primera.estado).toBe('Pendiente');

    // Segunda postulación: documento ya existe en Firestore
    mockGetDoc.mockResolvedValueOnce({ exists: () => true });

    await expect(postularseAVacante(estudiante, vacante)).rejects.toThrow(
      'Ya te encuentras postulado a esta vacante.',
    );
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
  });

  it('PRU-07: Impide postularse a una vacante cerrada', async () => {
    const estudiante: Estudiante = {
      id_estudiante: 'est-uid-001',
      uid_usuario: 'est-uid-001',
      nombre: 'Laura Gómez Martínez',
      correo: 'laura@soyucn.edu.co',
      programa: 'Ingeniería Informática',
      semestre: 8,
    };

    const vacanteCerrada: Vacante = {
      id_vacante: 'vac-cerrada',
      id_empresa: 'emp-uid-001',
      nombre_empresa: 'Soluciones Tecnológicas S.A.S.',
      titulo: 'Practicante QA',
      descripcion: 'Pruebas automatizadas.',
      requisitos: 'Bases en testing.',
      ubicacion: 'Bogotá',
      modalidad: 'Presencial',
      estado: 'Cerrada',
      fecha_publicacion: 'SERVER_TIMESTAMP',
    };

    await expect(postularseAVacante(estudiante, vacanteCerrada)).rejects.toThrow(
      'No es posible postularse a una vacante cerrada.',
    );
    expect(mockSetDoc).not.toHaveBeenCalled();
  });

  it('PRU-08: Verifica actualización de estado de postulación y registro de informe válido', async () => {
    mockUpdateDoc.mockResolvedValueOnce(undefined);
    await actualizarEstadoPostulacion('vac-001__est-uid-001', 'Aprobada');
    expect(mockUpdateDoc).toHaveBeenCalledWith(expect.anything(), { estado: 'Aprobada' });

    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({
        id_postulacion: 'vac-001__est-uid-001',
        id_empresa: 'emp-uid-001',
        id_estudiante: 'est-uid-001',
        nombre_estudiante: 'Laura Gómez Martínez',
        titulo_vacante: 'Practicante de Desarrollo Web',
        estado: 'Aprobada',
      }),
    });
    mockDoc.mockImplementation((_arg1: unknown, col?: string, id?: string) =>
      id
        ? { id, path: `${col}/${id}` }
        : { id: 'inf-001', path: 'informes_practica/inf-001' },
    );
    mockSetDoc.mockResolvedValueOnce(undefined);

    const informe = await crearInformePractica('emp-uid-001', {
      id_postulacion: 'vac-001__est-uid-001',
      fecha_informe: '2026-11-15',
      descripcion: 'Completó la implementación del módulo de autenticación y pruebas unitarias.',
      observaciones: 'Excelente cumplimiento en las entregas semanales.',
    });

    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    expect(informe.id_informe).toBe('inf-001');
    expect(informe.id_postulacion).toBe('vac-001__est-uid-001');
    expect(informe.creado_por).toBe('emp-uid-001');
  });

  it('PRU-09: Impide registrar un informe sin una postulación existente o perteneciente a otra empresa', async () => {
    mockGetDoc.mockResolvedValueOnce({ exists: () => false });

    await expect(
      crearInformePractica('emp-uid-001', {
        id_postulacion: 'inexistente__est-uid-001',
        fecha_informe: '2026-11-15',
        descripcion: 'Avance de prueba sin postulación.',
        observaciones: '',
      }),
    ).rejects.toThrow('La postulación seleccionada no existe.');

    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({
        id_postulacion: 'vac-999__est-uid-001',
        id_empresa: 'otra-empresa-uid',
        id_estudiante: 'est-uid-001',
        nombre_estudiante: 'Laura Gómez Martínez',
        titulo_vacante: 'Otra vacante',
        estado: 'Aprobada',
      }),
    });

    await expect(
      crearInformePractica('emp-uid-001', {
        id_postulacion: 'vac-999__est-uid-001',
        fecha_informe: '2026-11-15',
        descripcion: 'Intento de registro sobre postulación ajena.',
        observaciones: '',
      }),
    ).rejects.toThrow('No tienes permisos para registrar informes sobre esta postulación.');
    expect(mockSetDoc).not.toHaveBeenCalled();
  });
});

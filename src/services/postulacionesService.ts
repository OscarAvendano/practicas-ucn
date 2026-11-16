import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  getTimestampMillis,
  handleFirestoreError,
  OperationType,
} from '../firebase/firebase';
import type {
  EstadoPostulacion,
  Estudiante,
  Postulacion,
  Vacante,
} from '../models/types';
import { buildPostulacionId } from './validation';

const COLLECTION = 'postulaciones';

export async function postularseAVacante(
  estudiante: Estudiante,
  vacante: Vacante,
): Promise<Postulacion> {
  if (vacante.estado !== 'Abierta') {
    throw new Error('No es posible postularse a una vacante cerrada.');
  }

  const idPostulacion = buildPostulacionId(vacante.id_vacante, estudiante.id_estudiante);
  const postRef = doc(db, COLLECTION, idPostulacion);

  let existente;
  try {
    existente = await getDoc(postRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${idPostulacion}`);
  }

  if (existente.exists()) {
    throw new Error('Ya te encuentras postulado a esta vacante.');
  }

  const payload: Postulacion = {
    id_postulacion: idPostulacion,
    id_estudiante: estudiante.id_estudiante,
    id_vacante: vacante.id_vacante,
    id_empresa: vacante.id_empresa,
    nombre_estudiante: estudiante.nombre,
    programa_estudiante: estudiante.programa,
    semestre_estudiante: estudiante.semestre,
    correo_estudiante: estudiante.correo,
    titulo_vacante: vacante.titulo,
    nombre_empresa: vacante.nombre_empresa,
    ubicacion_vacante: vacante.ubicacion,
    modalidad_vacante: vacante.modalidad,
    fecha_postulacion: serverTimestamp(),
    estado: 'Pendiente',
  };

  try {
    await setDoc(postRef, payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION}/${idPostulacion}`);
  }
}

export async function listarPostulacionesEstudiante(
  idEstudiante: string,
): Promise<Postulacion[]> {
  try {
    const q = query(collection(db, COLLECTION), where('id_estudiante', '==', idEstudiante));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Postulacion)
      .sort(
        (a, b) =>
          getTimestampMillis(b.fecha_postulacion) - getTimestampMillis(a.fecha_postulacion),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
  }
}

export async function listarPostulacionesEmpresa(idEmpresa: string): Promise<Postulacion[]> {
  try {
    const q = query(collection(db, COLLECTION), where('id_empresa', '==', idEmpresa));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Postulacion)
      .sort(
        (a, b) =>
          getTimestampMillis(b.fecha_postulacion) - getTimestampMillis(a.fecha_postulacion),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
  }
}

export async function actualizarEstadoPostulacion(
  idPostulacion: string,
  nuevoEstado: EstadoPostulacion,
): Promise<void> {
  const path = `${COLLECTION}/${idPostulacion}`;
  try {
    await updateDoc(doc(db, COLLECTION, idPostulacion), {
      estado: nuevoEstado,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

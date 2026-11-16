import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  getTimestampMillis,
  handleFirestoreError,
  OperationType,
} from '../firebase/firebase';
import type { InformeInput, InformePractica, Postulacion } from '../models/types';
import { validarInforme } from './validation';

const COLLECTION = 'informes_practica';

export async function crearInformePractica(
  idEmpresa: string,
  input: InformeInput,
): Promise<InformePractica> {
  const validationError = validarInforme(input);
  if (validationError) {
    throw new Error(validationError);
  }

  let postSnap;
  try {
    postSnap = await getDoc(doc(db, 'postulaciones', input.id_postulacion));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `postulaciones/${input.id_postulacion}`);
  }

  if (!postSnap.exists()) {
    throw new Error('La postulación seleccionada no existe.');
  }

  const postulacion = postSnap.data() as Postulacion;
  if (postulacion.id_empresa !== idEmpresa) {
    throw new Error('No tienes permisos para registrar informes sobre esta postulación.');
  }
  if (postulacion.estado === 'Rechazada') {
    throw new Error('No se pueden registrar informes sobre una postulación rechazada.');
  }

  const docRef = doc(collection(db, COLLECTION));
  const payload: InformePractica = {
    id_informe: docRef.id,
    id_postulacion: postulacion.id_postulacion,
    id_empresa: idEmpresa,
    id_estudiante: postulacion.id_estudiante,
    nombre_estudiante: postulacion.nombre_estudiante,
    titulo_vacante: postulacion.titulo_vacante,
    fecha_informe: input.fecha_informe.trim(),
    fecha_registro: serverTimestamp(),
    descripcion: input.descripcion.trim(),
    observaciones: input.observaciones.trim(),
    creado_por: idEmpresa,
  };

  try {
    await setDoc(docRef, payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION}/${docRef.id}`);
  }
}

export async function listarInformesEmpresa(idEmpresa: string): Promise<InformePractica[]> {
  try {
    const q = query(collection(db, COLLECTION), where('id_empresa', '==', idEmpresa));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as InformePractica)
      .sort((a, b) => getTimestampMillis(b.fecha_registro) - getTimestampMillis(a.fecha_registro));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
  }
}

export async function listarInformesEstudiante(
  idEstudiante: string,
): Promise<InformePractica[]> {
  try {
    const q = query(collection(db, COLLECTION), where('id_estudiante', '==', idEstudiante));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as InformePractica)
      .sort((a, b) => getTimestampMillis(b.fecha_registro) - getTimestampMillis(a.fecha_registro));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
  }
}

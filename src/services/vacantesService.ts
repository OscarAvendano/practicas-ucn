import {
  collection,
  doc,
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
import type { Empresa, Vacante, VacanteInput } from '../models/types';
import { validarVacante } from './validation';

const COLLECTION = 'vacantes';

export async function crearVacante(empresa: Empresa, input: VacanteInput): Promise<Vacante> {
  const validationError = validarVacante(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const docRef = doc(collection(db, COLLECTION));
  const payload: Vacante = {
    id_vacante: docRef.id,
    id_empresa: empresa.id_empresa,
    nombre_empresa: empresa.nombre,
    titulo: input.titulo.trim(),
    descripcion: input.descripcion.trim(),
    requisitos: input.requisitos.trim(),
    ubicacion: input.ubicacion.trim(),
    modalidad: input.modalidad,
    estado: input.estado,
    fecha_publicacion: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION}/${docRef.id}`);
  }
}

export async function actualizarVacante(
  idVacante: string,
  nombreEmpresa: string,
  input: VacanteInput,
): Promise<void> {
  const validationError = validarVacante(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const path = `${COLLECTION}/${idVacante}`;
  try {
    await updateDoc(doc(db, COLLECTION, idVacante), {
      nombre_empresa: nombreEmpresa,
      titulo: input.titulo.trim(),
      descripcion: input.descripcion.trim(),
      requisitos: input.requisitos.trim(),
      ubicacion: input.ubicacion.trim(),
      modalidad: input.modalidad,
      estado: input.estado,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cerrarVacante(idVacante: string): Promise<void> {
  const path = `${COLLECTION}/${idVacante}`;
  try {
    await updateDoc(doc(db, COLLECTION, idVacante), {
      estado: 'Cerrada',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listarVacantesEmpresa(idEmpresa: string): Promise<Vacante[]> {
  try {
    const q = query(collection(db, COLLECTION), where('id_empresa', '==', idEmpresa));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Vacante)
      .sort(
        (a, b) =>
          getTimestampMillis(b.fecha_publicacion) - getTimestampMillis(a.fecha_publicacion),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
  }
}

export async function listarVacantesAbiertas(): Promise<Vacante[]> {
  try {
    const q = query(collection(db, COLLECTION), where('estado', '==', 'Abierta'));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Vacante)
      .sort(
        (a, b) =>
          getTimestampMillis(b.fecha_publicacion) - getTimestampMillis(a.fecha_publicacion),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
  }
}

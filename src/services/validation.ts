import {
  FIELD_LIMITS,
  MODALIDADES_VACANTE,
  ESTADOS_VACANTE,
  type InformeInput,
  type RegistroEmpresaInput,
  type RegistroEstudianteInput,
  type VacanteInput,
} from '../models/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIT_REGEX = /^[0-9.\-]+$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export function validarRegistroEstudiante(input: RegistroEstudianteInput): string | null {
  const nombre = input.nombre.trim();
  const correo = input.correo.trim();
  const programa = input.programa.trim();

  if (nombre.length < FIELD_LIMITS.nombreMin || nombre.length > FIELD_LIMITS.nombreMax) {
    return `El nombre completo debe tener entre ${FIELD_LIMITS.nombreMin} y ${FIELD_LIMITS.nombreMax} caracteres.`;
  }
  if (
    correo.length < FIELD_LIMITS.correoMin ||
    correo.length > FIELD_LIMITS.correoMax ||
    !EMAIL_REGEX.test(correo)
  ) {
    return 'Ingresa un correo electrónico válido.';
  }
  if (programa.length < FIELD_LIMITS.programaMin || programa.length > FIELD_LIMITS.programaMax) {
    return `El programa académico debe tener entre ${FIELD_LIMITS.programaMin} y ${FIELD_LIMITS.programaMax} caracteres.`;
  }
  if (
    !Number.isInteger(input.semestre) ||
    input.semestre < FIELD_LIMITS.semestreMin ||
    input.semestre > FIELD_LIMITS.semestreMax
  ) {
    return `El semestre debe ser un número entero entre ${FIELD_LIMITS.semestreMin} y ${FIELD_LIMITS.semestreMax}.`;
  }
  if (!input.password || input.password.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  return null;
}

export function validarRegistroEmpresa(input: RegistroEmpresaInput): string | null {
  const nombre = input.nombre.trim();
  const nit = input.nit.trim();
  const correo = input.correo_contacto.trim();
  const telefono = input.telefono.trim();

  if (nombre.length < FIELD_LIMITS.nombreMin || nombre.length > FIELD_LIMITS.empresaNombreMax) {
    return `El nombre de la empresa debe tener entre ${FIELD_LIMITS.nombreMin} y ${FIELD_LIMITS.empresaNombreMax} caracteres.`;
  }
  if (nit.length < FIELD_LIMITS.nitMin || nit.length > FIELD_LIMITS.nitMax || !NIT_REGEX.test(nit)) {
    return 'El NIT solo debe contener números, puntos o guiones (mínimo 5 caracteres).';
  }
  if (
    correo.length < FIELD_LIMITS.correoMin ||
    correo.length > FIELD_LIMITS.correoMax ||
    !EMAIL_REGEX.test(correo)
  ) {
    return 'Ingresa un correo de contacto válido.';
  }
  if (telefono.length < FIELD_LIMITS.telefonoMin || telefono.length > FIELD_LIMITS.telefonoMax) {
    return `El teléfono debe tener entre ${FIELD_LIMITS.telefonoMin} y ${FIELD_LIMITS.telefonoMax} caracteres.`;
  }
  if (!input.password || input.password.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  return null;
}

export function validarVacante(input: VacanteInput): string | null {
  const titulo = input.titulo.trim();
  const descripcion = input.descripcion.trim();
  const requisitos = input.requisitos.trim();
  const ubicacion = input.ubicacion.trim();

  if (titulo.length < FIELD_LIMITS.tituloMin || titulo.length > FIELD_LIMITS.tituloMax) {
    return `El título debe tener entre ${FIELD_LIMITS.tituloMin} y ${FIELD_LIMITS.tituloMax} caracteres.`;
  }
  if (
    descripcion.length < FIELD_LIMITS.descripcionMin ||
    descripcion.length > FIELD_LIMITS.descripcionMax
  ) {
    return `La descripción debe tener entre ${FIELD_LIMITS.descripcionMin} y ${FIELD_LIMITS.descripcionMax} caracteres.`;
  }
  if (
    requisitos.length < FIELD_LIMITS.requisitosMin ||
    requisitos.length > FIELD_LIMITS.requisitosMax
  ) {
    return `Los requisitos deben tener entre ${FIELD_LIMITS.requisitosMin} y ${FIELD_LIMITS.requisitosMax} caracteres.`;
  }
  if (ubicacion.length < FIELD_LIMITS.ubicacionMin || ubicacion.length > FIELD_LIMITS.ubicacionMax) {
    return `La ubicación debe tener entre ${FIELD_LIMITS.ubicacionMin} y ${FIELD_LIMITS.ubicacionMax} caracteres.`;
  }
  if (!MODALIDADES_VACANTE.includes(input.modalidad)) {
    return 'Selecciona una modalidad válida.';
  }
  if (!ESTADOS_VACANTE.includes(input.estado)) {
    return 'Selecciona un estado válido.';
  }
  return null;
}

export function validarInforme(input: InformeInput): string | null {
  if (!input.id_postulacion.trim()) {
    return 'Debes seleccionar una postulación válida.';
  }
  if (!DATE_REGEX.test(input.fecha_informe.trim())) {
    return 'La fecha del informe debe tener el formato YYYY-MM-DD.';
  }
  const descripcion = input.descripcion.trim();
  if (
    descripcion.length < FIELD_LIMITS.informeDescripcionMin ||
    descripcion.length > FIELD_LIMITS.informeDescripcionMax
  ) {
    return `La descripción del avance debe tener entre ${FIELD_LIMITS.informeDescripcionMin} y ${FIELD_LIMITS.informeDescripcionMax} caracteres.`;
  }
  if (input.observaciones.trim().length > FIELD_LIMITS.informeObservacionesMax) {
    return `Las observaciones no pueden superar ${FIELD_LIMITS.informeObservacionesMax} caracteres.`;
  }
  return null;
}

export function buildPostulacionId(idVacante: string, idEstudiante: string): string {
  return `${idVacante}__${idEstudiante}`;
}

export type RolUsuario = 'estudiante' | 'empresa';

export type ModalidadVacante = 'Presencial' | 'Remoto' | 'Híbrido';

export type EstadoVacante = 'Abierta' | 'Cerrada';

export type EstadoPostulacion = 'Pendiente' | 'En revisión' | 'Aprobada' | 'Rechazada';

export const MODALIDADES_VACANTE: ModalidadVacante[] = ['Presencial', 'Remoto', 'Híbrido'];

export const ESTADOS_VACANTE: EstadoVacante[] = ['Abierta', 'Cerrada'];

export const ESTADOS_POSTULACION: EstadoPostulacion[] = [
  'Pendiente',
  'En revisión',
  'Aprobada',
  'Rechazada',
];

export const FIELD_LIMITS = {
  nombreMin: 2,
  nombreMax: 120,
  empresaNombreMax: 150,
  correoMin: 5,
  correoMax: 160,
  programaMin: 2,
  programaMax: 120,
  semestreMin: 1,
  semestreMax: 12,
  nitMin: 5,
  nitMax: 30,
  telefonoMin: 7,
  telefonoMax: 25,
  tituloMin: 3,
  tituloMax: 150,
  descripcionMin: 10,
  descripcionMax: 3000,
  requisitosMin: 5,
  requisitosMax: 2000,
  ubicacionMin: 2,
  ubicacionMax: 120,
  informeDescripcionMin: 5,
  informeDescripcionMax: 3000,
  informeObservacionesMax: 2000,
} as const;

export interface Usuario {
  uid: string;
  rol: RolUsuario;
  correo: string;
  creado_en: unknown;
}

export interface Estudiante {
  id_estudiante: string;
  uid_usuario: string;
  nombre: string;
  correo: string;
  programa: string;
  semestre: number;
}

export interface Empresa {
  id_empresa: string;
  uid_usuario: string;
  nombre: string;
  nit: string;
  correo_contacto: string;
  telefono: string;
}

export interface Vacante {
  id_vacante: string;
  id_empresa: string;
  nombre_empresa: string;
  titulo: string;
  descripcion: string;
  requisitos: string;
  ubicacion: string;
  modalidad: ModalidadVacante;
  estado: EstadoVacante;
  fecha_publicacion: unknown;
}

export interface Postulacion {
  id_postulacion: string;
  id_estudiante: string;
  id_vacante: string;
  id_empresa: string;
  nombre_estudiante: string;
  programa_estudiante: string;
  semestre_estudiante: number;
  correo_estudiante: string;
  titulo_vacante: string;
  nombre_empresa: string;
  ubicacion_vacante: string;
  modalidad_vacante: ModalidadVacante;
  fecha_postulacion: unknown;
  estado: EstadoPostulacion;
}

export interface InformePractica {
  id_informe: string;
  id_postulacion: string;
  id_empresa: string;
  id_estudiante: string;
  nombre_estudiante: string;
  titulo_vacante: string;
  fecha_informe: string;
  fecha_registro: unknown;
  descripcion: string;
  observaciones: string;
  creado_por: string;
}

export interface RegistroEstudianteInput {
  nombre: string;
  correo: string;
  programa: string;
  semestre: number;
  password: string;
}

export interface RegistroEmpresaInput {
  nombre: string;
  nit: string;
  correo_contacto: string;
  telefono: string;
  password: string;
}

export interface VacanteInput {
  titulo: string;
  descripcion: string;
  requisitos: string;
  ubicacion: string;
  modalidad: ModalidadVacante;
  estado: EstadoVacante;
}

export interface InformeInput {
  id_postulacion: string;
  fecha_informe: string;
  descripcion: string;
  observaciones: string;
}

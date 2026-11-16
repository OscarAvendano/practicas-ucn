# Especificación de Seguridad — Prácticas UCN

## 1. Invariantes de Datos

1. **Inmutabilidad de Rol**: El campo `rol` (`'estudiante'` o `'empresa'`) en `/usuarios/{userId}` se asigna únicamente al momento del registro atómico junto con su perfil (`/estudiantes/{userId}` o `/empresas/{userId}`). Ningún usuario puede actualizar o eliminar su documento `/usuarios/{userId}`.
2. **Aislamiento de PII**: Los documentos en `/estudiantes` (correo) y `/empresas` (NIT, correo_contacto, teléfono) solo pueden ser leídos y actualizados por su propietario (`request.auth.uid == id`).
3. **Propiedad de Vacantes**: Solo usuarios con rol `'empresa'` pueden crear vacantes en `/vacantes/{vacanteId}` con `id_empresa == request.auth.uid`, y solo la empresa propietaria puede actualizar sus propias vacantes.
4. **Unicidad e Integridad de Postulaciones**:
   - El identificador de postulación es determinístico (`{id_vacante}__{id_estudiante}`).
   - Solo un usuario con rol `'estudiante'` puede crear postulaciones a su propio nombre, con estado inicial `'Pendiente'`, y únicamente sobre vacantes existentes en estado `'Abierta'`.
   - Una vez una postulación alcanza estado terminal (`'Aprobada'` o `'Rechazada'`), no se permiten cambios posteriores de estado.
5. **Integridad Relacional de Informes**: Un documento en `/informes_practica/{informeId}` solo puede ser creado por la empresa propietaria de la postulación referenciada (`id_postulacion`), siempre que la postulación exista y no esté `'Rechazada'`. Solo la empresa y el estudiante involucrados pueden consultarlo.

## 2. "Dirty Dozen" — 12 Cargas Maliciosas de Prueba (Deben retornar PERMISSION_DENIED)

1. **Auto-asignación o escalamiento de rol en creación de usuario**: Usuario crea `/usuarios/{uid}` con `rol: 'admin'` o sin documento de perfil asociado en la transacción.
2. **Modificación de rol propio**: Usuario intenta `update` en `/usuarios/{uid}` cambiando `rol` de `'estudiante'` a `'empresa'`.
3. **Lectura cruzada de PII de estudiante**: Empresa o estudiante B intenta `get` o `list` sobre `/estudiantes/{estudianteA_uid}`.
4. **Lectura cruzada de PII de empresa**: Estudiante intenta `get` o `list` sobre `/empresas/{empresaA_uid}`.
5. **Suplantación de empresa al publicar vacante**: Estudiante o Empresa B intenta `create` en `/vacantes/{id}` con `id_empresa: empresaA_uid`.
6. **Edición de vacante ajena**: Empresa B intenta `update` en `/vacantes/{vacanteDeEmpresaA}` cambiando `titulo` o `estado`.
7. **Shadow Update / Ghost Field en vacante**: Empresa A intenta `update` en su vacante inyectando un campo no permitido (`verificada: true`).
8. **Postulación duplicada**: Estudiante intenta `create` en `/postulaciones/{id}` con un ID aleatorio para la misma vacante, o reescribe `{id_vacante}__{uid}` por segunda vez.
9. **Postulación a vacante cerrada**: Estudiante intenta `create` en `/postulaciones/{id_vacante}__{uid}` cuando `/vacantes/{id_vacante}` tiene `estado: 'Cerrada'`.
10. **Auto-aprobación de postulación**: Estudiante crea una postulación con `estado: 'Aprobada'`, o intenta `update` sobre su propia postulación para cambiar `estado`.
11. **Informe huérfano o suplantado**: Empresa crea documento en `/informes_practica/{id}` con un `id_postulacion` inexistente o perteneciente a otra empresa.
12. **Envenenamiento de ID / Tamaño excesivo (DoW)**: Usuario intenta crear documento con `id` de 1500 caracteres o `descripcion` > 3000 caracteres.

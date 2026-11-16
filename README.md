# Prácticas UCN

Aplicación web para la gestión básica de prácticas profesionales de la **Fundación Universitaria Católica del Norte**. Permite el registro de estudiantes y empresas, la publicación y postulación a vacantes, y el registro y consulta de informes de seguimiento.

---

## Tecnologías utilizadas

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React.
- **Backend y persistencia:** Firebase Authentication (correo electrónico y contraseña) y Cloud Firestore (base de datos predeterminada `(default)`).
- **Despliegue:** Firebase Hosting.
- **Calidad y pruebas:** Vitest, TypeScript (`tsc --noEmit`) y ESLint para reglas de seguridad (`@firebase/eslint-plugin-security-rules`).

---

## Arquitectura general

La aplicación sigue una arquitectura cliente-servidor administrado sobre Firebase:

1. **Autenticación y roles (`AuthContext` + `authService`)**:
   - Cada usuario se autentica con correo y contraseña mediante Firebase Authentication con persistencia local (`browserLocalPersistence`).
   - Al registrarse, se ejecuta un lote atómico (`writeBatch`) en Cloud Firestore que crea el documento de rol inmutable en `/usuarios/{uid}` y su perfil en `/estudiantes/{uid}` o `/empresas/{uid}`.
2. **Módulo 1 — Registro y perfil**:
   - Formularios independientes para estudiantes (`nombre`, `correo`, `programa`, `semestre`, `password`) y empresas (`nombre`, `nit`, `correo_contacto`, `telefono`, `password`), más consulta y edición segura del perfil propio.
3. **Módulo 2 — Publicación y postulación a vacantes**:
   - Las empresas crean, editan y cierran sus vacantes en `/vacantes` y gestionan el estado de las postulaciones recibidas (`Pendiente`, `En revisión`, `Aprobada`, `Rechazada`).
   - Los estudiantes buscan vacantes abiertas por palabra clave y modalidad, consultan su detalle y se postulan una sola vez usando el identificador determinístico `{id_vacante}__{id_estudiante}` en `/postulaciones`.
4. **Módulo 3 — Informes de práctica**:
   - Las empresas registran avances asociados obligatoriamente a una postulación existente (no rechazada) en `/informes_practica`, y tanto la empresa como el estudiante involucrado pueden consultarlos.
5. **Seguridad (`firestore.rules`)**:
   - Reglas basadas en atributos (ABAC) que protegen la privacidad de perfiles, impiden modificar el rol, bloquean postulaciones duplicadas o sobre vacantes cerradas y validan la existencia y propiedad de las referencias antes de escribir.

---

## Estructura de carpetas

```text
├── .env.example                 Plantilla de variables de entorno de Firebase
├── .gitignore                   Exclusión de archivos locales (.env, .env.local, dist)
├── firebase.json                Configuración de Firestore y Firebase Hosting
├── firestore.rules              Reglas de seguridad de Cloud Firestore
├── firestore.indexes.json       Índices compuestos de Cloud Firestore
├── eslint.config.js             Configuración de ESLint para firestore.rules
├── index.html                   Documento HTML raíz y fuentes tipográficas
├── package.json                 Dependencias y scripts del proyecto
└── src/
    ├── __tests__/               Pruebas unitarias con Vitest
    ├── components/              Componentes de interfaz y modales
    ├── contexts/                Contexto global de autenticación (AuthContext)
    ├── firebase/                Inicialización de Firebase y utilidades de error/fecha
    ├── models/                  Tipos, interfaces y límites de validación
    ├── pages/                   Vistas de autenticación, perfil, vacantes e informes
    ├── services/                Capa de acceso a Firebase Auth y Cloud Firestore
    └── styles/                  Tokens visuales institucionales
```

---

## Configuración de un proyecto Firebase propio

### 1. Crear el proyecto en Firebase Console

1. Ingresa a [Firebase Console](https://console.firebase.google.com/) y selecciona **Agregar proyecto**.
2. Asigna un nombre al proyecto (por ejemplo, `practicas-ucn`) y completa el asistente de creación.

### 2. Activar Authentication con correo y contraseña

1. En el menú lateral del proyecto, abre **Compilación → Authentication** y haz clic en **Comenzar**.
2. En la pestaña **Sign-in method**, selecciona **Correo electrónico/contraseña**.
3. Habilita la primera opción (**Correo electrónico/contraseña**) y guarda los cambios.

### 3. Crear Firestore con la base de datos predeterminada

1. En el menú lateral, abre **Compilación → Firestore Database** y haz clic en **Crear base de datos**.
2. Mantén el identificador de base de datos predeterminado **`(default)`**.
3. Selecciona la ubicación más cercana y elige iniciar en **modo de producción** (las reglas reales se desplegarán desde `firestore.rules`).

### 4. Registrar la aplicación web y configurar variables de entorno

1. En Firebase Console, abre **Configuración del proyecto** (ícono de engranaje) → pestaña **General** → sección **Tus apps**.
2. Haz clic en el ícono Web (`</>`) para registrar una nueva aplicación web.
3. Copia los valores del objeto `firebaseConfig` generado por Firebase.
4. En la raíz del proyecto, crea un archivo `.env` a partir de `.env.example`:

```bash
cp .env.example .env
```

5. Completa `.env` con tus valores reales (este archivo está ignorado por Git):

```env
VITE_FIREBASE_API_KEY="tu_api_key"
VITE_FIREBASE_AUTH_DOMAIN="tu_proyecto.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="tu_project_id"
VITE_FIREBASE_STORAGE_BUCKET="tu_proyecto.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="tu_messaging_sender_id"
VITE_FIREBASE_APP_ID="tu_app_id"
```

---

## Instalación y ejecución local

```bash
npm install
npm run dev
```

La aplicación se ejecutará en `http://localhost:3000`.

---

## Pruebas y validación

### Comandos disponibles

- **Pruebas unitarias (Vitest):** `npm test`
- **Verificación de tipos TypeScript:** `npm run lint`
- **Validación de reglas de seguridad:** `npx eslint firestore.rules`
- **Compilación de producción:** `npm run build`

### Alcance de pruebas

- **Pruebas unitarias ejecutadas (`src/__tests__/practicasUcn.test.ts`):** validan la lógica de servicios y reglas de negocio (registro de estudiante, registro de empresa, inicio/cierre de sesión, publicación y consulta de vacantes, prevención de postulaciones duplicadas y cerradas, actualización de estado y registro autorizado de informes) mediante mocks de Firebase Auth y Firestore.
- **Pruebas de integración pendientes en Firebase:** la verificación en vivo contra Firebase Authentication, las reglas de `firestore.rules` e índices compuestos requiere conectar las variables en `.env` o ejecutar Firebase Emulator Suite en un entorno con Java JDK instalado (`firebase emulators:start --only firestore,auth`).

---

## Despliegue de reglas, índices y Hosting

1. Inicia sesión con Firebase CLI y vincula tu proyecto:

```bash
firebase login
firebase use --add
```

2. Compila la aplicación y despliega reglas de Firestore, índices y Hosting:

```bash
npm run build
firebase deploy --only firestore:rules,firestore:indexes,hosting
```

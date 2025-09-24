# Sistema de Feria de Empleo Digital

Una plataforma completa para conectar empresas con candidatos a través de entrevistas digitales.

## 🚀 Características

### Para Candidatos
- Visualización de oportunidades de empleo disponibles
- Aplicación con upload de documentos (CV y foto de cédula)
- Respuesta a entrevistas personalizadas por empresa
- Proceso de aplicación intuitivo y seguro

### Para Empresas
- Creación y gestión de entrevistas de trabajo
- Preguntas personalizadas (texto libre, opción múltiple, sí/no)
- Gestión de candidatos y sus aplicaciones
- Control de fechas de expiración de ofertas

### Para Administradores
- Registro y gestión de empresas
- Activación/desactivación de cuentas empresariales
- Supervisión general del sistema

## 🛠️ Tecnologías Utilizadas

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Base de Datos**: MongoDB con Mongoose
- **Autenticación**: JWT, bcryptjs
- **Upload de Archivos**: Sistema propio con validación
- **UI Components**: Radix UI, Lucide Icons

## 📋 Prerrequisitos

- Node.js 18 o superior
- MongoDB (local o MongoDB Atlas)
- npm o yarn

## 🚀 Instalación y Configuración

1. **Clonar el repositorio** (si aplica)
```bash
git clone <repository-url>
cd feria-empleo
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
Crea un archivo `.env.local` en la raíz del proyecto:
```env
MONGODB_URI=mongodb://localhost:27017/feria-empleo
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu-secreto-super-seguro-aqui
JWT_SECRET=tu-jwt-secreto-aqui
```

4. **Inicializar la base de datos**
```bash
npm run seed
```
Este comando creará:
- Usuario administrador: `admin@feria.com` / `admin123`
- Empresa de prueba: `empresa@ejemplo.com` / `empresa123`

5. **Crear directorios de upload**
```bash
mkdir -p public/uploads/cedula
mkdir -p public/uploads/curriculum
```

6. **Ejecutar en modo desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📱 Uso del Sistema

### Página Principal (`/`)
- Página de bienvenida con navegación a las diferentes secciones
- Información sobre el proceso y características

### Para Candidatos (`/candidate`)
- Ver todas las oportunidades de empleo disponibles
- Aplicar a posiciones específicas (`/candidate/apply/[id]`)
- Upload de documentos requeridos
- Responder preguntas de entrevista

### Portal de Empresas (`/empresa`)
- Login requerido con credenciales de empresa
- Crear y editar entrevistas de trabajo
- Gestionar preguntas personalizadas
- Activar/desactivar ofertas

### Panel de Administración (`/admin`)
- Login requerido con credenciales de administrador
- Registrar nuevas empresas en el sistema
- Gestionar estado de empresas (activa/inactiva)
- Eliminar empresas si es necesario

### Autenticación (`/login`)
- Login unificado para empresas y administradores
- Redirección automática según el rol

## 🗂️ Estructura del Proyecto

```
feria-empleo/
├── app/                      # Páginas y rutas de Next.js
│   ├── admin/               # Panel de administración
│   ├── api/                 # API Routes
│   │   ├── admin/          # Endpoints para administradores
│   │   ├── auth/           # Autenticación
│   │   ├── candidate/      # Endpoints para candidatos
│   │   ├── empresa/        # Endpoints para empresas
│   │   ├── public/         # Endpoints públicos
│   │   └── upload/         # Upload de archivos
│   ├── candidate/          # Páginas para candidatos
│   ├── empresa/            # Portal de empresas
│   └── login/              # Página de login
├── components/             # Componentes UI reutilizables
├── lib/                   # Utilidades y configuraciones
├── models/                # Modelos de MongoDB
├── public/                # Archivos estáticos
└── scripts/               # Scripts de utilidad
```

## 🔧 API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Administrador
- `GET /api/admin/empresas` - Listar empresas
- `POST /api/admin/empresas` - Crear empresa
- `PUT /api/admin/empresas/[id]` - Actualizar empresa
- `DELETE /api/admin/empresas/[id]` - Eliminar empresa

### Empresa
- `GET /api/empresa/entrevistas` - Listar entrevistas de la empresa
- `POST /api/empresa/entrevistas` - Crear entrevista
- `PUT /api/empresa/entrevistas/[id]` - Actualizar entrevista
- `DELETE /api/empresa/entrevistas/[id]` - Eliminar entrevista

### Público/Candidatos
- `GET /api/public/entrevistas` - Listar entrevistas disponibles
- `GET /api/public/entrevistas/[id]` - Obtener entrevista específica
- `POST /api/candidate/aplicar` - Enviar aplicación
- `POST /api/upload` - Subir archivos

## 📊 Modelos de Datos

### Usuario (Admin/Empresa)
```typescript
{
  email: string;
  password: string;
  role: 'admin' | 'empresa';
  nombreEmpresa?: string;
  descripcionEmpresa?: string;
  logoEmpresa?: string;
  activa: boolean;
  fechaCreacion: Date;
}
```

### Entrevista
```typescript
{
  empresaId: ObjectId;
  titulo: string;
  descripcion: string;
  preguntas: Pregunta[];
  activa: boolean;
  fechaCreacion: Date;
  fechaExpiracion?: Date;
}
```

### Aplicación
```typescript
{
  entrevistaId: ObjectId;
  nombre: string;
  apellido: string;
  cedula: string;
  email: string;
  telefono: string;
  fotoCedula: string;
  curriculum: string;
  respuestas: Respuesta[];
  fechaAplicacion: Date;
  estado: 'pendiente' | 'revisado' | 'rechazado' | 'aceptado';
}
```

## 🔒 Seguridad

- Autenticación JWT con cookies HTTP-only
- Validación de roles y permisos en middleware
- Validación de tipos de archivo en uploads
- Sanitización de datos de entrada
- Protección contra acceso no autorizado

## 🚀 Deployment

Para producción, asegúrate de:

1. Configurar MongoDB Atlas o una instancia segura de MongoDB
2. Actualizar las variables de entorno para producción
3. Configurar un servicio de almacenamiento de archivos (AWS S3, Cloudinary, etc.)
4. Implementar HTTPS
5. Configurar dominio personalizado

```bash
npm run build
npm start
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 📞 Soporte

Para soporte técnico o preguntas sobre el sistema, contacta al equipo de desarrollo.

---

**Desarrollado con ❤️ para conectar talento con oportunidades**
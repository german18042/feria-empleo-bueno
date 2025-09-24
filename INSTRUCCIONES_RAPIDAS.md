# 🚀 Instrucciones Rápidas - Feria de Empleo Digital

## ⚡ Inicio Rápido

### 1. Configurar Variables de Entorno
Crea un archivo `.env.local` en la raíz del proyecto con:
```env
MONGODB_URI=mongodb+srv://feria:q6RIpdX9dcwElsMV@cluster0.d637pur.mongodb.net/feria-empleo?retryWrites=true&w=majority
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu-secreto-super-seguro-aqui
JWT_SECRET=tu-jwt-secreto-aqui
```

### 2. Instalar MongoDB
- **Opción 1**: MongoDB Atlas (Cloud) (RECOMENDADA)
  - Crear cuenta en: https://cloud.mongodb.com
  - Crear cluster gratuito
  - Usar la cadena de conexión proporcionada en `MONGODB_URI`

- **Opción 2**: MongoDB Local
  - Descargar desde: https://www.mongodb.com/try/download/community
  - Ejecutar: `mongod`
  - Alternativamente puedes usar `MONGODB_URI=mongodb://localhost:27017/feria-empleo`

### 3. Inicializar Base de Datos
```bash
npm run seed
```
Esto creará:
- **Admin**: admin@feria.com / admin123
- **Empresa**: empresa@ejemplo.com / empresa123

### 4. Ejecutar Aplicación
```bash
npm run dev
```
Abrir: http://localhost:3000

## 🎯 Flujo de Prueba Completo

### Paso 1: Administrador
1. Ir a http://localhost:3000/login
2. Login con: admin@feria.com / admin123
3. Registrar una nueva empresa

### Paso 2: Empresa
1. Hacer logout
2. Login con empresa registrada o empresa@ejemplo.com / empresa123
3. Crear una entrevista con preguntas

### Paso 3: Candidato
1. Ir a http://localhost:3000/candidate
2. Ver oportunidades disponibles
3. Aplicar con documentos de prueba

## 📁 Archivos de Prueba Necesarios

Para probar el upload de archivos, necesitas:
- **Foto de cédula**: Cualquier imagen JPG/PNG
- **CV**: Cualquier archivo PDF

## 🔧 Solución de Problemas

### Error de MongoDB
```bash
# Verificar que MongoDB esté corriendo
mongo --eval "db.adminCommand('ismaster')"

# O para MongoDB 6+
mongosh --eval "db.adminCommand('ismaster')"
```

### Error de Permisos
```bash
# Verificar que las carpetas existen
ls public/uploads/cedula
ls public/uploads/curriculum
```

### Recrear Base de Datos
```bash
# En MongoDB shell
use feria-empleo
db.dropDatabase()

# Luego ejecutar
npm run seed
```

## 🌐 URLs Importantes

- **Inicio**: http://localhost:3000
- **Login**: http://localhost:3000/login
- **Candidatos**: http://localhost:3000/candidate
- **Admin**: http://localhost:3000/admin (después de login)
- **Empresa**: http://localhost:3000/empresa (después de login)

## ✅ Lista de Verificación

- [ ] MongoDB instalado y corriendo
- [ ] Variables de entorno configuradas
- [ ] Dependencias instaladas (`npm install`)
- [ ] Base de datos inicializada (`npm run seed`)
- [ ] Carpetas de upload creadas
- [ ] Aplicación corriendo (`npm run dev`)

¡El sistema está listo para usar! 🎉


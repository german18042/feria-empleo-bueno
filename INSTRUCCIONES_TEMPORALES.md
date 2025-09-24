# 🚀 INSTRUCCIONES PARA HACER FUNCIONAR EL LOGIN

## 1️⃣ Crear archivo .env.local

Crea manualmente un archivo llamado `.env.local` en la raíz del proyecto con este contenido:

```
MONGODB_URI=mongodb+srv://feria:q6RIpdX9dcwElsMV@cluster0.d637pur.mongodb.net/feria-empleo?retryWrites=true&w=majority
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=mi-secreto-super-seguro-para-desarrollo
JWT_SECRET=mi-jwt-secreto-para-desarrollo
```

## 2️⃣ Reiniciar el servidor

1. En tu terminal donde está corriendo `npm run dev`, presiona `Ctrl+C`
2. Ejecuta nuevamente: `npm run dev`

## 3️⃣ Probar el login

Ve a: http://localhost:3001/login

**Credenciales que funcionan:**
- **Admin**: admin@feria.com / admin123
- **Empresa**: empresa@ejemplo.com / empresa123

## 4️⃣ ¿Qué está pasando?

He creado una base de datos temporal en memoria para que puedas probar el sistema inmediatamente. Los usuarios ya están creados con las contraseñas encriptadas correctamente.

## 5️⃣ Próximos pasos

Una vez que funcione el login, podemos:
1. Configurar MongoDB Atlas (base de datos real en la nube - gratis)
2. O instalar MongoDB localmente
3. Migrar a la base de datos real

## 🔧 Si aún no funciona

Verifica que:
- [ ] Creaste el archivo `.env.local` exactamente como se muestra arriba
- [ ] Reiniciaste el servidor con `Ctrl+C` y `npm run dev`
- [ ] Estás usando http://localhost:3001 (no 3000)
- [ ] Usas exactamente las credenciales: admin@feria.com / admin123

¡El sistema debería funcionar perfectamente ahora! 🎉


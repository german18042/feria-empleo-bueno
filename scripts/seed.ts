import dbConnect from '../lib/mongodb';
import User from '../models/User';
import { hashPassword } from '../lib/auth';

async function seed() {
  try {
    await dbConnect();
    console.log('Conectado a MongoDB');

    // Verificar si ya existe un administrador
    const existingAdmin = await User.findOne({ email: 'admin@feria.com' });
    
    if (!existingAdmin) {
      // Crear usuario administrador
      const adminPassword = await hashPassword('admin123');
      const admin = new User({
        email: 'admin@feria.com',
        password: adminPassword,
        role: 'admin',
        activa: true
      });
      
      await admin.save();
      console.log('✅ Usuario administrador creado');
      console.log('📧 Email: admin@feria.com');
      console.log('🔑 Contraseña: admin123');
    } else {
      console.log('ℹ️ Usuario administrador ya existe');
    }

    // Verificar si ya existe empresa de prueba
    const existingEmpresa = await User.findOne({ email: 'empresa@ejemplo.com' });
    
    if (!existingEmpresa) {
      // Crear empresa de prueba
      const empresaPassword = await hashPassword('empresa123');
      const empresa = new User({
        email: 'empresa@ejemplo.com',
        password: empresaPassword,
        role: 'empresa',
        nombreEmpresa: 'TechCorp Solutions',
        descripcionEmpresa: 'Una empresa líder en desarrollo de software y soluciones tecnológicas innovadoras.',
        activa: true
      });
      
      await empresa.save();
      console.log('✅ Empresa de prueba creada');
      console.log('📧 Email: empresa@ejemplo.com');
      console.log('🔑 Contraseña: empresa123');
    } else {
      console.log('ℹ️ Empresa de prueba ya existe');
    }

    console.log('\n🎉 Base de datos inicializada correctamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al inicializar la base de datos:', error);
    process.exit(1);
  }
}

seed();




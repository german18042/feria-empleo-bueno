import mongoose from 'mongoose';
import dbConnect from '../lib/mongodb';
import User from '../models/User';
import { hashPassword } from '../lib/auth';

async function seedDatabase() {
  try {
    console.log('🌱 Iniciando seed de MongoDB...');
    
    // Conectar a la base de datos
    await dbConnect();
    
    // Limpiar datos existentes
    await User.deleteMany({});
    console.log('🧹 Datos existentes eliminados');
    
    // Crear usuario administrador
    const adminPassword = await hashPassword('admin123');
    const admin = new User({
      email: 'admin@feria.com',
      password: adminPassword,
      role: 'admin',
      activa: true
    });
    await admin.save();
    console.log('👑 Usuario admin creado: admin@feria.com / admin123');
    
    // Crear empresa de ejemplo
    const empresaPassword = await hashPassword('empresa123');
    const empresa = new User({
      email: 'empresa@ejemplo.com',
      password: empresaPassword,
      role: 'empresa',
      nombreEmpresa: 'TechCorp Solutions',
      descripcionEmpresa: 'Empresa líder en desarrollo de software y soluciones tecnológicas',
      activa: true
    });
    await empresa.save();
    console.log('🏢 Empresa ejemplo creada: empresa@ejemplo.com / empresa123');
    
    console.log('✅ Seed completado exitosamente');
    console.log('');
    console.log('📋 Usuarios creados:');
    console.log('   Admin: admin@feria.com / admin123');
    console.log('   Empresa: empresa@ejemplo.com / empresa123');
    console.log('');
    console.log('🔗 Puedes hacer login en: http://localhost:3001/login');
    
  } catch (error) {
    console.error('❌ Error durante el seed:', error);
  } finally {
    // Cerrar conexión
    await mongoose.disconnect();
    console.log('🔌 Conexión a MongoDB cerrada');
    process.exit(0);
  }
}

// Ejecutar seed
seedDatabase();




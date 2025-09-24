// Versión temporal con datos en memoria para pruebas
// SOLO PARA DESARROLLO - NO USAR EN PRODUCCIÓN

interface User {
  _id: string;
  email: string;
  password: string;
  role: string;
  nombreEmpresa?: string;
  descripcionEmpresa?: string;
  activa: boolean;
  fechaCreacion: Date;
}

interface Entrevista {
  _id: string;
  empresaId: string;
  titulo: string;
  descripcion: string;
  preguntas: any[];
  activa: boolean;
  fechaCreacion: Date;
  fechaExpiracion?: Date;
}

// Base de datos temporal en memoria
const tempDatabase = {
  users: [
    {
      _id: 'admin001',
      email: 'admin@feria.com',
      password: '$2b$12$ko6k/uGVS8Hff4lyKhrlUOdCzPwiCNebdTEP4n/SI68NVzX1zn/Oe', // admin123
      role: 'admin',
      activa: true,
      fechaCreacion: new Date()
    },
    {
      _id: 'empresa001',
      email: 'empresa@ejemplo.com',
      password: '$2b$12$fieKekGdKVeJwd2N90iNc.UfTL5jw8WiRz6KJXyLS7aoj12X8o40W', // empresa123
      role: 'empresa',
      nombreEmpresa: 'TechCorp Solutions',
      descripcionEmpresa: 'Una empresa líder en desarrollo de software',
      activa: true,
      fechaCreacion: new Date()
    }
  ] as User[],
  entrevistas: [] as Entrevista[],
  aplicaciones: []
};

export class TempUser {
  static async findOne(query: any) {
    const user = tempDatabase.users.find(u => {
      if (query.email) return u.email === query.email;
      if (query._id) return u._id === query._id;
      return false;
    });
    return user || null;
  }

  static async find(query: any = {}) {
    if (query.role) {
      return tempDatabase.users.filter(u => u.role === query.role);
    }
    return tempDatabase.users;
  }

  static async findById(id: string) {
    return tempDatabase.users.find(u => u._id === id) || null;
  }

  static async save(userData: any) {
    const newUser = {
      _id: 'user' + Date.now(),
      ...userData,
      fechaCreacion: new Date()
    };
    tempDatabase.users.push(newUser);
    console.log('💾 User saved to temp database:', newUser.email);
    return newUser;
  }

  static async findByIdAndUpdate(id: string, update: any) {
    const userIndex = tempDatabase.users.findIndex(u => u._id === id);
    if (userIndex !== -1) {
      tempDatabase.users[userIndex] = { ...tempDatabase.users[userIndex], ...update };
      return tempDatabase.users[userIndex];
    }
    return null;
  }

  static async findByIdAndDelete(id: string) {
    const userIndex = tempDatabase.users.findIndex(u => u._id === id);
    if (userIndex !== -1) {
      const deletedUser = tempDatabase.users[userIndex];
      tempDatabase.users.splice(userIndex, 1);
      return deletedUser;
    }
    return null;
  }
}

export class TempInterview {
  static async find(query: any = {}) {
    if (query.empresaId) {
      return tempDatabase.entrevistas.filter(e => e.empresaId === query.empresaId);
    }
    return tempDatabase.entrevistas;
  }

  static async findById(id: string) {
    return tempDatabase.entrevistas.find(e => e._id === id) || null;
  }

  static async save(entrevistaData: any) {
    const newEntrevista: Entrevista = {
      _id: 'entrevista_' + Date.now(),
      ...entrevistaData,
      fechaCreacion: new Date()
    };
    tempDatabase.entrevistas.push(newEntrevista);
    console.log('💾 Entrevista saved to temp database:', newEntrevista.titulo);
    return newEntrevista;
  }

  static async findByIdAndUpdate(id: string, update: any) {
    const entrevistaIndex = tempDatabase.entrevistas.findIndex(e => e._id === id);
    if (entrevistaIndex !== -1) {
      tempDatabase.entrevistas[entrevistaIndex] = { ...tempDatabase.entrevistas[entrevistaIndex], ...update };
      console.log('💾 Entrevista updated:', tempDatabase.entrevistas[entrevistaIndex].titulo);
      return tempDatabase.entrevistas[entrevistaIndex];
    }
    return null;
  }

  static async findByIdAndDelete(id: string) {
    const entrevistaIndex = tempDatabase.entrevistas.findIndex(e => e._id === id);
    if (entrevistaIndex !== -1) {
      const deletedEntrevista = tempDatabase.entrevistas[entrevistaIndex];
      tempDatabase.entrevistas.splice(entrevistaIndex, 1);
      console.log('🗑️ Entrevista deleted:', deletedEntrevista.titulo);
      return deletedEntrevista;
    }
    return null;
  }
}

// Función para mostrar el estado completo de la base de datos
export function showDatabaseStatus() {
  console.log('📊 === ESTADO DE LA BASE DE DATOS TEMPORAL ===');
  console.log('👥 Usuarios:', tempDatabase.users.length);
  tempDatabase.users.forEach(user => {
    console.log(`   - ${user.email} (${user.role}) [${user.activa ? 'Activo' : 'Inactivo'}]`);
  });
  console.log('📋 Entrevistas:', tempDatabase.entrevistas.length);
  tempDatabase.entrevistas.forEach(entrevista => {
    console.log(`   - "${entrevista.titulo}" por ${entrevista.empresaId} [${entrevista.activa ? 'Activa' : 'Inactiva'}]`);
  });
  console.log('📝 Aplicaciones:', tempDatabase.aplicaciones.length);
  console.log('================================================');
}

export default async function dbConnect() {
  console.log('⚠️  Usando base de datos temporal en memoria');
  console.log('📝 Usuarios disponibles:');
  console.log('   Admin: admin@feria.com / admin123');
  console.log('   Empresa: empresa@ejemplo.com / empresa123');
  console.log('📋 Entrevistas almacenadas:', tempDatabase.entrevistas.length);
  
  // Mostrar estado completo cada vez que se conecte
  showDatabaseStatus();
  
  return true;
}

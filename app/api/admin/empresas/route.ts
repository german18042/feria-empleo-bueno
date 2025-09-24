import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { hashPassword } from '@/lib/auth';

// Middleware para verificar admin
const verifyAdmin = (request: NextRequest) => {
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  
  console.log('🔍 Verifying admin access:', { userId: userId ? 'Yes' : 'No', role: userRole });
  
  if (!userId || !userRole || userRole !== 'admin') {
    console.log('❌ Admin verification failed');
    return null;
  }
  
  console.log('✅ Admin verification successful');
  return { userId, role: userRole };
};

export async function GET(request: NextRequest) {
  try {
    const user = verifyAdmin(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    await dbConnect();
    const empresas = await User.find({ role: 'empresa' });
    console.log('📋 Loading empresas from MongoDB for admin:', empresas.length);

    return NextResponse.json({ empresas });
  } catch (error) {
    console.error('Error al obtener empresas:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = verifyAdmin(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const { email, password, nombreEmpresa, descripcionEmpresa, logoEmpresa } = await request.json();

    if (!email || !password || !nombreEmpresa) {
      return NextResponse.json(
        { error: 'Email, contraseña y nombre de empresa son requeridos' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const nuevaEmpresa = new User({
      email,
      password: hashedPassword,
      role: 'empresa',
      nombreEmpresa,
      descripcionEmpresa,
      logoEmpresa: typeof logoEmpresa === 'string' ? logoEmpresa : undefined,
      activa: true
    });

    await nuevaEmpresa.save();

    console.log('✅ Empresa created successfully in MongoDB:', nuevaEmpresa);

    return NextResponse.json({
      message: 'Empresa registrada exitosamente',
      empresa: {
        id: nuevaEmpresa._id,
        email: nuevaEmpresa.email,
        nombreEmpresa: nuevaEmpresa.nombreEmpresa,
        descripcionEmpresa: nuevaEmpresa.descripcionEmpresa,
        activa: nuevaEmpresa.activa,
        fechaCreacion: nuevaEmpresa.fechaCreacion
      }
    });
  } catch (error) {
    console.error('Error al crear empresa:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

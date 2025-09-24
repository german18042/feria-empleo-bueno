import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Interview from '@/models/Interview';
import User from '@/models/User';

const verifyEmpresa = (request: NextRequest) => {
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  
  console.log('🔍 Verifying empresa access:', { userId: userId ? 'Yes' : 'No', role: userRole });
  
  if (!userId || !userRole || userRole !== 'empresa') {
    console.log('❌ Empresa verification failed');
    return null;
  }
  
  console.log('✅ Empresa verification successful');
  return { userId, role: userRole };
};

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 GET /api/empresa/entrevistas - Starting...');
    
    const user = verifyEmpresa(request);
    if (!user) {
      console.log('❌ User verification failed for GET');
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    console.log('✅ User verified for GET:', user);

    await dbConnect();
    const entrevistas = await Interview.find({ empresaId: user.userId });
    console.log('📋 Loading entrevistas from MongoDB for empresa:', user.userId, '- Found:', entrevistas.length);
    console.log('📋 Entrevistas details:', entrevistas);

    return NextResponse.json({ entrevistas });
  } catch (error) {
    console.error('❌ Error al obtener entrevistas:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('🚀 POST /api/empresa/entrevistas - Starting...');
    console.log('🔍 Request headers:', Object.fromEntries(request.headers.entries()));
    console.log('🍪 Request cookies:', request.cookies.getAll());
    
    const user = verifyEmpresa(request);
    if (!user) {
      console.log('❌ User verification failed');
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    console.log('✅ User verified:', user);

    console.log('🔗 Connecting to MongoDB...');
    await dbConnect();
    console.log('✅ MongoDB connected');
    
    const body = await request.json();
    console.log('📝 Request body:', JSON.stringify(body, null, 2));
    
    const { titulo, descripcion, preguntas, fechaExpiracion } = body;

    if (!titulo || !descripcion || !preguntas || preguntas.length === 0) {
      console.log('❌ Validation failed:', { titulo, descripcion, preguntasLength: preguntas?.length });
      return NextResponse.json(
        { error: 'Título, descripción y al menos una pregunta son requeridos' },
        { status: 400 }
      );
    }

    console.log('✅ Validation passed');

    // Crear la entrevista en la base de datos temporal
    const entrevistaData = {
      empresaId: user.userId,
      titulo,
      descripcion,
      preguntas,
      fechaExpiracion: fechaExpiracion ? new Date(fechaExpiracion) : undefined,
      activa: true
    };

    console.log('💾 Saving entrevista to MongoDB with data:', JSON.stringify(entrevistaData, null, 2));
    
    const nuevaEntrevista = new Interview(entrevistaData);
    console.log('📝 Interview model created:', nuevaEntrevista);
    
    const savedEntrevista = await nuevaEntrevista.save();
    console.log('✅ Entrevista saved to MongoDB successfully!');
    console.log('💾 Saved data:', JSON.stringify(savedEntrevista, null, 2));

    return NextResponse.json({
      message: 'Entrevista creada exitosamente',
      entrevista: savedEntrevista
    });
  } catch (error) {
    console.error('❌ Error al crear entrevista:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Candidate from '@/models/Candidate';
import { hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    console.log('🚀 Registro de candidato iniciado...');
    await dbConnect();

    const { nombre, apellido, cedula, email, telefono, password } = await request.json();

    console.log('📝 Datos de registro:', { nombre, apellido, cedula, email, telefono });

    // Validar campos requeridos
    if (!nombre || !apellido || !cedula || !email || !telefono || !password) {
      console.log('❌ Faltan campos requeridos');
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      console.log('❌ Contraseña muy corta');
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 6 caracteres' },
        { status: 400 }
      );
    }

    // Verificar si el email ya existe
    const existingEmail = await Candidate.findOne({ email });
    if (existingEmail) {
      console.log('❌ Email ya registrado:', email);
      return NextResponse.json(
        { error: 'Este email ya está registrado' },
        { status: 400 }
      );
    }

    // Verificar si la cédula ya existe
    const existingCedula = await Candidate.findOne({ cedula });
    if (existingCedula) {
      console.log('❌ Cédula ya registrada:', cedula);
      return NextResponse.json(
        { error: 'Esta cédula ya está registrada' },
        { status: 400 }
      );
    }

    // Encriptar contraseña
    console.log('🔐 Encriptando contraseña...');
    const hashedPassword = await hashPassword(password);

    // Crear nuevo candidato
    const nuevoCandidato = new Candidate({
      nombre,
      apellido,
      cedula,
      email,
      telefono,
      password: hashedPassword,
      activo: true
    });

    await nuevoCandidato.save();
    
    console.log('✅ Candidato registrado exitosamente:', nuevoCandidato._id);

    // Automáticamente iniciar sesión después del registro
    const candidatoData = {
      id: nuevoCandidato._id,
      email: nuevoCandidato.email,
      nombre: nuevoCandidato.nombre,
      apellido: nuevoCandidato.apellido
    };

    const response = NextResponse.json({
      message: 'Registro exitoso',
      candidato: candidatoData
    });

    // Establecer cookies de sesión para candidatos
    response.cookies.set('candidate_id', nuevoCandidato._id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    response.cookies.set('candidate_email', nuevoCandidato.email, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    response.cookies.set('candidate_name', `${nuevoCandidato.nombre} ${nuevoCandidato.apellido}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    console.log('🎉 Registro y login completado para:', nuevoCandidato.email);
    return response;

  } catch (error) {
    console.error('❌ Error en registro:', error);
    
    // Manejar errores de duplicados de MongoDB
    if (error instanceof Error && error.message.includes('duplicate key')) {
      if (error.message.includes('email')) {
        return NextResponse.json(
          { error: 'Este email ya está registrado' },
          { status: 400 }
        );
      }
      if (error.message.includes('cedula')) {
        return NextResponse.json(
          { error: 'Esta cédula ya está registrada' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}




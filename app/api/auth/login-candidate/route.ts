import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Candidate from '@/models/Candidate';
import { comparePassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 LOGIN CANDIDATO ATTEMPT...');
    await dbConnect();

    const { email, password } = await request.json();

    console.log('🔍 Intento de login candidato:', { email, password: password ? '[PROVIDED]' : '[MISSING]' });

    if (!email || !password) {
      console.log('❌ Missing email or password');
      return NextResponse.json(
        { error: 'Email y contraseña son requeridos' },
        { status: 400 }
      );
    }

    const candidato = await Candidate.findOne({ email });
    console.log('👤 Candidato found:', candidato ? `Yes (${candidato.email})` : 'No');

    if (!candidato) {
      console.log('❌ Candidato not found for email:', email);
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    if (!candidato.activo) {
      console.log('❌ Candidato account inactive');
      return NextResponse.json(
        { error: 'Cuenta desactivada. Contacte al administrador' },
        { status: 401 }
      );
    }

    console.log('🔐 Comparing passwords...');
    const isPasswordValid = await comparePassword(password, candidato.password);
    console.log('🔐 Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ Invalid password');
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    console.log('✅ Candidato login successful, setting session...');

    const candidatoSessionData = {
      id: candidato._id,
      email: candidato.email,
      nombre: candidato.nombre,
      apellido: candidato.apellido
    };

    const response = NextResponse.json({
      message: 'Inicio de sesión exitoso',
      candidato: candidatoSessionData
    });

    // Establecer cookies de sesión para candidatos
    response.cookies.set('candidate_id', candidato._id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    response.cookies.set('candidate_email', candidato.email, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    response.cookies.set('candidate_name', `${candidato.nombre} ${candidato.apellido}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    console.log('🎉 Candidato login completed successfully for:', candidato.email);
    return response;
  } catch (error) {
    console.error('Error en login candidato:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}




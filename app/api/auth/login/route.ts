import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { comparePassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const { email, password } = await request.json();

    console.log('🔍 LOGIN ATTEMPT:', { email, password: password ? '[PROVIDED]' : '[MISSING]' });

    if (!email || !password) {
      console.log('❌ Missing email or password');
      return NextResponse.json(
        { error: 'Email y contraseña son requeridos' },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    console.log('👤 User found in MongoDB:', user ? `Yes (${user.email})` : 'No');
    
    if (!user) {
      console.log('❌ User not found for email:', email);
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    if (!user.activa) {
      console.log('❌ User account inactive');
      return NextResponse.json(
        { error: 'Cuenta desactivada. Contacte al administrador' },
        { status: 401 }
      );
    }

    console.log('🔐 Comparing passwords...');
    console.log('Provided password:', password);
    console.log('Stored hash:', user.password);
    
    const isPasswordValid = await comparePassword(password, user.password);
    console.log('🔐 Password valid:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('❌ Invalid password');
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    console.log('✅ Login successful, setting user session...');
    
    const userSessionData = {
      id: user._id,
      email: user.email,
      role: user.role,
      nombreEmpresa: user.nombreEmpresa
    };

    const response = NextResponse.json({
      message: 'Inicio de sesión exitoso',
      user: userSessionData
    });

    // Guardar sesión en cookies simples
    response.cookies.set('user_id', user._id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    response.cookies.set('user_role', user.role, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    response.cookies.set('user_email', user.email, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    console.log('🎉 Login completed successfully for:', user.email);
    return response;
  } catch (error) {
    console.error('Error en login:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

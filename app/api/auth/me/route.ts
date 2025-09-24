import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value;
    const userRole = request.cookies.get('user_role')?.value;
    const userEmail = request.cookies.get('user_email')?.value;

    if (!userId || !userRole || !userEmail) {
      return NextResponse.json(
        { error: 'Sesión no encontrada' },
        { status: 401 }
      );
    }

    await dbConnect();
    const user = await User.findById(userId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        nombreEmpresa: user.nombreEmpresa,
        descripcionEmpresa: user.descripcionEmpresa,
        logoEmpresa: user.logoEmpresa
      }
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

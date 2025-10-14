import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { hashPassword } from '@/lib/auth';

// Unificar verificación con el resto de rutas admin (cookies user_id/user_role)
const verifyAdmin = (request: NextRequest) => {
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  if (!userId || !userRole || userRole !== 'admin') return null;
  return { userId, role: userRole };
};

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = verifyAdmin(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    await dbConnect();
    const body = await request.json();
    const { email, nombreEmpresa, descripcionEmpresa, activa, password, logoEmpresa } = body || {};

    // Si se actualiza email, verificar unicidad
    if (email) {
      const exists = await User.findOne({ email, _id: { $ne: id } });
      if (exists) {
        return NextResponse.json(
          { error: 'El email ya está en uso por otra empresa' },
          { status: 400 }
        );
      }
    }

    const update: any = {};
    if (typeof activa === 'boolean') update.activa = activa;
    if (email) update.email = email;
    if (nombreEmpresa) update.nombreEmpresa = nombreEmpresa;
    if (descripcionEmpresa !== undefined) update.descripcionEmpresa = descripcionEmpresa;
    if (password) update.password = await hashPassword(password);
    if (typeof logoEmpresa === 'string') update.logoEmpresa = logoEmpresa;

    const empresa = await User.findByIdAndUpdate(
      id,
      update,
      { new: true }
    ).select('-password');

    if (!empresa) {
      return NextResponse.json(
        { error: 'Empresa no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Empresa actualizada exitosamente',
      empresa
    });
  } catch (error) {
    console.error('Error al actualizar empresa:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = verifyAdmin(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const empresa = await User.findByIdAndDelete(id);

    if (!empresa) {
      return NextResponse.json(
        { error: 'Empresa no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Empresa eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar empresa:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}



import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Interview from '@/models/Interview';

const verifyEmpresa = (request: NextRequest) => {
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  
  if (!userId || !userRole || userRole !== 'empresa') {
    return null;
  }
  
  return { userId, role: userRole };
};

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = verifyEmpresa(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const { titulo, descripcion, preguntas, activa, fechaExpiracion } = await request.json();
    
    const entrevista = await Interview.findByIdAndUpdate(id, {
      titulo,
      descripcion,
      preguntas,
      activa,
      fechaExpiracion: fechaExpiracion ? new Date(fechaExpiracion) : undefined
    }, { new: true });

    if (!entrevista) {
      return NextResponse.json(
        { error: 'Entrevista no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Entrevista actualizada exitosamente',
      entrevista
    });
  } catch (error) {
    console.error('Error al actualizar entrevista:', error);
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
    const user = verifyEmpresa(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const entrevista = await Interview.findByIdAndDelete(id);

    if (!entrevista) {
      return NextResponse.json(
        { error: 'Entrevista no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Entrevista eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar entrevista:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Interview from '@/models/Interview';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    
    const { id } = await params;
    
    // Obtener entrevista
    const entrevista = await Interview.findOne({
      _id: id,
      activa: true,
      $or: [
        { fechaExpiracion: { $exists: false } },
        { fechaExpiracion: { $gt: new Date() } }
      ]
    });

    if (!entrevista) {
      return NextResponse.json(
        { error: 'Entrevista no encontrada o expirada' },
        { status: 404 }
      );
    }

    // Obtener información de empresa manualmente
    let entrevistaConEmpresa;
    try {
      const User = (await import('@/models/User')).default;
      const empresa = await User.findById(entrevista.empresaId);
      
      entrevistaConEmpresa = {
        ...entrevista.toObject(),
        empresaId: empresa ? {
          _id: empresa._id,
          nombreEmpresa: empresa.nombreEmpresa,
          descripcionEmpresa: empresa.descripcionEmpresa,
          logoEmpresa: empresa.logoEmpresa
        } : {
          _id: entrevista.empresaId,
          nombreEmpresa: 'Empresa no encontrada',
          descripcionEmpresa: '',
          logoEmpresa: ''
        }
      };
    } catch (empresaError) {
      console.warn('⚠️ Error al obtener empresa:', empresaError);
      entrevistaConEmpresa = {
        ...entrevista.toObject(),
        empresaId: {
          _id: entrevista.empresaId,
          nombreEmpresa: 'Empresa no disponible',
          descripcionEmpresa: '',
          logoEmpresa: ''
        }
      };
    }

    return NextResponse.json({ entrevista: entrevistaConEmpresa });
  } catch (error) {
    console.error('Error al obtener entrevista:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

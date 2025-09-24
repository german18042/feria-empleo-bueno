import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Interview from '@/models/Interview';
import User from '@/models/User';

export async function GET() {
  try {
    console.log('🔍 GET /api/public/entrevistas - Getting public interviews from MongoDB...');
    
    await dbConnect();
    
    // Obtener entrevistas activas
    const entrevistas = await Interview.find({ 
      activa: true,
      $or: [
        { fechaExpiracion: { $exists: false } },
        { fechaExpiracion: { $gt: new Date() } }
      ]
    });

    console.log('📋 Found entrevistas in MongoDB:', entrevistas.length);

    // Obtener información de empresas manualmente
    const entrevistasConEmpresa = [];
    for (const entrevista of entrevistas) {
      try {
        const empresa = await User.findById(entrevista.empresaId);
        entrevistasConEmpresa.push({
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
        });
      } catch (empresaError) {
        console.warn('⚠️ Error al obtener empresa:', empresaError);
        // Incluir entrevista sin datos de empresa
        entrevistasConEmpresa.push({
          ...entrevista.toObject(),
          empresaId: {
            _id: entrevista.empresaId,
            nombreEmpresa: 'Empresa no disponible',
            descripcionEmpresa: '',
            logoEmpresa: ''
          }
        });
      }
    }

    console.log('✅ Entrevistas with empresa info:', entrevistasConEmpresa.length);

    return NextResponse.json({ entrevistas: entrevistasConEmpresa });
  } catch (error) {
    console.error('❌ Error al obtener entrevistas públicas:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

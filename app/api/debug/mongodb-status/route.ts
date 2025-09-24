import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Interview from '@/models/Interview';
import Application from '@/models/Application';
import Candidate from '@/models/Candidate';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 DEBUG: Verificando estado de MongoDB...');
    
    await dbConnect();
    
    const usuarios = await User.find({});
    const entrevistas = await Interview.find({});
    const aplicaciones = await Application.find({});
    const candidatos = await Candidate.find({});
    
    const status = {
      conexion: 'Conectado',
      baseDatos: 'feria-empleo',
      usuarios: {
        total: usuarios.length,
        admins: usuarios.filter(u => u.role === 'admin').length,
        empresas: usuarios.filter(u => u.role === 'empresa').length,
        lista: usuarios.map(u => ({
          id: u._id,
          email: u.email,
          role: u.role,
          nombreEmpresa: u.nombreEmpresa
        }))
      },
      entrevistas: {
        total: entrevistas.length,
        activas: entrevistas.filter(e => e.activa).length,
        lista: entrevistas.map(e => ({
          id: e._id,
          titulo: e.titulo,
          empresaId: e.empresaId,
          activa: e.activa,
          fechaCreacion: e.fechaCreacion
        }))
      },
      aplicaciones: {
        total: aplicaciones.length,
        pendientes: aplicaciones.filter(a => a.estado === 'pendiente').length,
        lista: aplicaciones.map(a => ({
          id: a._id,
          nombre: `${a.nombre} ${a.apellido}`,
          cedula: a.cedula,
          entrevistaId: a.entrevistaId,
          estado: a.estado,
          fechaAplicacion: a.fechaAplicacion,
          tieneFotoCedula: !!a.fotoCedula,
          tieneCurriculum: !!a.curriculum
        }))
      },
      candidatos: {
        total: candidatos.length,
        activos: candidatos.filter(c => c.activo).length,
        lista: candidatos.map(c => ({
          id: c._id,
          nombre: `${c.nombre} ${c.apellido}`,
          email: c.email,
          cedula: c.cedula,
          telefono: c.telefono,
          fechaRegistro: c.fechaRegistro,
          activo: c.activo
        }))
      },
      timestamp: new Date().toISOString()
    };
    
    console.log('📊 Estado de MongoDB:', status);
    
    return NextResponse.json(status);
  } catch (error) {
    console.error('❌ Error verificando MongoDB:', error);
    return NextResponse.json(
      { 
        error: 'Error conectando a MongoDB',
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}

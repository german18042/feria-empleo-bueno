import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Application from '@/models/Application';
import Interview from '@/models/Interview';
import User from '@/models/User';

const verifyAdmin = (request: NextRequest) => {
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  if (!userId || userRole !== 'admin') return null;
  return { userId };
};

export async function GET(request: NextRequest) {
  try {
    const admin = verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Acceso no autorizado' }, { status: 401 });
    }

    await dbConnect();

    const entrevistas = await Interview.find({});
    const aplicaciones = await Application.find({});

    // Map entrevistaId -> entrevista (titulo, empresaId)
    const entrevistaMap = new Map<string, { titulo: string; empresaId: string }>();
    entrevistas.forEach((e: any) => {
      entrevistaMap.set(e._id.toString(), { titulo: e.titulo, empresaId: e.empresaId.toString() });
    });

    // Obtener empresas
    const empresaIds = Array.from(new Set(entrevistas.map((e: any) => e.empresaId.toString())));
    const empresas = await User.find({ _id: { $in: empresaIds } });
    const empresaMap = new Map<string, { nombreEmpresa: string; email: string }>();
    empresas.forEach((u: any) => {
      empresaMap.set(u._id.toString(), { nombreEmpresa: u.nombreEmpresa, email: u.email });
    });

    const data = aplicaciones.map((a: any) => {
      const ent = entrevistaMap.get(a.entrevistaId.toString());
      const empresa = ent ? empresaMap.get(ent.empresaId) : undefined;
      return {
        id: a._id,
        entrevistaId: a.entrevistaId,
        entrevistaTitulo: ent?.titulo || 'Entrevista',
        empresaNombre: empresa?.nombreEmpresa || 'Empresa',
        empresaEmail: empresa?.email || '',
        nombre: a.nombre,
        apellido: a.apellido,
        cedula: a.cedula,
        email: a.email,
        telefono: a.telefono,
        fechaAplicacion: a.fechaAplicacion,
        estado: a.estado,
        fotoCedula: a.fotoCedula,
        hasCurriculum: !!a.curriculum,
      };
    });

    return NextResponse.json({ aplicaciones: data });
  } catch (error) {
    console.error('Error admin aplicaciones:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}






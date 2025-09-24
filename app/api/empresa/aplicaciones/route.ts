import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Interview from '@/models/Interview';
import Application from '@/models/Application';

const verifyEmpresa = (request: NextRequest) => {
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;

  if (!userId || !userRole || userRole !== 'empresa') {
    return null;
  }
  return { userId, role: userRole };
};

export async function GET(request: NextRequest) {
  try {
    const user = verifyEmpresa(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso no autorizado' },
        { status: 401 }
      );
    }

    await dbConnect();

    // Obtener entrevistas de esta empresa
    const entrevistas = await Interview.find({ empresaId: user.userId });
    const entrevistaIds = entrevistas.map((e) => e._id);

    // Obtener aplicaciones de esas entrevistas
    const aplicaciones = await Application.find({ entrevistaId: { $in: entrevistaIds } });

    // Mapear por entrevista para facilitar render y preguntas
    const entrevistaIdToInfo: Record<string, { titulo: string; preguntas: Record<string, string> }> = {};
    entrevistas.forEach((e) => {
      const preguntasMap: Record<string, string> = {};
      (e.preguntas || []).forEach((p: any) => {
        if (p && p._id) preguntasMap[p._id.toString()] = p.pregunta;
      });
      entrevistaIdToInfo[e._id.toString()] = { titulo: e.titulo, preguntas: preguntasMap };
    });

    const data = aplicaciones.map((a) => ({
      id: a._id,
      entrevistaId: a.entrevistaId,
      entrevistaTitulo: entrevistaIdToInfo[a.entrevistaId.toString()]?.titulo || 'Entrevista',
      nombre: a.nombre,
      apellido: a.apellido,
      cedula: a.cedula,
      email: a.email,
      telefono: a.telefono,
      fotoCedula: a.fotoCedula,
      curriculum: a.curriculum,
      respuestas: (a.respuestas || []).map((r: any) => ({
        preguntaId: r.preguntaId,
        pregunta: entrevistaIdToInfo[a.entrevistaId.toString()]?.preguntas[r.preguntaId] || 'Pregunta',
        respuesta: r.respuesta,
      })),
      fechaAplicacion: a.fechaAplicacion,
      estado: a.estado,
    }));

    return NextResponse.json({ aplicaciones: data });
  } catch (error) {
    console.error('Error al obtener aplicaciones:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}



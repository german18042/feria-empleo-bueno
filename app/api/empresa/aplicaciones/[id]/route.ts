import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Interview from '@/models/Interview';
import Application from '@/models/Application';

const verifyEmpresa = (request: NextRequest) => {
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  if (!userId || !userRole || userRole !== 'empresa') return null;
  return { userId };
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = verifyEmpresa(request);
    if (!user) {
      return NextResponse.json({ error: 'Acceso no autorizado' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const app = await Application.findById(id);
    if (!app) {
      return NextResponse.json({ error: 'Aplicación no encontrada' }, { status: 404 });
    }

    // Verificar que la aplicación pertenece a una entrevista de esta empresa
    const entrevista = await Interview.findById(app.entrevistaId);
    if (!entrevista || entrevista.empresaId.toString() !== user.userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    // Enriquecer respuestas con texto de pregunta
    const preguntasMap: Record<string, string> = {};
    (entrevista.preguntas || []).forEach((p: any) => {
      if (p && p._id) preguntasMap[p._id.toString()] = p.pregunta;
    });

    const appJson = app.toObject();
    appJson.respuestas = (appJson.respuestas || []).map((r: any) => ({
      preguntaId: r.preguntaId,
      pregunta: preguntasMap[r.preguntaId] || 'Pregunta',
      respuesta: r.respuesta,
    }));

    return NextResponse.json({ aplicacion: appJson });
  } catch (error) {
    console.error('Error al obtener aplicación:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}



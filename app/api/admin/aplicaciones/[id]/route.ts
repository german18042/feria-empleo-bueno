import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Application from '@/models/Application';
import Interview from '@/models/Interview';

const verifyAdmin = (request: NextRequest) => {
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  if (!userId || userRole !== 'admin') return null;
  return { userId };
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Acceso no autorizado' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const app = await Application.findById(id);
    if (!app) {
      return NextResponse.json({ error: 'Aplicación no encontrada' }, { status: 404 });
    }

    const entrevista = await Interview.findById(app.entrevistaId);

    // Enriquecer respuestas con pregunta
    const preguntasMap: Record<string, string> = {};
    (entrevista?.preguntas || []).forEach((p: any) => {
      if (p && p._id) preguntasMap[p._id.toString()] = p.pregunta;
    });

    const appJson = app.toObject();
    appJson.respuestas = (appJson.respuestas || []).map((r: any) => ({
      preguntaId: r.preguntaId,
      pregunta: preguntasMap[r.preguntaId] || 'Pregunta',
      respuesta: r.respuesta,
    }));

    return NextResponse.json({ aplicacion: appJson, entrevista: entrevista ? { titulo: entrevista.titulo } : null });
  } catch (error) {
    console.error('Error admin obtener aplicación:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}






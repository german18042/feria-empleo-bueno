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

    const entrevista = await Interview.findById(app.entrevistaId);
    if (!entrevista || entrevista.empresaId.toString() !== user.userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    if (!app.curriculum) {
      return NextResponse.json({ error: 'Currículum no disponible' }, { status: 404 });
    }

    // Extraer base64 del data URL si existe
    const dataUrl: string = app.curriculum;
    let base64 = dataUrl;
    const commaIndex = dataUrl.indexOf(',');
    if (dataUrl.startsWith('data:') && commaIndex !== -1) {
      base64 = dataUrl.substring(commaIndex + 1);
    }

    const buffer = Buffer.from(base64, 'base64');

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="CV_${app.nombre || 'candidato'}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Error al servir currículum:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}






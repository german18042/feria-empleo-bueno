import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Application from '@/models/Application';
import Interview from '@/models/Interview';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const sessionEmail = request.cookies.get('candidate_email')?.value;
    const entrevistaId = request.nextUrl.searchParams.get('entrevistaId');
    if (!sessionEmail) {
      return NextResponse.json({ error: 'Sesión de candidato requerida' }, { status: 401 });
    }
    if (!entrevistaId) {
      return NextResponse.json({ error: 'entrevistaId requerido' }, { status: 400 });
    }

    const existing = await Application.findOne({ entrevistaId, email: sessionEmail });
    return NextResponse.json({ alreadyApplied: !!existing });
  } catch (error) {
    console.error('Error en verificación de aplicación previa:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('📝 Nueva aplicación recibida...');
    await dbConnect();
    
    const {
      entrevistaId,
      nombre,
      apellido,
      cedula,
      telefono,
      fotoCedula,
      fotoCarnet,
      curriculum,
      respuestas
    } = await request.json();

    // Tomar email desde la cookie de sesión del candidato
    const sessionEmail = request.cookies.get('candidate_email')?.value;
    const sessionCandidateId = request.cookies.get('candidate_id')?.value;
    if (!sessionEmail || !sessionCandidateId) {
      return NextResponse.json(
        { error: 'Sesión de candidato requerida' },
        { status: 401 }
      );
    }

    console.log('👤 Aplicación de:', nombre, apellido);
    console.log('📷 Foto cédula (base64):', fotoCedula ? `${fotoCedula.substring(0, 50)}...` : 'No');
    console.log('📷 Foto carnet (base64):', fotoCarnet ? `${fotoCarnet.substring(0, 50)}...` : 'No');
    console.log('📄 Curriculum (base64):', curriculum ? `${curriculum.substring(0, 50)}...` : 'No');

    // Validar campos requeridos (email viene de la sesión)
    if (!entrevistaId || !nombre || !apellido || !cedula || !telefono || !fotoCedula || !fotoCarnet || !curriculum || !respuestas) {
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    // Verificar que la entrevista existe y está activa
    const entrevista = await Interview.findOne({
      _id: entrevistaId,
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

    // Verificar que no haya aplicado antes con la misma cédula o el mismo email
    const existingApplication = await Application.findOne({ entrevistaId, $or: [ { cedula }, { email: sessionEmail } ] });

    if (existingApplication) {
      return NextResponse.json(
        { error: 'Ya has aplicado a esta entrevista' },
        { status: 400 }
      );
    }

    // Validar que todas las preguntas requeridas fueron respondidas
    const preguntasRequeridas = entrevista.preguntas.filter((p: { requerida: boolean }) => p.requerida);
    const respuestasMap = new Map((respuestas as Array<{ preguntaId: string; respuesta: string }>).map((r) => [r.preguntaId, r.respuesta]));

    for (const pregunta of preguntasRequeridas) {
      if (!respuestasMap.has(pregunta._id.toString()) || !respuestasMap.get(pregunta._id.toString())?.trim()) {
        return NextResponse.json(
          { error: `La pregunta "${pregunta.pregunta}" es requerida` },
          { status: 400 }
        );
      }
    }

    const nuevaAplicacion = new Application({
      entrevistaId,
      nombre,
      apellido,
      cedula,
      email: sessionEmail,
      telefono,
      fotoCedula,
      fotoCarnet,
      curriculum,
      respuestas,
      estado: 'pendiente'
    });

    try {
      await nuevaAplicacion.save();
    } catch (err: any) {
      // Manejar errores de índice único (duplicado)
      if (err && err.code === 11000) {
        const keyPattern = err?.keyPattern || {};
        // Si el índice es el compuesto correcto (entrevistaId+cedula)
        if (keyPattern.entrevistaId === 1 && keyPattern.cedula === 1) {
          return NextResponse.json(
            { error: 'Ya has aplicado a esta entrevista con esta cédula' },
            { status: 400 }
          );
        }
        // Si el índice proviene del índice antiguo por solo cédula
        if (keyPattern.cedula === 1 && !keyPattern.entrevistaId) {
          return NextResponse.json(
            { error: 'Conflicto con índice antiguo por cédula. Pide al admin eliminar el índice "cedula_1" para permitir aplicar a entrevistas distintas con la misma cédula.' },
            { status: 400 }
          );
        }
        return NextResponse.json(
          { error: 'Registro duplicado' },
          { status: 400 }
        );
      }
      throw err;
    }
    
    console.log('✅ Aplicación guardada exitosamente en MongoDB:', nuevaAplicacion._id);

    return NextResponse.json({
      message: 'Aplicación enviada exitosamente',
      aplicacion: {
        id: nuevaAplicacion._id,
        estado: nuevaAplicacion.estado,
        fechaAplicacion: nuevaAplicacion.fechaAplicacion
      }
    });
  } catch (error) {
    console.error('Error al enviar aplicación:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const tipo = formData.get('tipo') as string; // 'cedula' o 'curriculum'

    if (!file) {
      return NextResponse.json(
        { error: 'No se encontró archivo' },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
    const allowedTypes = {
      cedula: ['image/jpeg', 'image/jpg', 'image/png'],
      curriculum: ['application/pdf']
    };

    if (!allowedTypes[tipo as keyof typeof allowedTypes]?.includes(file.type)) {
      return NextResponse.json(
        { error: `Tipo de archivo no válido para ${tipo}` },
        { status: 400 }
      );
    }

    // Validar tamaño (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'El archivo es demasiado grande (máximo 5MB)' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Crear directorio si no existe
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', tipo);
    await mkdir(uploadDir, { recursive: true });

    // Generar nombre único
    const timestamp = Date.now();
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${timestamp}_${originalName}`;
    const filePath = path.join(uploadDir, fileName);

    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/${tipo}/${fileName}`;

    return NextResponse.json({
      message: 'Archivo subido exitosamente',
      url: publicUrl,
      fileName
    });
  } catch (error) {
    console.error('Error al subir archivo:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}




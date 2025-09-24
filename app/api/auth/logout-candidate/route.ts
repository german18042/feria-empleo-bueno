import { NextResponse } from 'next/server';

export async function POST() {
  console.log('👤 Candidato logout requested');
  
  const response = NextResponse.json({ message: 'Sesión de candidato cerrada exitosamente' });

  // Limpiar todas las cookies de sesión de candidato
  response.cookies.set('candidate_id', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/'
  });

  response.cookies.set('candidate_email', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/'
  });

  response.cookies.set('candidate_name', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/'
  });

  console.log('✅ Candidate session cleared');
  return response;
}




import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  console.log('🛡️ Middleware checking path:', path);

  // Rutas completamente públicas (sin autenticación)
  const publicPaths = ['/', '/login', '/candidate'];
  const isPublicPath = publicPaths.some(publicPath => 
    path === publicPath || 
    path.startsWith('/api/public') || 
    path.startsWith('/api/upload') ||
    path.startsWith('/api/auth') ||
    path.startsWith('/api/debug') ||
    path.startsWith('/api/candidate')
  );

  if (isPublicPath) {
    console.log('✅ Public path, allowing access');
    return NextResponse.next();
  }

  // Verificar sesión de empresa/admin
  const userId = request.cookies.get('user_id')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  
  // Verificar sesión de candidato
  const candidateId = request.cookies.get('candidate_id')?.value;
  const candidateEmail = request.cookies.get('candidate_email')?.value;
  
  console.log('🔑 Enterprise session:', userId ? 'Yes' : 'No', 'Role:', userRole || 'None');
  console.log('👤 Candidate session:', candidateId ? 'Yes' : 'No', 'Email:', candidateEmail || 'None');

  // Rutas que requieren autenticación de candidato
  if (path.startsWith('/candidate/apply')) {
    if (!candidateId || !candidateEmail) {
      console.log('❌ Candidate session required for apply, redirecting to login');
      return NextResponse.redirect(new URL('/login', request.url));
    }
    console.log('✅ Candidate access granted for application');
    return NextResponse.next();
  }

  // Rutas que requieren autenticación de empresa/admin
  if (path.startsWith('/admin') || path.startsWith('/empresa')) {
    if (!userId || !userRole) {
      console.log('❌ Enterprise session required, redirecting to login');
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Verificar permisos específicos
    if (path.startsWith('/admin') && userRole !== 'admin') {
      console.log('❌ Admin access denied');
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (path.startsWith('/empresa') && userRole !== 'empresa') {
      console.log('❌ Empresa access denied');
      return NextResponse.redirect(new URL('/login', request.url));
    }

    console.log('✅ Enterprise access granted');
    return NextResponse.next();
  }

  // Otras rutas protegidas por defecto requieren empresa/admin
  if (!userId || !userRole) {
    console.log('❌ No valid session, redirecting to login');
    return NextResponse.redirect(new URL('/login', request.url));
  }

  console.log('✅ Default access granted');
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

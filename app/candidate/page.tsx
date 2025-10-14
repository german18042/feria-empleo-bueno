'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function CandidateLanding() {
  const router = useRouter();
  const [entrevistas, setEntrevistas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/public/entrevistas');
        if (res.ok) {
          const data = await res.json();
          setEntrevistas(data.entrevistas || []);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout-candidate', { method: 'POST' });
      router.push('/login');
    } catch {}
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Oportunidades disponibles</h1>
          <Button variant="outline" onClick={handleLogout}>Cerrar sesión</Button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {entrevistas.map((e) => (
            <Card key={e._id} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center gap-3">
                {e.empresaId?.logoEmpresa ? (
                  <img src={e.empresaId.logoEmpresa} alt={e.empresaId.nombreEmpresa}
                    className="h-12 w-12 rounded object-contain bg-white border" />
                ) : (
                  <div className="h-12 w-12 rounded bg-gray-200 border" />
                )}
                <div>
                  <CardTitle className="leading-tight">{e.titulo}</CardTitle>
                  <CardDescription>{e.empresaId?.nombreEmpresa || 'Empresa'}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 line-clamp-3">{e.descripcion}</p>
                <div className="mt-4">
                  <Link href={`/candidate/apply/${e._id}`}>
                    <Button className="w-full">Aplicar</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
          {entrevistas.length === 0 && (
            <div className="text-gray-600">No hay entrevistas disponibles por ahora.</div>
          )}
        </div>
      </div>
    </div>
  );
}



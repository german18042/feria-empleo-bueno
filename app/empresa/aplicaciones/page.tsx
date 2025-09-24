'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, FileText } from 'lucide-react';

export default function AplicacionesEmpresaPage() {
  const [aplicaciones, setAplicaciones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/empresa/aplicaciones');
        if (res.ok) {
          const data = await res.json();
          setAplicaciones(data.aplicaciones);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Aplicaciones Recibidas</h1>
            <p className="text-gray-600">Todas las aplicaciones de tus entrevistas</p>
          </div>
          <Link href="/empresa">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" /> Volver
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Listado</CardTitle>
            <CardDescription>Total: {aplicaciones.length}</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Lista móvil */}
            <div className="md:hidden space-y-3">
              {aplicaciones.map((app) => (
                <div key={app.id} className="border rounded-lg p-4 bg-white">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{app.nombre} {app.apellido}</p>
                      <p className="text-sm text-gray-600">{app.entrevistaTitulo}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 whitespace-nowrap">{app.estado}</span>
                  </div>
                  <div className="mt-2 text-sm text-gray-700 space-y-1">
                    <p><span className="text-gray-500">Cédula:</span> {app.cedula}</p>
                    <p className="break-all"><span className="text-gray-500">Email:</span> {app.email}</p>
                    <p><span className="text-gray-500">Teléfono:</span> {app.telefono}</p>
                    <p><span className="text-gray-500">Fecha:</span> {new Date(app.fechaAplicacion).toLocaleString('es-ES')}</p>
                  </div>
                  <div className="mt-3">
                    <Link href={`/empresa/aplicaciones/${app.id}`}>
                      <Button size="sm" variant="outline"><FileText className="h-4 w-4 mr-2"/> Ver detalle</Button>
                    </Link>
                  </div>
                </div>
              ))}
              {aplicaciones.length === 0 && (
                <div className="text-center py-6 text-gray-500">Aún no hay aplicaciones</div>
              )}
            </div>

            {/* Tabla en md+ */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600 border-b">
                    <th className="py-2 pr-4">Candidato</th>
                    <th className="py-2 pr-4">Entrevista</th>
                    <th className="py-2 pr-4">Cédula</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Teléfono</th>
                    <th className="py-2 pr-4">Fecha</th>
                    <th className="py-2 pr-4">Estado</th>
                    <th className="py-2 pr-4">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {aplicaciones.map((app) => (
                    <tr key={app.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 pr-4">{app.nombre} {app.apellido}</td>
                      <td className="py-2 pr-4">{app.entrevistaTitulo}</td>
                      <td className="py-2 pr-4">{app.cedula}</td>
                      <td className="py-2 pr-4">{app.email}</td>
                      <td className="py-2 pr-4">{app.telefono}</td>
                      <td className="py-2 pr-4">{new Date(app.fechaAplicacion).toLocaleString('es-ES')}</td>
                      <td className="py-2 pr-4">{app.estado}</td>
                      <td className="py-2 pr-4">
                        <Link href={`/empresa/aplicaciones/${app.id}`}>
                          <Button size="sm" variant="outline">
                            <FileText className="h-4 w-4 mr-2" /> Ver detalle
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {aplicaciones.length === 0 && (
                    <tr>
                      <td className="py-6 text-center text-gray-500" colSpan={8}>Aún no hay aplicaciones</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}





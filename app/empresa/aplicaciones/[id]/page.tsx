'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, FileText, Mail, Phone, Download, Image as ImageIcon } from 'lucide-react';

export default function AplicacionDetallePage() {
  const params = useParams();
  const id = params.id as string;
  const [app, setApp] = useState<any | null>(null);
  const [showImage, setShowImage] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/empresa/aplicaciones/${id}`);
        if (res.ok) {
          const data = await res.json();
          setApp(data.aplicacion);
        }
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <CardTitle>No se encontró la aplicación</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/empresa/aplicaciones">
              <Button variant="outline"><ArrowLeft className="h-4 w-4 mr-2" /> Volver</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h1 className="text-2xl font-bold">Detalle de Aplicación</h1>
          <Link href="/empresa/aplicaciones">
            <Button variant="outline"><ArrowLeft className="h-4 w-4 mr-2" /> Volver</Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <div>
                <CardTitle>{app.nombre} {app.apellido}</CardTitle>
                <CardDescription>Aplicado el {new Date(app.fechaAplicacion).toLocaleString('es-ES')}</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`mailto:${app.email}`}>
                  <Button variant="outline" size="sm"><Mail className="h-4 w-4 mr-2"/> Email</Button>
                </a>
                <a href={`tel:${app.telefono}`}>
                  <Button variant="outline" size="sm"><Phone className="h-4 w-4 mr-2"/> Llamar</Button>
                </a>
                {app.curriculum && (
                  <a href={`/api/empresa/aplicaciones/${app._id || app.id}/curriculum`} target="_blank" rel="noopener noreferrer">
                    <Button size="sm"><Download className="h-4 w-4 mr-2"/> Ver CV (PDF)</Button>
                  </a>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded p-4">
                    <p className="text-gray-500 text-xs">Cédula</p>
                    <p className="font-semibold">{app.cedula}</p>
                  </div>
                  <div className="bg-gray-50 rounded p-4">
                    <p className="text-gray-500 text-xs">Teléfono</p>
                    <p className="font-semibold">{app.telefono}</p>
                  </div>
                  <div className="bg-gray-50 rounded p-4">
                    <p className="text-gray-500 text-xs">Email</p>
                    <p className="font-semibold break-all">{app.email}</p>
                  </div>
                  <div className="bg-gray-50 rounded p-4">
                    <p className="text-gray-500 text-xs">Estado</p>
                    <p className="font-semibold">{app.estado}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <h2 className="font-semibold mb-2">Respuestas</h2>
                  {/* Lista móvil de respuestas */}
                  <div className="md:hidden space-y-3">
                    {app.respuestas.map((r: any, idx: number) => (
                      <div key={idx} className="border rounded p-3">
                        <p className="text-sm text-gray-600 mb-1">{r.pregunta}</p>
                        <p className="whitespace-pre-wrap">{r.respuesta}</p>
                      </div>
                    ))}
                  </div>
                  {/* Tabla en md+ */}
                  <div className="hidden md:block overflow-x-auto bg-white border rounded">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-600 border-b">
                          <th className="py-2 px-3">Pregunta</th>
                          <th className="py-2 px-3">Respuesta</th>
                        </tr>
                      </thead>
                      <tbody>
                        {app.respuestas.map((r: any, idx: number) => (
                          <tr key={idx} className="border-b align-top">
                            <td className="py-2 px-3 font-medium">{r.pregunta}</td>
                            <td className="py-2 px-3 whitespace-pre-wrap">{r.respuesta}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-gray-50 rounded p-4">
                  <p className="font-semibold mb-2 flex items-center"><ImageIcon className="h-4 w-4 mr-2"/> Foto de Cédula</p>
                  {app.fotoCedula ? (
                    <>
                      <img
                        src={app.fotoCedula}
                        alt="Foto cédula"
                        className="w-full rounded border cursor-pointer max-h-[60vh] object-contain"
                        onClick={() => setShowImage(true)}
                      />
                      <p className="text-xs text-gray-500 mt-2">Haz clic para ampliar</p>
                    </>
                  ) : (
                    <p className="text-gray-500">No disponible</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {showImage && app.fotoCedula && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setShowImage(false)}>
            <img src={app.fotoCedula} alt="Foto cédula grande" className="max-h-[90vh] max-w-[90vw] rounded shadow-lg" />
          </div>
        )}
      </div>
    </div>
  );
}



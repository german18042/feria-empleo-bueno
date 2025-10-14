'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Upload, FileText, Send, Building2 } from 'lucide-react';

interface Pregunta {
  _id: string;
  pregunta: string;
  tipo: 'texto' | 'multiple' | 'si_no';
  opciones?: string[];
  requerida: boolean;
}

interface Empresa {
  _id: string;
  nombreEmpresa: string;
  descripcionEmpresa?: string;
  logoEmpresa?: string;
}

interface Entrevista {
  _id: string;
  titulo: string;
  descripcion: string;
  preguntas: Pregunta[];
  empresaId: Empresa;
}

export default function ApplyPage() {
  const router = useRouter();
  const params = useParams();
  const entrevistaId = params.id as string;
  
  const [entrevista, setEntrevista] = useState<Entrevista | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    cedula: '',
    email: '',
    telefono: '',
    fotoCedula: '', // Base64
    fotoCarnet: '', // Base64
    curriculum: '' // Base64
  });

  const [respuestas, setRespuestas] = useState<{[key: string]: string}>({});
  const [uploadingCedula, setUploadingCedula] = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);
  const [uploadingCarnet, setUploadingCarnet] = useState(false);
  

  useEffect(() => {
    loadEntrevista();
  }, [entrevistaId]);

  useEffect(() => {
    const checkAlreadyApplied = async () => {
      try {
        if (!entrevistaId) return;
        const response = await fetch(`/api/candidate/aplicar?entrevistaId=${entrevistaId}`);
        if (response.ok) {
          const data = await response.json();
          setAlreadyApplied(!!data.alreadyApplied);
        }
      } catch (_) {
        // ignorar
      }
    };
    checkAlreadyApplied();
  }, [entrevistaId]);

  const loadEntrevista = async () => {
    try {
      const response = await fetch(`/api/public/entrevistas/${entrevistaId}`);
      if (response.ok) {
        const data = await response.json();
        setEntrevista(data.entrevista);
        // Inicializar respuestas
        const initialRespuestas: {[key: string]: string} = {};
        data.entrevista.preguntas.forEach((pregunta: Pregunta) => {
          initialRespuestas[pregunta._id] = '';
        });
        setRespuestas(initialRespuestas);
      } else {
        setError('Entrevista no encontrada o no disponible');
      }
    } catch (error) {
      setError('Error al cargar la entrevista');
    } finally {
      setLoading(false);
    }
  };

  // Subida de imagen de cédula (base64)
  const handleCedulaUpload = async (file: File) => {
    setUploadingCedula(true);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        setFormData(prev => ({ ...prev, fotoCedula: base64 }));
        setUploadingCedula(false);
      };
      reader.onerror = () => {
        setError('Error al leer la imagen de la cédula');
        setUploadingCedula(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setError('Error al procesar la imagen de cédula');
      setUploadingCedula(false);
    }
  };

  // Subida de foto tipo carnet (base64)
  const handleCarnetUpload = async (file: File) => {
    setUploadingCarnet(true);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        setFormData(prev => ({ ...prev, fotoCarnet: base64 }));
        setUploadingCarnet(false);
      };
      reader.onerror = () => {
        setError('Error al leer la foto tipo carnet');
        setUploadingCarnet(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setError('Error al procesar la foto tipo carnet');
      setUploadingCarnet(false);
    }
  };

  // Subida de currículum (base64)
  const handleCurriculumUpload = async (file: File) => {
    setUploadingCV(true);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        setFormData(prev => ({ ...prev, curriculum: base64 }));
        setUploadingCV(false);
      };
      reader.onerror = () => {
        setError('Error al leer el archivo');
        setUploadingCV(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setError('Error al procesar el currículum');
      setUploadingCV(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (alreadyApplied) {
      setError('Ya has aplicado a esta entrevista con tu cuenta.');
      return;
    }
    setSubmitting(true);
    setError('');

    // Validar campos requeridos
    if (!formData.nombre || !formData.apellido || !formData.cedula || 
        !formData.email || !formData.telefono || !formData.fotoCedula || !formData.fotoCarnet || !formData.curriculum) {
      setError('Todos los campos son requeridos');
      setSubmitting(false);
      return;
    }

    // Validar respuestas requeridas
    if (entrevista) {
      for (const pregunta of entrevista.preguntas) {
        if (pregunta.requerida && (!respuestas[pregunta._id] || !respuestas[pregunta._id].trim())) {
          setError(`La pregunta "${pregunta.pregunta}" es requerida`);
          setSubmitting(false);
          return;
        }
      }
    }

    try {
      const applicationData = {
        entrevistaId,
        ...formData,
        respuestas: Object.entries(respuestas).map(([preguntaId, respuesta]) => ({
          preguntaId,
          respuesta
        }))
      };

      const response = await fetch('/api/candidate/aplicar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(applicationData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
      } else {
        setError(data.error || 'Error al enviar aplicación');
      }
    } catch (error) {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="mx-auto bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mb-4">
              <Send className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-600">¡Aplicación Enviada!</CardTitle>
            <CardDescription>
              Tu aplicación ha sido enviada exitosamente a {entrevista?.empresaId.nombreEmpresa}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              La empresa revisará tu aplicación y se pondrá en contacto contigo si tu perfil 
              es seleccionado para continuar con el proceso.
            </p>
            <div className="space-y-2">
              <Link href="/candidate">
                <Button className="w-full">
                  Ver más oportunidades
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Volver al inicio
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!entrevista) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-6">
            <p className="text-red-600 mb-4">{error || 'Entrevista no encontrada'}</p>
            <Link href="/candidate">
              <Button>Volver a oportunidades</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (alreadyApplied) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <CardTitle className="text-2xl">Ya has aplicado</CardTitle>
            <CardDescription>
              Ya existe una aplicación enviada para esta entrevista con tu cuenta.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Link href="/candidate">
                <Button className="w-full">Ver otras oportunidades</Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full">Volver al inicio</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/candidate">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Aplicar a {entrevista.titulo}
              </h1>
              <div className="flex items-center space-x-2 text-gray-600">
                <Building2 className="h-4 w-4" />
                <span>{entrevista.empresaId.nombreEmpresa}</span>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={async () => {
              try {
                await fetch('/api/auth/logout-candidate', { method: 'POST' });
                router.push('/login');
              } catch {}
            }}
          >
            Cerrar sesión
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Información Personal */}
          <Card>
            <CardHeader>
              <CardTitle>Información Personal</CardTitle>
              <CardDescription>
                Completa tus datos personales
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input
                    id="nombre"
                    placeholder="Tu nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apellido">Apellido *</Label>
                  <Input
                    id="apellido"
                    placeholder="Tu apellido"
                    value={formData.apellido}
                    onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cedula">Cédula de Identidad *</Label>
                  <Input
                    id="cedula"
                    placeholder="12345678"
                    value={formData.cedula}
                    onChange={(e) => setFormData({ ...formData, cedula: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Correo Electrónico *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="telefono">Teléfono *</Label>
                  <Input
                    id="telefono"
                    placeholder="+1234567890"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documentos */}
          <Card>
            <CardHeader>
              <CardTitle>Documentos Requeridos</CardTitle>
              <CardDescription>
                Sube tu foto de cédula, foto tipo carnet y tu currículum en PDF
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Foto de Cédula (solo galería/cámara del sistema) */}
              <div className="space-y-2">
                <Label>Foto de Cédula de Identidad *</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {formData.fotoCedula ? (
                    <div className="space-y-2">
                      <div className="max-w-sm mx-auto">
                        <img 
                          src={formData.fotoCedula} 
                          alt="Foto de cédula" 
                          className="w-full h-auto rounded-lg border"
                        />
                      </div>
                      <p className="text-green-600">✓ Foto de cédula subida</p>
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => setFormData({ ...formData, fotoCedula: '' })}
                      >
                        Cambiar foto
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-gray-600">
                        Sube una foto clara de tu cédula (se abrirá la cámara o galería)
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleCedulaUpload(file);
                        }}
                        className="hidden"
                        id="fotoCedula"
                        disabled={uploadingCedula || submitting}
                      />
                      <Button
                        type="button"
                        disabled={uploadingCedula || submitting}
                        onClick={() => document.getElementById('fotoCedula')?.click()}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {uploadingCedula ? 'Subiendo...' : 'Seleccionar/ Tomar Foto'}
                      </Button>
                      <p className="text-xs text-gray-500">Formato recomendado: JPG/PNG. La imagen se guarda cifrada en base64.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Foto tipo carnet */}
              <div className="space-y-2">
                <Label>Foto tipo carnet (rostro) *</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {formData.fotoCarnet ? (
                    <div className="space-y-2">
                      <div className="max-w-sm mx-auto">
                        <img 
                          src={formData.fotoCarnet} 
                          alt="Foto tipo carnet" 
                          className="w-full h-auto rounded-lg border"
                        />
                      </div>
                      <p className="text-green-600">✓ Foto tipo carnet subida</p>
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => setFormData({ ...formData, fotoCarnet: '' })}
                      >
                        Cambiar foto
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-gray-600">
                        Sube una foto reciente tipo carnet (rostro de frente, buena iluminación)
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        capture="user"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleCarnetUpload(file);
                        }}
                        className="hidden"
                        id="fotoCarnet"
                        disabled={uploadingCarnet || submitting}
                      />
                      <Button
                        type="button"
                        disabled={uploadingCarnet || submitting}
                        onClick={() => document.getElementById('fotoCarnet')?.click()}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {uploadingCarnet ? 'Subiendo...' : 'Seleccionar/ Tomar Foto'}
                      </Button>
                      <p className="text-xs text-gray-500">Formato recomendado: JPG/PNG. La imagen se guarda cifrada en base64.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Currículum */}
              <div className="space-y-2">
                <Label>Currículum Vitae (PDF) *</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {formData.curriculum ? (
                    <div className="space-y-2">
                      <FileText className="h-8 w-8 text-green-600 mx-auto" />
                      <p className="text-green-600">✓ Currículum subido</p>
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => setFormData({ ...formData, curriculum: '' })}
                      >
                        Cambiar archivo
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <FileText className="h-8 w-8 text-gray-400 mx-auto" />
                      <p className="text-gray-600">
                        {uploadingCV ? 'Subiendo...' : 'Sube tu currículum en formato PDF'}
                      </p>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleCurriculumUpload(file);
                        }}
                        className="hidden"
                        id="curriculum"
                        disabled={uploadingCV || submitting}
                      />
                      <Button
                        type="button"
                        disabled={uploadingCV || submitting}
                        onClick={() => document.getElementById('curriculum')?.click()}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {uploadingCV ? 'Subiendo...' : 'Seleccionar Archivo'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preguntas de la Entrevista */}
          <Card>
            <CardHeader>
              <CardTitle>Preguntas de la Entrevista</CardTitle>
              <CardDescription>
                Responde las siguientes preguntas de {entrevista.empresaId.nombreEmpresa}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {entrevista.preguntas.map((pregunta, index) => (
                <div key={pregunta._id} className="space-y-2">
                  <Label className="text-base">
                    {index + 1}. {pregunta.pregunta}
                    {pregunta.requerida && <span className="text-red-500 ml-1">*</span>}
                  </Label>
                  
                  {pregunta.tipo === 'texto' && (
                    <Textarea
                      placeholder="Escribe tu respuesta aquí..."
                      value={respuestas[pregunta._id] || ''}
                      onChange={(e) => setRespuestas({ 
                        ...respuestas, 
                        [pregunta._id]: e.target.value 
                      })}
                      required={pregunta.requerida}
                      disabled={submitting}
                      rows={4}
                    />
                  )}
                  
                  {pregunta.tipo === 'multiple' && (
                    <div className="space-y-2">
                      {pregunta.opciones?.map((opcion, opcionIndex) => (
                        <label key={opcionIndex} className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name={pregunta._id}
                            value={opcion}
                            checked={respuestas[pregunta._id] === opcion}
                            onChange={(e) => setRespuestas({ 
                              ...respuestas, 
                              [pregunta._id]: e.target.value 
                            })}
                            required={pregunta.requerida}
                            disabled={submitting}
                          />
                          <span>{opcion}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  
                  {pregunta.tipo === 'si_no' && (
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name={pregunta._id}
                          value="Sí"
                          checked={respuestas[pregunta._id] === 'Sí'}
                          onChange={(e) => setRespuestas({ 
                            ...respuestas, 
                            [pregunta._id]: e.target.value 
                          })}
                          required={pregunta.requerida}
                          disabled={submitting}
                        />
                        <span>Sí</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name={pregunta._id}
                          value="No"
                          checked={respuestas[pregunta._id] === 'No'}
                          onChange={(e) => setRespuestas({ 
                            ...respuestas, 
                            [pregunta._id]: e.target.value 
                          })}
                          required={pregunta.requerida}
                          disabled={submitting}
                        />
                        <span>No</span>
                      </label>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Submit */}
          <Card>
            <CardContent className="pt-6">
              <Button 
                type="submit" 
                className="w-full" 
                disabled={submitting || uploadingCedula || uploadingCV}
              >
                {submitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Enviando aplicación...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Send className="h-4 w-4" />
                    <span>Enviar Aplicación</span>
                  </div>
                )}
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}

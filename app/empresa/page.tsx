'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Plus, LogOut, Edit, Trash2, Eye, EyeOff, Calendar, FileText, Image as ImageIcon } from 'lucide-react';

interface Pregunta {
  _id?: string;
  pregunta: string;
  tipo: 'texto' | 'multiple' | 'si_no';
  opciones?: string[];
  requerida: boolean;
}

interface Entrevista {
  _id: string;
  titulo: string;
  descripcion: string;
  preguntas: Pregunta[];
  activa: boolean;
  fechaCreacion: string;
  fechaExpiracion?: string;
}

export default function EmpresaPage() {
  const [user, setUser] = useState<any>(null);
  const [entrevistas, setEntrevistas] = useState<Entrevista[]>([]);
  const [loading, setLoading] = useState(true);
  const [aplicaciones, setAplicaciones] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{ 
    titulo: string; 
    descripcion: string; 
    fechaExpiracion: string; 
    preguntas: { pregunta: string; tipo: 'texto' | 'multiple' | 'si_no'; requerida: boolean; opciones: string[] }[] 
  }>({
    titulo: '',
    descripcion: '',
    fechaExpiracion: '',
    preguntas: [{ pregunta: '', tipo: 'texto', requerida: true, opciones: [] }]
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const formRef = useRef<HTMLDivElement | null>(null);
  const tituloInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    checkAuth();
    loadEntrevistas();
    loadAplicaciones();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        if (data.user.role !== 'empresa') {
          router.push('/');
          return;
        }
        setUser(data.user);
      } else {
        router.push('/login');
      }
    } catch (error) {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const loadEntrevistas = async () => {
    try {
      const response = await fetch('/api/empresa/entrevistas');
      if (response.ok) {
        const data = await response.json();
        setEntrevistas(data.entrevistas);
      }
    } catch (error) {
      console.error('Error al cargar entrevistas:', error);
    }
  };

  const loadAplicaciones = async () => {
    try {
      const response = await fetch('/api/empresa/aplicaciones');
      if (response.ok) {
        const data = await response.json();
        setAplicaciones(data.aplicaciones);
      }
    } catch (error) {
      console.error('Error al cargar aplicaciones:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    // Validar que al menos hay una pregunta
    if (formData.preguntas.length === 0 || !formData.preguntas[0].pregunta.trim()) {
      setError('Debe agregar al menos una pregunta');
      setSubmitting(false);
      return;
    }

    try {
      const url = editingId ? `/api/empresa/entrevistas/${editingId}` : '/api/empresa/entrevistas';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        resetForm();
        loadEntrevistas();
      } else {
        setError(data.error || 'Error al guardar entrevista');
      }
    } catch (error) {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      titulo: '',
      descripcion: '',
      fechaExpiracion: '',
      preguntas: [{ pregunta: '', tipo: 'texto', requerida: true, opciones: [] }]
    });
    setShowForm(false);
    setEditingId(null);
    setError('');
  };

  const editEntrevista = (entrevista: Entrevista) => {
    setFormData({
      titulo: entrevista.titulo,
      descripcion: entrevista.descripcion,
      fechaExpiracion: entrevista.fechaExpiracion ? 
        new Date(entrevista.fechaExpiracion).toISOString().split('T')[0] : '',
      preguntas: entrevista.preguntas.map((p) => ({
        pregunta: p.pregunta,
        tipo: p.tipo,
        requerida: p.requerida,
        opciones: p.opciones || []
      }))
    });
    setEditingId(entrevista._id);
    setShowForm(true);
    // Llevar al usuario al formulario y enfocar el primer campo (mejora UX en móvil)
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      tituloInputRef.current?.focus();
    }, 0);
  };

  const toggleEntrevistaStatus = async (entrevistaId: string, activa: boolean) => {
    try {
      const entrevista = entrevistas.find(e => e._id === entrevistaId);
      const response = await fetch(`/api/empresa/entrevistas/${entrevistaId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...entrevista, activa }),
      });

      if (response.ok) {
        loadEntrevistas();
      }
    } catch (error) {
      console.error('Error al actualizar entrevista:', error);
    }
  };

  const deleteEntrevista = async (entrevistaId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta entrevista?')) return;

    try {
      const response = await fetch(`/api/empresa/entrevistas/${entrevistaId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        loadEntrevistas();
      }
    } catch (error) {
      console.error('Error al eliminar entrevista:', error);
    }
  };

  const addPregunta = () => {
    setFormData({
      ...formData,
      preguntas: [...formData.preguntas, { pregunta: '', tipo: 'texto', requerida: true, opciones: [] }]
    });
  };

  const updatePregunta = (index: number, pregunta: Partial<Pregunta>) => {
    const newPreguntas = [...formData.preguntas];
    newPreguntas[index] = { ...newPreguntas[index], ...pregunta };
    setFormData({ ...formData, preguntas: newPreguntas });
  };

  const removePregunta = (index: number) => {
    const newPreguntas = formData.preguntas.filter((_, i) => i !== index);
    setFormData({ ...formData, preguntas: newPreguntas });
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <div className="flex items-center space-x-3">
              <Building2 className="h-8 w-8 text-green-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{user?.nombreEmpresa}</h1>
                <p className="text-gray-600">Portal de Empresa</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline" className="self-start sm:self-auto">
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Actions */}
        <div className="mb-8">
          <Button onClick={() => setShowForm(!showForm)} className="mb-4">
            <Plus className="h-4 w-4 mr-2" />
            {editingId ? 'Cancelar Edición' : 'Crear Nueva Entrevista'}
          </Button>

          {showForm && (
            <Card className="max-w-4xl" ref={formRef}>
              <CardHeader>
                <CardTitle>
                  {editingId ? 'Editar Entrevista' : 'Crear Nueva Entrevista'}
                </CardTitle>
                <CardDescription>
                  Define las preguntas que quieres hacer a los candidatos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="titulo">Título del Puesto</Label>
                      <Input
                        id="titulo"
                        placeholder="Ej: Desarrollador Frontend"
                        value={formData.titulo}
                        onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                        required
                        disabled={submitting}
                        ref={tituloInputRef}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fechaExpiracion">Fecha de Expiración (Opcional)</Label>
                      <Input
                        id="fechaExpiracion"
                        type="date"
                        value={formData.fechaExpiracion}
                        onChange={(e) => setFormData({ ...formData, fechaExpiracion: e.target.value })}
                        disabled={submitting}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="descripcion">Descripción del Puesto</Label>
                    <Textarea
                      id="descripcion"
                      placeholder="Describe el puesto, requisitos, beneficios..."
                      value={formData.descripcion}
                      onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                      required
                      disabled={submitting}
                      rows={4}
                    />
                  </div>

                  {/* Preguntas */}
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                      <Label className="text-lg">Preguntas de la Entrevista</Label>
                      <Button type="button" onClick={addPregunta} variant="outline" size="sm">
                        <Plus className="h-4 w-4 mr-1" />
                        Agregar Pregunta
                      </Button>
                    </div>

                    {formData.preguntas.map((pregunta, index) => (
                      <Card key={index} className="p-4">
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                            <Label>Pregunta {index + 1}</Label>
                            {formData.preguntas.length > 1 && (
                              <Button
                                type="button"
                                onClick={() => removePregunta(index)}
                                variant="destructive"
                                size="sm"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                          
                          <Input
                            placeholder="Escribe tu pregunta aquí..."
                            value={pregunta.pregunta}
                            onChange={(e) => updatePregunta(index, { pregunta: e.target.value })}
                            required
                          />

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label>Tipo de Respuesta</Label>
                              <select
                                className="w-full mt-1 p-2 border rounded-md"
                                value={pregunta.tipo}
                                onChange={(e) => updatePregunta(index, { 
                                  tipo: e.target.value as 'texto' | 'multiple' | 'si_no',
                                  opciones: e.target.value === 'multiple' ? [''] : []
                                })}
                              >
                                <option value="texto">Texto libre</option>
                                <option value="multiple">Opción múltiple</option>
                                <option value="si_no">Sí/No</option>
                              </select>
                            </div>
                            <div className="flex items-center space-x-2 mt-2 md:mt-6">
                              <input
                                type="checkbox"
                                checked={pregunta.requerida}
                                onChange={(e) => updatePregunta(index, { requerida: e.target.checked })}
                              />
                              <Label>Pregunta obligatoria</Label>
                            </div>
                          </div>

                          {pregunta.tipo === 'multiple' && (
                            <div className="space-y-2">
                              <Label>Opciones</Label>
                              {(pregunta.opciones || []).map((opcion, opcionIndex) => (
                                <div key={opcionIndex} className="flex flex-col sm:flex-row gap-2 sm:space-x-2">
                                  <Input
                                    placeholder={`Opción ${opcionIndex + 1}`}
                                    value={opcion}
                                    onChange={(e) => {
                                      const newOpciones = [...(pregunta.opciones || [])];
                                      newOpciones[opcionIndex] = e.target.value;
                                      updatePregunta(index, { opciones: newOpciones });
                                    }}
                                  />
                                  <Button
                                    type="button"
                                    onClick={() => {
                                      const newOpciones = (pregunta.opciones || []).filter((_, i) => i !== opcionIndex);
                                      updatePregunta(index, { opciones: newOpciones });
                                    }}
                                    variant="outline"
                                    size="sm"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              ))}
                              <Button
                                type="button"
                                onClick={() => {
                                  const newOpciones = [...(pregunta.opciones || []), ''];
                                  updatePregunta(index, { opciones: newOpciones });
                                }}
                                variant="outline"
                                size="sm"
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Agregar Opción
                              </Button>
                            </div>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                  
                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                      {error}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 sm:space-x-2">
                    <Button type="submit" disabled={submitting}>
                      {submitting ? 'Guardando...' : (editingId ? 'Actualizar' : 'Crear') + ' Entrevista'}
                    </Button>
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancelar
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Entrevistas List */}
        <Card>
          <CardHeader>
            <CardTitle>Mis Entrevistas ({entrevistas.length})</CardTitle>
            <CardDescription>
              Gestiona las entrevistas de trabajo que has creado
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {entrevistas.map((entrevista) => (
                <div key={entrevista._id} className="border rounded-lg p-4">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg">{entrevista.titulo}</h3>
                      <p className="text-gray-600 mt-1">{entrevista.descripcion}</p>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <span>📝 {entrevista.preguntas.length} preguntas</span>
                        <span>📅 {new Date(entrevista.fechaCreacion).toLocaleDateString('es-ES')}</span>
                        {entrevista.fechaExpiracion && (
                          <span className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            Expira: {new Date(entrevista.fechaExpiracion).toLocaleDateString('es-ES')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col xs:flex-row flex-wrap gap-2 sm:justify-end">
                      <Button
                        className="w-full sm:w-auto shrink-0"
                        variant="outline"
                        size="sm"
                        onClick={() => editEntrevista(entrevista)}
                      >
                        <Edit className="h-4 w-4 mr-1" /> Editar
                      </Button>
                      <Button
                        className="w-full sm:w-auto shrink-0"
                        variant={entrevista.activa ? "outline" : "default"}
                        size="sm"
                        onClick={() => toggleEntrevistaStatus(entrevista._id, !entrevista.activa)}
                      >
                        {entrevista.activa ? (
                          <>
                            <EyeOff className="h-4 w-4 mr-1" />
                            Desactivar
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4 mr-1" />
                            Activar
                          </>
                        )}
                      </Button>
                      <Button
                        className="w-full sm:w-auto shrink-0"
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteEntrevista(entrevista._id)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" /> Eliminar
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      entrevista.activa 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {entrevista.activa ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                </div>
              ))}
              {entrevistas.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No has creado entrevistas aún
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Aplicaciones recibidas (resumen + enlace) */}
        <Card className="mt-8">
          <CardHeader className="flex md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
            <div>
              <CardTitle>Entrevistas Respondidas</CardTitle>
              <CardDescription>Total: {aplicaciones.length}</CardDescription>
            </div>
            <a href="/empresa/aplicaciones">
              <Button variant="outline">
                <FileText className="h-4 w-4 mr-2" /> Ver tabla completa
              </Button>
            </a>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600 border-b">
                    <th className="py-2 pr-4">Candidato</th>
                    <th className="py-2 pr-4">Entrevista</th>
                    <th className="py-2 pr-4">Cédula</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Fecha</th>
                    <th className="py-2 pr-4">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {aplicaciones.slice(0, 5).map((app) => (
                    <tr key={app.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 pr-4">{app.nombre} {app.apellido}</td>
                      <td className="py-2 pr-4">{app.entrevistaTitulo}</td>
                      <td className="py-2 pr-4">{app.cedula}</td>
                      <td className="py-2 pr-4">{app.email}</td>
                      <td className="py-2 pr-4">{new Date(app.fechaAplicacion).toLocaleString('es-ES')}</td>
                      <td className="py-2 pr-4">{app.estado}</td>
                    </tr>
                  ))}
                  {aplicaciones.length === 0 && (
                    <tr>
                      <td className="py-6 text-center text-gray-500" colSpan={6}>Aún no hay aplicaciones</td>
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

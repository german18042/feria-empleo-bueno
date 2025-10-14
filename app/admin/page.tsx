'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Plus, LogOut, Eye, EyeOff, Trash2, FileText, Edit } from 'lucide-react';

interface Empresa {
  _id: string;
  email: string;
  nombreEmpresa: string;
  descripcionEmpresa?: string;
  activa: boolean;
  fechaCreacion: string;
}

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [aplicaciones, setAplicaciones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nombreEmpresa: '',
    descripcionEmpresa: '',
    logoEmpresa: '' // Base64
  });
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Subida de logo (base64)
  const handleLogoUpload = async (file: File) => {
    setUploadingLogo(true);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        if (editEmpresaId) {
          setEditData(prev => ({ ...prev, logoEmpresa: base64 }));
        } else {
          setFormData(prev => ({ ...prev, logoEmpresa: base64 }));
        }
        setUploadingLogo(false);
      };
      reader.onerror = () => {
        setError('Error al leer el logo');
        setUploadingLogo(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setError('Error al procesar el logo');
      setUploadingLogo(false);
    }
  };
  const [error, setError] = useState('');
  const [editEmpresaId, setEditEmpresaId] = useState<string | null>(null);
  const [editData, setEditData] = useState({ email: '', nombreEmpresa: '', descripcionEmpresa: '', password: '', activa: true as boolean, logoEmpresa: '' as string }); // Base64
  const router = useRouter();

  useEffect(() => {
    checkAuth();
    loadEmpresas();
    loadAplicaciones();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        if (data.user.role !== 'admin') {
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

  const loadEmpresas = async () => {
    try {
      const response = await fetch('/api/admin/empresas');
      if (response.ok) {
        const data = await response.json();
        setEmpresas(data.empresas);
      }
    } catch (error) {
      console.error('Error al cargar empresas:', error);
    }
  };

  const loadAplicaciones = async () => {
    try {
      const res = await fetch('/api/admin/aplicaciones');
      if (res.ok) {
        const data = await res.json();
        setAplicaciones(data.aplicaciones);
      }
    } catch (e) {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/admin/empresas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setFormData({ email: '', password: '', nombreEmpresa: '', descripcionEmpresa: '', logoEmpresa: '' });
        setShowForm(false);
        loadEmpresas();
      } else {
        setError(data.error || 'Error al crear empresa');
      }
    } catch (error) {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleEmpresaStatus = async (empresaId: string, activa: boolean) => {
    try {
      const response = await fetch(`/api/admin/empresas/${empresaId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ activa }),
      });

      if (response.ok) {
        loadEmpresas();
      }
    } catch (error) {
      console.error('Error al actualizar empresa:', error);
    }
  };

  const openEdit = (e: Empresa) => {
    setEditEmpresaId(e._id);
    setEditData({
      email: e.email,
      nombreEmpresa: e.nombreEmpresa,
      descripcionEmpresa: e.descripcionEmpresa || '',
      password: '',
      activa: e.activa,
      logoEmpresa: (e as any).logoEmpresa || '',
    });
  };

  const saveEdit = async () => {
    if (!editEmpresaId) return;
    try {
      const res = await fetch(`/api/admin/empresas/${editEmpresaId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: editData.email,
          nombreEmpresa: editData.nombreEmpresa,
          descripcionEmpresa: editData.descripcionEmpresa,
          activa: editData.activa,
          password: editData.password || undefined,
          logoEmpresa: editData.logoEmpresa,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Error al actualizar empresa');
        return;
      }
      setEditEmpresaId(null);
      setEditData({ email: '', nombreEmpresa: '', descripcionEmpresa: '', password: '', activa: true, logoEmpresa: '' });
      loadEmpresas();
    } catch (e) {
      alert('Error de conexión');
    }
  };

  const deleteEmpresa = async (empresaId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta empresa?')) return;

    try {
      const response = await fetch(`/api/admin/empresas/${empresaId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        loadEmpresas();
      }
    } catch (error) {
      console.error('Error al eliminar empresa:', error);
    }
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
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Building2 className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Panel de Administración</h1>
                <p className="text-gray-600">Bienvenido, {user?.email}</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline">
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
            Registrar Nueva Empresa
          </Button>

          {showForm && (
            <Card className="max-w-2xl">
              <CardHeader>
                <CardTitle>Registrar Nueva Empresa</CardTitle>
                <CardDescription>
                  Completa la información para registrar una nueva empresa en el sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Correo Electrónico</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="empresa@ejemplo.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        disabled={submitting}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Contraseña</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                        disabled={submitting}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nombreEmpresa">Nombre de la Empresa</Label>
                    <Input
                      id="nombreEmpresa"
                      placeholder="Nombre de la empresa"
                      value={formData.nombreEmpresa}
                      onChange={(e) => setFormData({ ...formData, nombreEmpresa: e.target.value })}
                      required
                      disabled={submitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="logoEmpresa">Logo (imagen)</Label>
                    <Input
                      id="logoEmpresa"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        // Limitar a 1MB para evitar payloads grandes
                        if (file.size > 1024 * 1024) {
                          alert('La imagen es muy grande (máx 1MB).');
                          e.target.value = '';
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () => {
                          const base64 = reader.result as string; // data:image/*;base64,....
                          setFormData((prev) => ({ ...prev, logoEmpresa: base64 }));
                        };
                        reader.readAsDataURL(file);
                      }}
                      disabled={submitting}
                    />
                    {formData.logoEmpresa && (
                      <div className="mt-2">
                        <img src={formData.logoEmpresa} alt="Vista previa logo" className="h-16 w-16 object-contain border rounded bg-white" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="descripcionEmpresa">Descripción (Opcional)</Label>
                    <Textarea
                      id="descripcionEmpresa"
                      placeholder="Descripción de la empresa..."
                      value={formData.descripcionEmpresa}
                      onChange={(e) => setFormData({ ...formData, descripcionEmpresa: e.target.value })}
                      disabled={submitting}
                    />
                  </div>
                  
                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                      {error}
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Button type="submit" disabled={submitting}>
                      {submitting ? 'Registrando...' : 'Registrar Empresa'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                      Cancelar
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Companies List */}
        <Card>
          <CardHeader>
            <CardTitle>Empresas Registradas ({empresas.length})</CardTitle>
            <CardDescription>
              Gestiona las empresas registradas en el sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {empresas.map((empresa) => (
                <div key={empresa._id} className="border rounded-lg p-4">
                  {editEmpresaId === empresa._id ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <Label>Email</Label>
                          <Input value={editData.email} onChange={(e) => setEditData({ ...editData, email: e.target.value })} />
                        </div>
                        <div>
                          <Label>Nombre de la Empresa</Label>
                          <Input value={editData.nombreEmpresa} onChange={(e) => setEditData({ ...editData, nombreEmpresa: e.target.value })} />
                        </div>
                      </div>
                      <div>
                        <Label>Descripción</Label>
                        <Textarea value={editData.descripcionEmpresa} onChange={(e) => setEditData({ ...editData, descripcionEmpresa: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Logo (imagen)</Label>
                        <Input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 1024 * 1024) { alert('La imagen es muy grande (máx 1MB).'); e.target.value=''; return; }
                            const reader = new FileReader();
                            reader.onload = () => setEditData((prev) => ({ ...prev, logoEmpresa: reader.result as string }));
                            reader.readAsDataURL(file);
                          }}
                        />
                        {editData.logoEmpresa && (
                          <img src={editData.logoEmpresa} alt="Logo" className="h-16 w-16 object-contain border rounded bg-white" />
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <Label>Nueva contraseña (opcional)</Label>
                          <Input type="password" value={editData.password} onChange={(e) => setEditData({ ...editData, password: e.target.value })} />
                        </div>
                        <div className="flex items-center gap-2 mt-6">
                          <input type="checkbox" checked={editData.activa} onChange={(e) => setEditData({ ...editData, activa: e.target.checked })} />
                          <Label>Activa</Label>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button onClick={saveEdit}>Guardar</Button>
                        <Button variant="outline" onClick={() => setEditEmpresaId(null)}>Cancelar</Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg">{empresa.nombreEmpresa}</h3>
                          <p className="text-gray-600">{empresa.email}</p>
                          {empresa.descripcionEmpresa && (
                            <p className="text-sm text-gray-500 mt-2">{empresa.descripcionEmpresa}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-2">
                            Registrada: {new Date(empresa.fechaCreacion).toLocaleDateString('es-ES')}
                          </p>
                        </div>
                        <div className="flex flex-col xs:flex-row flex-wrap gap-2 sm:justify-end">
                          <Button className="w-full sm:w-auto" variant="outline" size="sm" onClick={() => openEdit(empresa)}>
                            <Edit className="h-4 w-4 mr-1" /> Editar
                          </Button>
                          <Button
                            className="w-full sm:w-auto"
                            variant={empresa.activa ? "outline" : "default"}
                            size="sm"
                            onClick={() => toggleEmpresaStatus(empresa._id, !empresa.activa)}
                          >
                            {empresa.activa ? (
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
                            className="w-full sm:w-auto"
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteEmpresa(empresa._id)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" /> Eliminar
                          </Button>
                        </div>
                      </div>
                      <div className="mt-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          empresa.activa 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {empresa.activa ? 'Activa' : 'Inactiva'}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {empresas.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No hay empresas registradas aún
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Aplicaciones (Admin) */}
        <Card className="mt-8">
          <CardHeader className="flex md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
            <div>
              <CardTitle>Aplicaciones de Candidatos</CardTitle>
              <CardDescription>Total: {aplicaciones.length}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600 border-b">
                    <th className="py-2 pr-4">Candidato</th>
                    <th className="py-2 pr-4">Cédula</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Teléfono</th>
                    <th className="py-2 pr-4">Empresa</th>
                    <th className="py-2 pr-4">Entrevista</th>
                    <th className="py-2 pr-4">Fecha</th>
                    <th className="py-2 pr-4">CV</th>
                    <th className="py-2 pr-4">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {aplicaciones.map((a) => (
                    <tr key={a.id} className="border-b">
                      <td className="py-2 pr-4">{a.nombre} {a.apellido}</td>
                      <td className="py-2 pr-4">{a.cedula}</td>
                      <td className="py-2 pr-4">{a.email}</td>
                      <td className="py-2 pr-4">{a.telefono}</td>
                      <td className="py-2 pr-4">{a.empresaNombre}</td>
                      <td className="py-2 pr-4">{a.entrevistaTitulo}</td>
                      <td className="py-2 pr-4">{new Date(a.fechaAplicacion).toLocaleString('es-ES')}</td>
                      <td className="py-2 pr-4">
                        {a.hasCurriculum ? (
                          <span className="inline-flex items-center text-blue-600"><FileText className="h-4 w-4 mr-1"/> Disponible</span>
                        ) : '—'}
                      </td>
                      <td className="py-2 pr-4">
                        <a href={`/admin/aplicaciones/${a.id}`}>
                          <Button size="sm" variant="outline">Ver detalles</Button>
                        </a>
                      </td>
                    </tr>
                  ))}
                  {aplicaciones.length === 0 && (
                    <tr>
                      <td className="py-6 text-center text-gray-500" colSpan={9}>Aún no hay aplicaciones</td>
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

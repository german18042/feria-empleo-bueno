'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, LogIn, UserPlus, Building2, Users, Eye, EyeOff } from 'lucide-react';

type LoginMode = 'empresa' | 'candidato';

export default function LoginPage() {
  const [mode, setMode] = useState<LoginMode>('candidato');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Campos adicionales para registro
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [cedula, setCedula] = useState('');
  const [telefono, setTelefono] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Mostrar/ocultar contraseña
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validación de confirmación de contraseña en registro
      if (isRegistering && mode === 'candidato') {
        if (password !== confirmPassword) {
          setError('Las contraseñas no coinciden');
          setLoading(false);
          return;
        }
      }
      if (isRegistering && mode === 'candidato') {
        // Registro de candidato
        if (!nombre || !apellido || !cedula || !telefono) {
          setError('Todos los campos son requeridos para el registro');
          setLoading(false);
          return;
        }

        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ nombre, apellido, cedula, email, telefono, password }),
        });

        const data = await response.json();

        if (response.ok) {
          console.log('✅ Registration successful:', data);
          window.location.href = '/candidate';
        } else {
          console.log('❌ Registration failed:', data);
          setError(data.error || 'Error al registrarse');
        }
      } else {
        // Login normal
        const loginEndpoint = mode === 'candidato' ? '/api/auth/login-candidate' : '/api/auth/login';
        
        const response = await fetch(loginEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
          console.log('✅ Login response successful:', data);
          
          if (mode === 'candidato') {
            console.log('🔄 Redirecting to candidate portal...');
            window.location.href = '/candidate';
          } else {
            console.log('👤 User role:', data.user?.role);
            
            // Redirigir según el rol del usuario para empresas/admin
            if (data.user?.role === 'admin') {
              console.log('🔄 Redirecting to admin panel...');
              window.location.href = '/admin';
            } else if (data.user?.role === 'empresa') {
              console.log('🔄 Redirecting to empresa panel...');
              window.location.href = '/empresa';
            } else {
              console.log('❓ Unknown role:', data.user?.role);
              setError('Rol de usuario no reconocido');
            }
          }
        } else {
          console.log('❌ Login failed:', data);
          setError(data.error || 'Error al iniciar sesión');
        }
      }
    } catch (error) {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <Link href="/">
            <Button variant="outline" size="icon" className="mb-4">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isRegistering ? 'Registro' : 'Iniciar Sesión'}
          </h1>
          <p className="text-gray-600">
            {isRegistering ? 'Crea tu cuenta para aplicar a empleos' : 'Accede a tu cuenta para continuar'}
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          <Button
            variant={mode === 'candidato' ? 'default' : 'ghost'}
            size="sm"
            className="flex-1"
            onClick={() => {
              setMode('candidato');
              setError('');
            }}
            disabled={loading}
          >
            <Users className="h-4 w-4 mr-2" />
            Candidato
          </Button>
          <Button
            variant={mode === 'empresa' ? 'default' : 'ghost'}
            size="sm"
            className="flex-1"
            onClick={() => {
              setMode('empresa');
              setIsRegistering(false); // Solo login para empresas
              setError('');
            }}
            disabled={loading}
          >
            <Building2 className="h-4 w-4 mr-2" />
            Empresa
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center">
              {mode === 'candidato' ? 
                (isRegistering ? 'Registro de Candidato' : 'Login Candidato') :
                'Acceso Empresas/Admin'
              }
            </CardTitle>
            <CardDescription className="text-center">
              {mode === 'candidato' ? 
                (isRegistering ? 'Completa tus datos para crear tu cuenta' : 'Ingresa tus credenciales') :
                'Portal para empresas'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Campos de registro para candidatos */}
              {isRegistering && mode === 'candidato' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="nombre">Nombre</Label>
                      <Input
                        id="nombre"
                        type="text"
                        placeholder="Juan"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="apellido">Apellido</Label>
                      <Input
                        id="apellido"
                        type="text"
                        placeholder="Pérez"
                        value={apellido}
                        onChange={(e) => setApellido(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="cedula">Cédula de Identidad</Label>
                    <Input
                      id="cedula"
                      type="text"
                      placeholder="12345678"
                      value={cedula}
                      onChange={(e) => setCedula(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="telefono">Teléfono</Label>
                    <Input
                      id="telefono"
                      type="tel"
                      placeholder="+1234567890"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                </>
              )}

              {/* Campos comunes */}
              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {isRegistering && (
                  <p className="text-xs text-gray-500">Mínimo 6 caracteres</p>
                )}
              </div>

              {isRegistering && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Repite tu contraseña"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      disabled={loading}
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700"
                      aria-label={showConfirmPassword ? 'Ocultar confirmación' : 'Mostrar confirmación'}
                      disabled={loading}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>{isRegistering ? 'Registrando...' : 'Iniciando sesión...'}</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    {isRegistering ? <UserPlus className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                    <span>{isRegistering ? 'Registrarse' : 'Iniciar Sesión'}</span>
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Toggle registro/login para candidatos */}
        {mode === 'candidato' && (
          <div className="text-center text-sm text-gray-600">
            <p>
              {isRegistering ? (
                <>
                  ¿Ya tienes cuenta?{' '}
                  <button
                    onClick={() => {
                      setIsRegistering(false);
                      setError('');
                    }}
                    className="text-blue-600 hover:underline"
                    disabled={loading}
                  >
                    Inicia sesión
                  </button>
                </>
              ) : (
                <>
                  ¿No tienes cuenta?{' '}
                  <button
                    onClick={() => {
                      setIsRegistering(true);
                      setError('');
                    }}
                    className="text-blue-600 hover:underline"
                    disabled={loading}
                  >
                    Regístrate
                  </button>
                </>
              )}
            </p>
          </div>
        )}

       

        {/* Help Text */}
        <div className="text-center text-sm text-gray-600">
          <p>¿Solo buscas ver oportunidades? <Link href="/candidate" className="text-blue-600 hover:underline">Ver sin registrarte</Link></p>
        </div>
      </div>
    </div>
  );
}

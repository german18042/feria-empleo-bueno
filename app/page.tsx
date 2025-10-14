import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, FileText, Briefcase } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" suppressHydrationWarning>
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Feria de Empleo Digital
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Conectamos talento con oportunidades. Encuentra tu próximo empleo o descubre candidatos excepcionales para tu empresa.
          </p>
        </div>

        {/* Navigation Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="text-center">
              <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>Para Candidatos</CardTitle>
              <CardDescription>
                Aplica a entrevistas de trabajo y muestra tu talento
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/candidate">
                <Button className="w-full">
                  Buscar Empleos
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="text-center">
              <Building2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <CardTitle>Para Empresas</CardTitle>
              <CardDescription>
                Crea entrevistas y encuentra a los mejores candidatos
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/login">
                <Button variant="outline" className="w-full">
                  Portal Empresas
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="text-center">
              <FileText className="w-12 h-12 text-purple-600 mx-auto mb-4" />
              <CardTitle>Administración</CardTitle>
              <CardDescription>
                Gestiona empresas y supervisa el sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/login">
                <Button variant="secondary" className="w-full">
                  Panel Admin
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>


        {/* Features */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-center mb-8">
            ¿Por qué elegir nuestra plataforma?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <Briefcase className="w-8 h-8 text-blue-600 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Proceso Simplificado</h3>
              <p className="text-gray-600 text-sm">Aplicación rápida y sencilla con upload de documentos</p>
            </div>
            <div className="text-center">
              <Building2 className="w-8 h-8 text-green-600 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Empresas Verificadas</h3>
              <p className="text-gray-600 text-sm">Solo empresas registradas y verificadas por administradores</p>
            </div>
            <div className="text-center">
              <FileText className="w-8 h-8 text-purple-600 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Entrevistas Personalizadas</h3>
              <p className="text-gray-600 text-sm">Cada empresa puede crear sus propias preguntas de entrevista</p>
            </div>
            <div className="text-center">
              <Users className="w-8 h-8 text-orange-600 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Gestión Completa</h3>
              <p className="text-gray-600 text-sm">Panel completo para revisar aplicaciones y gestionar candidatos</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-600">
          <p>&copy; 2025 Feria de Empleo Digital. Conectando talento con oportunidades.</p>
        </div>
      </div>
    </div>
  );
}

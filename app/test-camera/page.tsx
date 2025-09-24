'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import CameraCapture from '@/components/CameraCapture';

export default function TestCameraPage() {
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const handleCapture = (imageBase64: string) => {
    setCapturedImage(imageBase64);
    setShowCamera(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="container mx-auto max-w-2xl">
        <div className="flex items-center space-x-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Prueba de Cámara
          </h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Test de Funcionalidad de Cámara</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {!showCamera && !capturedImage && (
              <div className="text-center">
                <p className="text-gray-600 mb-4">
                  Esta página es para probar la funcionalidad de cámara antes de aplicar a un empleo.
                </p>
                <Button onClick={() => setShowCamera(true)}>
                  Probar Cámara
                </Button>
              </div>
            )}

            {showCamera && (
              <CameraCapture
                onCapture={handleCapture}
                onCancel={() => setShowCamera(false)}
              />
            )}

            {capturedImage && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-600">
                  ✅ ¡Foto capturada exitosamente!
                </h3>
                <div className="max-w-md mx-auto">
                  <img 
                    src={capturedImage} 
                    alt="Foto capturada" 
                    className="w-full h-auto rounded-lg border shadow-sm"
                  />
                </div>
                <div className="text-center space-x-2">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setCapturedImage(null);
                      setShowCamera(true);
                    }}
                  >
                    Tomar Otra
                  </Button>
                  <Button 
                    onClick={() => {
                      setCapturedImage(null);
                    }}
                  >
                    Listo
                  </Button>
                </div>
                <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded">
                  <p><strong>Información técnica:</strong></p>
                  <p>Tamaño: {(capturedImage.length / 1024).toFixed(2)} KB</p>
                  <p>Formato: {capturedImage.substring(5, capturedImage.indexOf(';'))}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>
            Si la cámara funciona aquí, también funcionará en las aplicaciones de empleo.
          </p>
        </div>
      </div>
    </div>
  );
}




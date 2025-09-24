'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, X, RotateCw, Check } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (imageBase64: string) => void;
  onCancel: () => void;
}

export default function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setError('');
      console.log('📷 Intentando acceder a la cámara...');

      // Verificar si getUserMedia está disponible
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('La cámara no está disponible en este navegador');
      }

      // Intentar primero con cámara trasera (ideal para documentos)
      let stream;
      try {
        console.log('📷 Intentando cámara trasera...');
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: { exact: 'environment' }
          }
        });
      } catch (backCameraError) {
        console.log('📷 Cámara trasera no disponible, intentando cámara frontal...');
        // Fallback a cámara frontal
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          }
        });
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        // Esperar a que el video esté listo
        videoRef.current.onloadedmetadata = () => {
          console.log('📷 Video stream listo');
          setIsStreaming(true);
        };
      }
    } catch (err) {
      console.error('❌ Error accessing camera:', err);
      
      let errorMessage = 'No se pudo acceder a la cámara.';
      
      // Detectar si es problema de HTTPS
      const isHttpNotLocalhost = location.protocol === 'http:' && !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1');
      
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          if (isHttpNotLocalhost) {
            errorMessage = '🔒 HTTPS requerido: Los navegadores móviles requieren HTTPS para cámara. Usa localhost o configura HTTPS.';
          } else {
            errorMessage = 'Permisos de cámara denegados. Por favor permite el acceso a la cámara.';
          }
        } else if (err.name === 'NotFoundError') {
          errorMessage = 'No se encontró ninguna cámara en el dispositivo.';
        } else if (err.name === 'NotSupportedError') {
          if (isHttpNotLocalhost) {
            errorMessage = '🔒 Protocolo no soportado: Necesitas HTTPS para acceder a la cámara desde esta IP.';
          } else {
            errorMessage = 'La cámara no es compatible con este navegador.';
          }
        } else if (err.name === 'NotReadableError') {
          errorMessage = 'La cámara está siendo usada por otra aplicación.';
        }
      } else if (isHttpNotLocalhost) {
        errorMessage = '🔒 HTTPS requerido: Para usar la cámara desde tu móvil, necesitas acceder vía HTTPS o usar localhost.';
      }
      
      setError(errorMessage);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    // Configurar el canvas con las dimensiones del video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Dibujar la imagen del video en el canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convertir a base64
    const imageBase64 = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(imageBase64);
    stopCamera();
  }, [stopCamera]);

  const retakePhoto = useCallback(() => {
    setCapturedImage(null);
    startCamera();
  }, [startCamera]);

  const confirmPhoto = useCallback(() => {
    if (capturedImage) {
      onCapture(capturedImage);
    }
  }, [capturedImage, onCapture]);

  const handleCancel = useCallback(() => {
    stopCamera();
    onCancel();
  }, [stopCamera, onCancel]);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Tomar foto de la cédula</h3>
            <Button variant="outline" size="sm" onClick={handleCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <div className="relative bg-gray-100 rounded-lg overflow-hidden">
            {!isStreaming && !capturedImage && (
              <div className="aspect-video flex items-center justify-center">
                <div className="text-center space-y-4">
                  <Camera className="h-16 w-16 text-gray-400 mx-auto" />
                  <div>
                    <p className="text-gray-600 mb-4">
                      Toma una foto clara de tu cédula de identidad
                    </p>
                    <div className="space-y-2">
                      <Button onClick={startCamera} className="w-full">
                        <Camera className="h-4 w-4 mr-2" />
                        Iniciar Cámara
                      </Button>
                      <p className="text-xs text-gray-500">o</p>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              const result = event.target?.result as string;
                              setCapturedImage(result);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                        id="fileInput"
                      />
                      <Button 
                        variant="outline" 
                        onClick={() => document.getElementById('fileInput')?.click()}
                        className="w-full"
                      >
                        📁 Subir desde Galería
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isStreaming && (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-video object-cover"
                />
                <div className="absolute inset-0 border-2 border-dashed border-white/50 m-4 rounded-lg flex items-center justify-center">
                  <div className="text-white text-center bg-black/50 px-3 py-1 rounded">
                    <p className="text-sm">Centra la cédula en este marco</p>
                  </div>
                </div>
              </div>
            )}

            {capturedImage && (
              <div className="relative">
                <img
                  src={capturedImage}
                  alt="Foto capturada"
                  className="w-full aspect-video object-cover"
                />
              </div>
            )}

            {/* Canvas oculto para la captura */}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="flex gap-2 justify-center">
            {isStreaming && (
              <>
                <Button variant="outline" onClick={handleCancel}>
                  Cancelar
                </Button>
                <Button onClick={capturePhoto}>
                  <Camera className="h-4 w-4 mr-2" />
                  Tomar Foto
                </Button>
              </>
            )}

            {capturedImage && (
              <>
                <Button variant="outline" onClick={retakePhoto}>
                  <RotateCw className="h-4 w-4 mr-2" />
                  Tomar Otra
                </Button>
                <Button onClick={confirmPhoto}>
                  <Check className="h-4 w-4 mr-2" />
                  Usar Esta Foto
                </Button>
              </>
            )}
          </div>

          <div className="text-xs text-gray-500 text-center space-y-1">
            <p><strong>💡 Consejos para una buena foto:</strong></p>
            <p>• Asegúrate de que la cédula esté bien iluminada</p>
            <p>• La foto debe mostrar toda la cédula claramente</p>
            <p>• Evita reflejos y sombras</p>
            <p>• Mantén la cédula plana y estable</p>
            {error && (
              <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-yellow-800">
                <p><strong>⚠️ Problemas con la cámara:</strong></p>
                <p>• Permite el acceso a la cámara cuando se solicite</p>
                <p>• Si usas HTTPS, asegúrate de tener conexión estable</p>
                <p>• Usa "Subir desde Galería" como alternativa</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

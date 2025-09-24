'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Camera, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function CameraDebugPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [hasCamera, setHasCamera] = useState<boolean | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const addLog = (message: string) => {
    console.log(message);
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const checkCameraSupport = async () => {
    addLog('🔍 Verificando soporte de cámara...');
    
    // Verificar si getUserMedia está disponible
    if (!navigator.mediaDevices) {
      addLog('❌ navigator.mediaDevices no está disponible');
      setHasCamera(false);
      return;
    }
    
    if (!navigator.mediaDevices.getUserMedia) {
      addLog('❌ getUserMedia no está disponible');
      setHasCamera(false);
      return;
    }
    
    addLog('✅ getUserMedia está disponible');
    setHasCamera(true);
    
    // Verificar dispositivos disponibles
    try {
      const deviceList = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = deviceList.filter(device => device.kind === 'videoinput');
      setDevices(videoDevices);
      addLog(`📷 Cámaras encontradas: ${videoDevices.length}`);
      videoDevices.forEach((device, index) => {
        addLog(`  - Cámara ${index + 1}: ${device.label || 'Sin nombre'}`);
      });
    } catch (error) {
      addLog(`❌ Error al enumerar dispositivos: ${error}`);
    }
  };

  const requestPermissions = async () => {
    addLog('🔐 Solicitando permisos de cámara...');
    
    try {
      const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
      addLog(`📋 Estado de permisos actual: ${result.state}`);
      
      if (result.state === 'granted') {
        setHasPermission(true);
        addLog('✅ Permisos concedidos');
      } else if (result.state === 'denied') {
        setHasPermission(false);
        addLog('❌ Permisos denegados');
      } else {
        addLog('⏳ Permisos pendientes');
      }
    } catch (error) {
      addLog(`⚠️ No se pudo verificar permisos: ${error}`);
    }
  };

  const testCameraAccess = async (facingMode: 'user' | 'environment') => {
    addLog(`📷 Probando cámara con facingMode: ${facingMode}`);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: facingMode
        }
      });
      
      addLog(`✅ Stream obtenido exitosamente (${facingMode})`);
      addLog(`📊 Video tracks: ${stream.getVideoTracks().length}`);
      
      const track = stream.getVideoTracks()[0];
      if (track) {
        const settings = track.getSettings();
        addLog(`📱 Resolución: ${settings.width}x${settings.height}`);
        addLog(`🎯 Facing mode: ${settings.facingMode}`);
      }
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
        setHasPermission(true);
        addLog('🎬 Video iniciado');
      }
      
    } catch (error: any) {
      addLog(`❌ Error al acceder a cámara (${facingMode}): ${error.name} - ${error.message}`);
      setHasPermission(false);
    }
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setIsStreaming(false);
      addLog('⏹️ Stream detenido');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) return;
    
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    
    context.drawImage(videoRef.current, 0, 0);
    
    const dataURL = canvas.toDataURL('image/jpeg', 0.8);
    addLog(`📸 Foto capturada: ${(dataURL.length / 1024).toFixed(2)} KB`);
    
    // Mostrar la imagen capturada
    const img = document.createElement('img');
    img.src = dataURL;
    img.style.maxWidth = '300px';
    img.style.border = '2px solid green';
    img.style.borderRadius = '8px';
    img.style.marginTop = '10px';
    
    const container = document.getElementById('capturedImages');
    if (container) {
      container.appendChild(img);
    }
  };

  useEffect(() => {
    checkCameraSupport();
    requestPermissions();
  }, []);

  const getStatusIcon = (status: boolean | null) => {
    if (status === true) return <CheckCircle className="h-5 w-5 text-green-600" />;
    if (status === false) return <XCircle className="h-5 w-5 text-red-600" />;
    return <AlertCircle className="h-5 w-5 text-yellow-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center space-x-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Diagnóstico de Cámara
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Estado del Sistema */}
          <Card>
            <CardHeader>
              <CardTitle>Estado del Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                {getStatusIcon(hasCamera)}
                <span>Soporte de cámara</span>
              </div>
              
              <div className="flex items-center space-x-2">
                {getStatusIcon(hasPermission)}
                <span>Permisos de cámara</span>
              </div>
              
              <div className="flex items-center space-x-2">
                {getStatusIcon(isStreaming)}
                <span>Stream activo</span>
              </div>

              <div className="pt-4">
                <h4 className="font-semibold mb-2">Información del navegador:</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>User Agent: {navigator.userAgent.substring(0, 50)}...</p>
                  <p>HTTPS: {location.protocol === 'https:' ? '✅ Sí' : '❌ No'}</p>
                  <p>URL: {location.href}</p>
                </div>
              </div>

              <div className="pt-4">
                <h4 className="font-semibold mb-2">Dispositivos encontrados:</h4>
                {devices.length > 0 ? (
                  <ul className="text-sm text-gray-600">
                    {devices.map((device, index) => (
                      <li key={device.deviceId}>
                        {index + 1}. {device.label || `Cámara ${index + 1}`}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">Ningún dispositivo detectado</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Controles de Prueba */}
          <Card>
            <CardHeader>
              <CardTitle>Controles de Prueba</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Button 
                  onClick={() => testCameraAccess('environment')}
                  disabled={!hasCamera || isStreaming}
                  className="w-full"
                >
                  📷 Probar Cámara Trasera
                </Button>
                
                <Button 
                  onClick={() => testCameraAccess('user')}
                  disabled={!hasCamera || isStreaming}
                  variant="outline"
                  className="w-full"
                >
                  🤳 Probar Cámara Frontal
                </Button>
                
                <Button 
                  onClick={capturePhoto}
                  disabled={!isStreaming}
                  variant="secondary"
                  className="w-full"
                >
                  📸 Capturar Foto
                </Button>
                
                <Button 
                  onClick={stopStream}
                  disabled={!isStreaming}
                  variant="destructive"
                  className="w-full"
                >
                  ⏹️ Detener Cámara
                </Button>
              </div>

              {/* Video Preview */}
              <div className="relative bg-gray-200 rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-video object-cover"
                  style={{ display: isStreaming ? 'block' : 'none' }}
                />
                {!isStreaming && (
                  <div className="aspect-video flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <Camera className="h-16 w-16 mx-auto mb-2" />
                      <p>Vista previa de cámara</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Captured Images */}
              <div>
                <h4 className="font-semibold mb-2">Fotos capturadas:</h4>
                <div id="capturedImages" className="space-y-2"></div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Logs */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Logs de Diagnóstico</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs max-h-96 overflow-y-auto">
              {logs.map((log, index) => (
                <div key={index}>{log}</div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Instrucciones */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>💡 Soluciones Comunes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="font-semibold text-yellow-800">⚠️ Si no funciona la cámara:</p>
              <ul className="text-sm text-yellow-700 mt-2 space-y-1">
                <li>• Asegúrate de permitir el acceso cuando el navegador lo solicite</li>
                <li>• Verifica que ninguna otra aplicación esté usando la cámara</li>
                <li>• Intenta recargar la página y volver a dar permisos</li>
                <li>• En móviles, usa el navegador (no apps embebidas)</li>
              </ul>
            </div>
            
            <div className="p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="font-semibold text-blue-800">🔒 Para HTTPS (requerido en muchos navegadores):</p>
              <ul className="text-sm text-blue-700 mt-2 space-y-1">
                <li>• En desarrollo: algunos navegadores permiten localhost</li>
                <li>• Para acceso remoto: necesitas configurar HTTPS</li>
                <li>• Como alternativa, usa "Subir desde Galería"</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}




const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const certsDir = path.join(__dirname, '../certificates');

// Crear directorio si no existe
if (!fs.existsSync(certsDir)) {
  fs.mkdirSync(certsDir, { recursive: true });
}

console.log('📜 Generando certificados SSL para desarrollo...');

try {
  // Generar certificado auto-firmado
  execSync(`openssl req -x509 -newkey rsa:4096 -keyout ${certsDir}/key.pem -out ${certsDir}/cert.pem -days 365 -nodes -subj "/C=CO/ST=State/L=City/O=Organization/CN=localhost"`, {
    stdio: 'inherit'
  });
  
  console.log('✅ Certificados generados exitosamente');
  console.log('📁 Ubicación:', certsDir);
  console.log('🔐 Archivos: key.pem, cert.pem');
  console.log('');
  console.log('💡 Para usar HTTPS en desarrollo:');
  console.log('   npm run dev:https');
  console.log('');
  console.log('⚠️  Nota: Los navegadores mostrarán advertencia de certificado no válido');
  console.log('   Haz clic en "Avanzado" > "Continuar al sitio"');
  
} catch (error) {
  console.error('❌ Error generando certificados:', error.message);
  console.log('');
  console.log('💡 Alternativas:');
  console.log('   1. Instala OpenSSL si no lo tienes');
  console.log('   2. Usa mkcert para certificados más fáciles');
  console.log('   3. Accede desde localhost en lugar de IP de red');
}




/** @type {import('next').NextConfig} */
const nextConfig = {
  // Permitir acceso desde IPs de red para desarrollo
  experimental: {
    allowedDevOrigins: ['192.168.0.141:3001']
  }
}

module.exports = nextConfig




/** @type {import('next').NextConfig} */
const nextConfig = {
  // Nota: 'allowedDevOrigins' ya no es una opción válida en experimental.
  // Si necesitas CORS/host en dev, configúralo vía proxy o middleware.
  eslint: {
    // Permite que el build continúe aunque existan errores de ESLint
    ignoreDuringBuilds: true,
  },
}

module.exports = nextConfig




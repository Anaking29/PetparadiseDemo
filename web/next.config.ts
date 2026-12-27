import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // Orígenes de fotos permitidos. Cuando tengamos las fotos oficiales de los
    // distribuidores (o un servicio propio de imágenes), se agregan acá.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "images.openpetfoodfacts.org", pathname: "/images/products/**" },
    ],
  },
  // Donde estaba la cuenta de prueba. Los puntos ahora se ven con el DNI, sin cuenta.
  async redirects() {
    return [{ source: "/cuenta", destination: "/puntos", permanent: false }];
  },
  async headers() {
    // En la compu, nada: una foto cambiada se ve al recargar.
    if (process.env.NODE_ENV !== "production") return [];
    // Las fotos de productos se sirven directo de public/productos (ver ProductPhoto). El navegador las guarda
    // una hora, así no las vuelve a pedir en cada página.
    const photos = { source: "/productos/:foto*", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] };
    const security = {
      source: "/:path*",
      headers: [
        // Que otra página no pueda mostrar esta adentro de un recuadro, para engañar a los clientes.
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        // Que el navegador no abra un archivo como si fuera de otro tipo.
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        // Permisos que la página no usa.
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    };
    if (process.env.VERCEL) return [security, photos];
    // Las páginas se piden siempre al servidor, que las arma de nuevo cuando cambia la planilla. En Vercel no hace
    // falta, porque también vence las copias de su red. La de Hostinger no se entera, y como Next.js permite guardar
    // las páginas un día, podría seguir mostrando un precio viejo.
    const pages = {
      source: "/((?!_next/|api/|fotos/|productos/).*)",
      headers: [{ key: "Cache-Control", value: "private, no-cache" }],
    };
    return [security, photos, pages];
  },
  // Tailwind se conecta en postcss.config.mjs, no acá: así los estilos salen igual con Turbopack y con webpack.
};

export default nextConfig;

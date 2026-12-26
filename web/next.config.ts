import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
  // Las fotos de productos se sirven directo de public/productos (ver ProductPhoto). El navegador las guarda
  // una hora, así no las vuelve a pedir en cada página. En la compu no: una foto cambiada se ve al recargar.
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [{ source: "/productos/:foto*", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] }];
  },
  // Tailwind se conecta en postcss.config.mjs, no acá: así los estilos salen igual con Turbopack y con webpack.
};

export default nextConfig;

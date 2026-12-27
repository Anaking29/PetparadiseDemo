import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { Suspense } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { KeepUpToDate } from "@/components/layout/KeepUpToDate";
import { StoreProvider } from "@/components/layout/StoreProvider";
import { AnnouncementBar, DemoBar } from "@/components/layout/TopBars";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { getDataVersion, getStore } from "@/lib/catalog";
import { callToAction, openGraph, storeTagline } from "@/lib/seo";
import "./globals.css";

const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const store = await getStore();
  const version = await getDataVersion();
  const tagline = storeTagline(store);
  return {
    metadataBase: new URL(store.website),
    title: {
      default: `${store.name} | ${tagline}`,
      template: `%s | ${store.name}`,
    },
    description: `${tagline}: alimentos, snacks y accesorios para perros, gatos y otras mascotas. ${callToAction(store)}`,
    // La dirección de cada página en store.website, sin lo que se le agrega al final: es la que muestra Google.
    alternates: { canonical: "./" },
    openGraph: openGraph(store),
    // Con qué versión de la planilla se armó cada página: la lee KeepUpToDate.
    other: version ? { planilla: version } : undefined,
  };
}

/** El color de la barra del navegador en el celu: el del encabezado (brand-600). */
export const viewport: Viewport = { themeColor: "#12837a" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const store = await getStore();
  const version = await getDataVersion();
  return (
    <html lang="es-AR" data-scroll-behavior="smooth" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <StoreProvider store={store}>
          {store.demoMode && <DemoBar />}
          <AnnouncementBar />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppButton />
          {store.onlineShop && <CartDrawer />}
        </StoreProvider>
        {version && (
          <Suspense>
            <KeepUpToDate layoutVersion={version} />
          </Suspense>
        )}
      </body>
    </html>
  );
}

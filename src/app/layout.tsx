import type { Metadata } from "next";
import { Archivo_Black, Inter } from "next/font/google";
import "./globals.css";

const archivoBlack = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// TODO: reemplazar por el dominio real cuando se compre (hoy corre en *.vercel.app)
const SITE_URL = "https://woosh-agencia.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Woosh! Agencia — Marketing y producción audiovisual en Oberá, Misiones",
    template: "%s | Woosh! Agencia",
  },
  description:
    "Agencia de marketing y producción audiovisual en Oberá, Misiones. Video, fotografía, redes sociales y branding para pymes del NEA que quieren verse tan bien como los que venden 10 veces más. ER 24.32%, líder del mercado local.",
  keywords: [
    "agencia de marketing Oberá",
    "agencia de marketing Misiones",
    "producción audiovisual Misiones",
    "community manager Oberá",
    "diseño gráfico Oberá",
    "marketing digital NEA",
    "video comercial Misiones",
    "fotografía comercial Oberá",
  ],
  authors: [{ name: "Woosh! Agencia" }],
  creator: "Woosh! Agencia",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: SITE_URL,
    siteName: "Woosh! Agencia",
    title: "Woosh! Agencia — Marketing y producción audiovisual en Oberá, Misiones",
    description:
      "Producción real, no plantillas. Video, foto, redes y branding para pymes del NEA. ER 24.32%, líder del mercado local en Misiones.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Woosh! Agencia — Oberá, Misiones",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Woosh! Agencia — Marketing y producción audiovisual en Oberá, Misiones",
    description:
      "Producción real, no plantillas. Video, foto, redes y branding para pymes del NEA.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
  },
};

// Datos estructurados JSON-LD — le dice a Google explícitamente qué es esto:
// un negocio local, dónde queda, qué hace y cómo contactarlo.
// Esto es lo que habilita aparecer en el "pack local" / Google Maps para
// búsquedas tipo "agencia de marketing en Oberá".
const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "MarketingAgency",
  name: "Woosh! Agencia",
  alternateName: "Studio Woosh",
  description:
    "Agencia de marketing y producción audiovisual en Oberá, Misiones. Video, fotografía, redes sociales y branding para pymes del NEA.",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/og-image.png`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Oberá",
    addressRegion: "Misiones",
    addressCountry: "AR",
  },
  areaServed: [
    { "@type": "City", name: "Oberá" },
    { "@type": "State", name: "Misiones" },
    { "@type": "AdministrativeArea", name: "NEA" },
  ],
  sameAs: ["https://www.instagram.com/studio.woosh"],
  founders: [
    { "@type": "Person", name: "Rodrigo Fischer" },
    { "@type": "Person", name: "Micaela Areso" },
  ],
  priceRange: "$$",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR">
      <head>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
      </head>
      <body className={`${archivoBlack.variable} ${inter.variable}`}>{children}</body>
    </html>
  );
}

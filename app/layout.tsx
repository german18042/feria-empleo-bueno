import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import HydrationGuard from "@/components/HydrationGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Feria de Empleo Digital",
  description: "Plataforma para conectar empresas con candidatos a través de entrevistas digitales",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <Script id="strip-bis-skin-checked" strategy="beforeInteractive">
          {`
            try {
              document.querySelectorAll('[bis_skin_checked]').forEach(el => {
                el.removeAttribute('bis_skin_checked');
              });
            } catch {}
          `}
        </Script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        <HydrationGuard>
          {children}
        </HydrationGuard>
      </body>
    </html>
  );
}

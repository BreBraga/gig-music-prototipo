import type { Metadata } from "next";
import { Archivo, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/chrome/shell";
import { SCRIPT_DO_TEMA } from "@/components/chrome/tema";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GigMusic — plataforma de gestão",
  description:
    "Protótipo navegável da plataforma de gestão da escola GigMusic. Dados fictícios.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        {/* Aplica o tema salvo antes da primeira pintura. Sem isso, quem
            escolheu o claro veria um lampejo escuro a cada carregamento. */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DO_TEMA }} />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}

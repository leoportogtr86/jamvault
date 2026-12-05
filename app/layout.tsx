import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Jamvault — Backing tracks para guitarra",
  description: "Centenas de backing tracks organizadas por estilo, tonalidade e andamento para você praticar guitarra.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "Jamvault — O som certo. Na hora certa.",
    description: "Backing tracks selecionadas para praticar, improvisar e evoluir.",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jamvault — O som certo. Na hora certa.",
    description: "Backing tracks selecionadas para praticar, improvisar e evoluir.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}

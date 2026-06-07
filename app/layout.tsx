import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/lib/auth";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "RaveRadar — Entdecke die besten Raves",
    template: "%s | RaveRadar",
  },
  description: "Kuratierte Insider-Raves, Festivals & elektronische Musik Events. Tickets sichern, Saison planen, Szene erleben.",
  keywords: ["rave", "techno", "festival", "tickets", "elektronische musik", "underground"],
  openGraph: {
    type: "website",
    locale: "de_AT",
    siteName: "RaveRadar",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="de" className={`${geist.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#080808] text-white antialiased">
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getLocaleFromCookies, getTranslations, getActiveLanguages } from "@/lib/i18n";
import { TranslationProvider } from "@/contexts/TranslationContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MVP E-Commerce",
  description: "MVP E-Commerce System",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocaleFromCookies();
  const translations = await getTranslations(locale);
  const languages = await getActiveLanguages();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <TranslationProvider
          initialLocale={locale}
          initialTranslations={translations}
          languages={languages}
        >
          {children}
        </TranslationProvider>
      </body>
    </html>
  );
}

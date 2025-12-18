import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { Toaster } from 'sonner';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import PageTransition from '@/components/Layout/PageTransition';
import { InstallPromptObserver } from '@/components/PWA/InstallPromptObserver';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: '%s | Atmosphere Weather',
    default: 'Atmosphere Weather',
  },
  description: "Experience weather in 3D. Real-time forecasts, immersive visuals, and detailed metrics.",
  applicationName: 'Atmosphere Weather',
  authors: [{ name: 'Antigravity Team' }],
  keywords: ['weather', '3d', 'forecast', 'immersive', 'react', 'threejs'],
  manifest: "/manifest.json",
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  openGraph: {
    title: 'Atmosphere Weather',
    description: 'Experience weather in 3D. Real-time forecasts, immersive visuals, and detailed metrics.',
    url: 'https://atmosphere-weather.vercel.app',
    siteName: 'Atmosphere Weather',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Atmosphere Weather Dashboard',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atmosphere Weather',
    description: 'Experience weather in 3D. Real-time forecasts, immersive visuals, and detailed metrics.',
    images: ['/og-image.jpg'],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#000000",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased overflow-hidden`}
      >
        <NextIntlClientProvider messages={messages} locale={locale}>
           <InstallPromptObserver />
           <PageTransition>
             {children}
           </PageTransition>
           <Toaster position="top-center" richColors />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

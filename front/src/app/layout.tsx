import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ToastRegion } from '@/components/layout/toast-region';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'gymflow',
  description: 'Gestão de academias: planos, treinos, aulas e frequência.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <ToastRegion />
      </body>
    </html>
  );
}

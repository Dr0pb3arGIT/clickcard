import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClickCard',
  description: 'Create branded social preview links that track clicks and redirect to your destination.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Header />
        <main className="mx-auto min-h-[calc(100vh-145px)] max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} ClickCard. Built for MVP validation.</p>
            <div className="flex gap-4">
              <Link href="/privacy" className="hover:text-brand-700">Privacy</Link>
              <Link href="/terms" className="hover:text-brand-700">Terms</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

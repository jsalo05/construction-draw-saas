import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Alger Heights Kids Corner',
  description: 'A safe, fun community hub for Alger Heights families and kids.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-amber-50">{children}</body>
    </html>
  );
}

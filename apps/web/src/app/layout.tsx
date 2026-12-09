import type { Metadata } from 'next';
import { ReactNode } from 'react';
import { ApolloWrapper } from '@/components/ApolloWrapper';
import { AuthProvider } from '@/components/AuthProvider';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'CraftLoom — Curated Handcrafted Marketplace',
  description:
    'Discover authentic, small-batch ceramics, textiles, woodwork, and handmade objects directly from independent artisans.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <ApolloWrapper>
          <AuthProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </AuthProvider>
        </ApolloWrapper>
      </body>
    </html>
  );
}

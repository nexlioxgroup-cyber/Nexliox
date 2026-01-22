import '../globals.css';
import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: {
    template: '%s | Nexliox Super App',
    default: 'Nexliox Super App',
  },
  description: 'Next-generation platform for seamless experiences',
  keywords: ['Nexliox', 'Super App', 'Platform'],
  authors: [{ name: 'Nexliox Team' }],
  creator: 'Nexliox',
  publisher: 'Nexliox',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background antialiased">
        {children}
      </body>
    </html>
  );
}
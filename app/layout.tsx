import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VIDAI — AI Video Editor',
  description: 'Transform raw footage into polished videos with AI',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sora antialiased" style={{ background: '#050508' }}>
        {children}
      </body>
    </html>
  );
}

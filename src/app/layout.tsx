import type { Metadata, Viewport } from 'next';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import MobileNav from '@/components/layout/MobileNav';

export const metadata: Metadata = {
  title: 'Watch Later — YouTube Dashboard',
  description: 'Your smart YouTube knowledge dashboard.',
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background text-foreground font-sans">
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex flex-col flex-1 overflow-hidden md:ml-[var(--sidebar-width)]">
            <TopBar />
            <main className="flex-1 overflow-y-auto pt-[calc(var(--topbar-height)+8px)] px-5 pb-24 md:px-8 md:pb-8">
              <div className="max-w-[1136px] mx-auto">
                {children}
              </div>
            </main>
          </div>
        </div>
        <MobileNav />
      </body>
    </html>
  );
}

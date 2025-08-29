import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';
import { WorshipFlowProvider } from '@/context/worship-flow-context';

export const metadata: Metadata = {
  title: 'WorshipFlow',
  description: 'Aplikasi untuk membantu persiapan slide EasyWorship',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <WorshipFlowProvider>
          <div className="md:max-w-2xl md:mx-auto md:border-x md:border-border min-h-screen">
            {children}
          </div>
        </WorshipFlowProvider>
        <Toaster />
      </body>
    </html>
  );
}

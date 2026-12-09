import './globals.css';
import { ToastProvider } from '@/components/ui/toast';

export const metadata = {
  title: 'EventCraft — Event Management & Registration Platform',
  description:
    'Create events, build custom landing pages without code, and manage registrations effortlessly.',
  icons: {
    icon: '/logo.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#FAFAF9] text-[#0F172A] antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

import { JetBrains_Mono, Poppins } from 'next/font/google';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { ToastProvider } from '@/components/ui/Toast';
import VisionFilters from '@/components/ui/VisionFilters';
import './globals.css';

const sans = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-sans', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata = {
  title: {
    default: 'Palette OS — One platform. Every color outcome.',
    template: '%s · Palette OS',
  },
  description:
    'Build a color palette and see it on real website and dashboard interfaces. Contrast checks, font pairings and one-click token export.',
  openGraph: {
    title: 'Palette OS — One platform. Every color outcome.',
    description: 'Coolors makes palettes. Palette OS shows whether they work in real interfaces.',
    type: 'website',
  },
};

export const viewport = {
  themeColor: '#f4f4f6',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} data-scroll-behavior="smooth">
      <body>
        <VisionFilters />
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

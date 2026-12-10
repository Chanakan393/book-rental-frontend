import type { Metadata } from 'next';
import { Fraunces, JetBrains_Mono, Noto_Sans_Thai } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-thai',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-fraunces',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BookRental — ร้านเช่าหนังสือออนไลน์',
  description: 'ค้นหาและเช่าหนังสือเล่มโปรดของคุณได้ง่ายๆ พร้อมจัดส่งถึงบ้าน',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${notoSansThai.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#FAF7F2] text-[#1C1917] antialiased flex flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-[#E7E0D5] bg-[#FAF7F2] py-8 px-6 mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#78716C]">
            <p className="font-serif text-sm font-semibold text-[#1C1917]">BookRental</p>
            <p>ร้านเช่าหนังสือออนไลน์ — อ่านได้มากกว่าในราคาที่เข้าถึงได้</p>
          </div>
        </footer>
      </body>
    </html>
  );
}

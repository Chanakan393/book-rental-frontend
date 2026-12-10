import type { Metadata } from 'next';
import Link from 'next/link';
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
  title: 'BookRental — The Reading Corner ร้านเช่าหนังสือออนไลน์',
  description: 'ค้นหาและเช่าหนังสือเล่มโปรดของคุณได้ง่ายๆ เลือกเช่า 3, 5 หรือ 7 วัน พร้อมจัดส่งถึงบ้าน',
};

/**
 * โครงสร้างหลักของทุกหน้า (Root Layout) พื้นหลังสีขาว #FFFFFF พร้อม Navbar และ Footer
 */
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
      <body className="min-h-screen bg-[#FFFFFF] text-[#171717] antialiased flex flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>

        {/* Footer แบบ Editorial เรียบสะอาด */}
        <footer className="border-t border-[#EAEAEA] bg-[#FFFFFF] mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-serif text-lg font-semibold text-[#171717]">BookRental</p>
              <p className="mt-2 text-xs text-[#777777] leading-relaxed">
                ร้านเช่าหนังสือออนไลน์สไตล์ The Reading Corner คัดสรรหนังสือคุณภาพให้อ่านได้มากกว่าในราคาที่เข้าถึงได้
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-3">
                เมนูหลัก
              </h3>
              <ul className="space-y-2 text-xs text-[#777777]">
                <li>
                  <Link href="/" className="hover:text-[#171717] transition-colors">
                    หน้าแรก
                  </Link>
                </li>
                <li>
                  <Link href="/books" className="hover:text-[#171717] transition-colors">
                    หนังสือทั้งหมด
                  </Link>
                </li>
                <li>
                  <Link href="/favorites" className="hover:text-[#171717] transition-colors">
                    รายการโปรด
                  </Link>
                </li>
                <li>
                  <Link href="/history" className="hover:text-[#171717] transition-colors">
                    ประวัติการเช่า
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-3">
                วิธีการเช่าหนังสือ
              </h3>
              <ul className="space-y-2 text-xs text-[#777777]">
                <li>1. เลือกหนังสือและระยะเวลา 3 / 5 / 7 วัน</li>
                <li>2. ชำระเงินผ่านพร้อมเพย์และแนบสลิป</li>
                <li>3. รับหนังสือและส่งคืนภายในกำหนด</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-3">
                ติดต่อเรา
              </h3>
              <ul className="space-y-2 text-xs text-[#777777]">
                <li>PromptPay: 081-234-5678</li>
                <li>Email: hello@bookrental.shop</li>
                <li>เปิดบริการทุกวัน 09:00 – 21:00 น.</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#EAEAEA] py-5 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#777777]">
              <p>© {new Date().getFullYear()} BookRental — The Reading Corner</p>
              <p>เงื่อนไขการเช่าและนโยบายความเป็นส่วนตัว</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

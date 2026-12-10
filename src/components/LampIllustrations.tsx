import React from 'react';

interface LampProps {
  className?: string;
}

/**
 * 1. โคมไฟตั้งโต๊ะ (Desk Lamp) — สีส้มอบอุ่น #E77B3E สำหรับหมวดนิยายและวรรณกรรม
 */
export function DeskLampIllustration({ className = 'w-14 h-14' }: LampProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="6" fill="#E77B3E" />
      <polygon points="36,30 56,30 68,66 24,66" fill="#FFFFFF" fillOpacity="0.22" />
      <path d="M26 62H46" stroke="#171717" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M36 62V46L26 34L42 22" stroke="#171717" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M37 19L53 27L47 35L32 27L37 19Z" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 2. โคมไฟแขวน (Pendant Lamp) — สีม่วงกลางคืน #7651C8 สำหรับหมวดความรู้ทั่วไป
 */
export function PendantLampIllustration({ className = 'w-14 h-14' }: LampProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="6" fill="#7651C8" />
      <polygon points="28,36 52,36 66,72 14,72" fill="#FFFFFF" fillOpacity="0.22" />
      <line x1="40" y1="8" x2="40" y2="24" stroke="#171717" strokeWidth="3" />
      <path d="M24 36C24 27 31 22 40 22C49 22 56 27 56 36H24Z" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="40" cy="39" r="3.5" fill="#171717" />
    </svg>
  );
}

/**
 * 3. โคมไฟอ่านหนังสือ (Reading Lamp) — สีเหลืองอ่านหนังสือ #E5CA3E สำหรับหมวดพัฒนาตนเอง
 */
export function ReadingLampIllustration({ className = 'w-14 h-14' }: LampProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="6" fill="#E5CA3E" />
      <polygon points="26,38 54,38 64,68 16,68" fill="#FFFFFF" fillOpacity="0.32" />
      <rect x="30" y="60" width="20" height="4" rx="2" fill="#171717" />
      <line x1="40" y1="38" x2="40" y2="60" stroke="#171717" strokeWidth="3" />
      <polygon points="28,20 52,20 56,38 24,38" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 4. ไฟสปอตไลต์ (Spotlight) — สีแดงกุหลาบ #D9425D สำหรับหมวดธุรกิจและการเงิน
 */
export function SpotlightIllustration({ className = 'w-14 h-14' }: LampProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="6" fill="#D9425D" />
      <polygon points="32,32 46,24 72,56 44,68" fill="#FFFFFF" fillOpacity="0.22" />
      <line x1="20" y1="12" x2="20" y2="24" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
      <rect x="18" y="22" width="22" height="14" rx="3" transform="rotate(28 18 22)" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" />
    </svg>
  );
}

/**
 * 5. โคมไฟตั้งพื้น (Floor Lamp) — สีน้ำเงินรอยัล #496BCB สำหรับหมวดมังงะและการ์ตูน
 */
export function FloorLampIllustration({ className = 'w-14 h-14' }: LampProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="6" fill="#496BCB" />
      <polygon points="40,30 58,30 68,68 30,68" fill="#FFFFFF" fillOpacity="0.22" />
      <line x1="26" y1="64" x2="42" y2="64" stroke="#171717" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M34 64V22C34 16 40 14 48 18" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 30C40 23 44 19 49 19C54 19 58 23 58 30H40Z" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 6. โคมไฟสถาปัตย์ (Architectural Lamp) — สีเขียวห้องสมุด #20A66A สำหรับหมวดเทคโนโลยีและไลฟ์สไตล์
 */
export function ArchitecturalLampIllustration({ className = 'w-14 h-14' }: LampProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="6" fill="#20A66A" />
      <polygon points="36,30 58,30 66,66 28,66" fill="#FFFFFF" fillOpacity="0.22" />
      <rect x="20" y="58" width="16" height="5" rx="1.5" fill="#171717" />
      <path d="M28 58L22 40L38 24" stroke="#171717" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="40" r="3" fill="#FFFFFF" stroke="#171717" strokeWidth="2" />
      <path d="M36 22H54L58 30H36V22Z" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * ภาพประกอบหลักสำหรับ Hero Section: โคมไฟตั้งโต๊ะสีส้มส่องแสงลงบนกองหนังสือ
 */
export function HeroReadingLampArtwork({ className = 'w-full max-w-[360px] h-auto' }: LampProps) {
  return (
    <svg viewBox="0 0 360 280" fill="none" className={className} aria-hidden="true">
      {/* พื้นหลังกรอบเรขาคณิตสะอาด */}
      <rect x="16" y="16" width="328" height="248" rx="8" fill="#FAFAFA" stroke="#EAEAEA" strokeWidth="1.5" />

      {/* ลำแสงเรขาคณิตจากโคมไฟส่องลงบนกองหนังสือ */}
      <polygon points="154,96 226,96 292,232 96,232" fill="#E77B3E" fillOpacity="0.14" />

      {/* กองหนังสือ 3 เล่ม (พระเอกของภาพ) */}
      <rect x="128" y="206" width="132" height="26" rx="3" fill="#496BCB" stroke="#171717" strokeWidth="2" />
      <line x1="142" y1="206" x2="142" y2="232" stroke="#171717" strokeWidth="2" />
      <line x1="154" y1="219" x2="238" y2="219" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

      <rect x="144" y="182" width="114" height="24" rx="3" fill="#20A66A" stroke="#171717" strokeWidth="2" />
      <line x1="158" y1="182" x2="158" y2="206" stroke="#171717" strokeWidth="2" />
      <line x1="170" y1="194" x2="234" y2="194" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

      <rect x="136" y="160" width="104" height="22" rx="3" fill="#E5CA3E" stroke="#171717" strokeWidth="2" />
      <line x1="148" y1="160" x2="148" y2="182" stroke="#171717" strokeWidth="2" />

      {/* ฐานและแขนโคมไฟตั้งโต๊ะ */}
      <rect x="54" y="224" width="54" height="8" rx="3" fill="#171717" />
      <path d="M81 224V146L122 86L176 74" stroke="#171717" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="81" cy="146" r="5" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" />
      <circle cx="122" cy="86" r="5" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" />

      {/* โป๊ะโคมไฟสีส้ม #E77B3E */}
      <path d="M164 62L216 74L226 96H154L164 62Z" fill="#E77B3E" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="190" cy="96" r="6" fill="#FFFFFF" stroke="#171717" strokeWidth="2" />

      {/* เส้นโต๊ะ */}
      <line x1="36" y1="232" x2="324" y2="232" stroke="#171717" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

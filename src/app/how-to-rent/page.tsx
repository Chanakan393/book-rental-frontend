import Link from 'next/link';
import {
  DeskLampIllustration,
  FloorLampIllustration,
  PendantLampIllustration,
  ReadingLampIllustration,
} from '@/components/LampIllustrations';
import { IconArrowRight } from '@/components/Icons';

const RENTAL_STEPS = [
  {
    step: '1',
    title: 'ค้นหาหนังสือ',
    description: 'เลือกดูหนังสือที่ต้องการจากแคตตาล็อก หรือกรองตามหมวดหมู่ที่สนใจ',
    bg: '#FDF3E7',
    Lamp: DeskLampIllustration,
  },
  {
    step: '2',
    title: 'เลือกระยะเวลา',
    description: 'เลือกระยะเวลาเช่าที่เหมาะกับคุณได้ตั้งแต่ 3 วัน, 5 วัน หรือ 7 วัน',
    bg: '#EFEBF8',
    Lamp: PendantLampIllustration,
  },
  {
    step: '3',
    title: 'ชำระค่าเช่า',
    description: 'โอนชำระผ่านพร้อมเพย์และแนบสลิปเพื่อให้เจ้าหน้าที่ตรวจสอบความถูกต้อง',
    bg: '#E6F4F1',
    Lamp: ReadingLampIllustration,
  },
  {
    step: '4',
    title: 'รับหนังสือและส่งคืน',
    description: 'รับหนังสือไปอ่านอย่างสบายใจ และส่งคืนภายในวันกำหนดคืนที่ระบุไว้',
    bg: '#FDF0DC',
    Lamp: FloorLampIllustration,
  },
];

const FAQS = [
  {
    q: 'สามารถเช่าหนังสือได้กี่วัน?',
    a: 'ลูกค้าสามารถเลือกระยะเวลาเช่าได้ 3 แบบ คือ 3 วัน, 5 วัน และ 7 วัน โดยราคาจะแสดงชัดเจนในหน้ารายละเอียดหนังสือแต่ละเล่ม',
  },
  {
    q: 'หากคืนหนังสือล่าช้ากว่ากำหนดมีค่าปรับอย่างไร?',
    a: 'กรณีคืนหนังสือเกินวันกำหนดคืน ระบบจะคิดค่าปรับวันละ 100 บาทต่อวัน โดยคำนวณแบบปฏิทินเต็มวัน',
  },
  {
    q: 'สามารถยกเลิกการจองหลังชำระเงินได้หรือไม่?',
    a: 'สามารถยกเลิกได้ในหน้าประวัติการเช่าหากสถานะยังเป็น "จองแล้ว" และยังไม่ได้รับหนังสือ โดยแอดมินจะดำเนินการตรวจสอบและคืนเงินให้ตามรอบ',
  },
];

/**
 * หน้าวิธีการเช่าหนังสือ (Page 12 — How to Rent) แสดง 4 ขั้นตอนพร้อมภาพโคมไฟและคำถามที่พบบ่อย
 */
export default function HowToRentPage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] py-10 sm:py-14 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171717]">
            วิธีการเช่าหนังสือ
          </h1>
          <p className="mt-3 text-sm text-[#777777]">
            เช่าอ่านได้ง่ายๆ เพียง 4 ขั้นตอน พร้อมติดตามสถานะได้ตลอดเวลาในบัญชีของคุณ
          </p>
        </div>

        {/* 4 ขั้นตอนแบบ Editorial Grid พร้อมแอนิเมชัน */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {RENTAL_STEPS.map(({ step, title, description, bg, Lamp }, idx) => (
            <div
              key={step}
              style={{ animationDelay: `${idx * 80}ms` }}
              className="group flex flex-col items-center text-center animate-fade-up"
            >
              <div
                style={{ backgroundColor: bg }}
                className="w-full aspect-[4/3] rounded-2xl flex items-center justify-center p-5 group-hover:-translate-y-1 transition-transform duration-200"
              >
                <Lamp className="w-16 h-16 group-hover:scale-110 transition-transform duration-200" />
              </div>
              <div className="flex items-center justify-center gap-2 mt-4">
                <span className="w-6 h-6 rounded-full bg-[#E66C14] text-white text-xs font-bold inline-flex items-center justify-center">
                  {step}
                </span>
                <h2 className="text-base font-semibold text-[#171717]">{title}</h2>
              </div>
              <p className="mt-1.5 text-xs text-[#777777] leading-relaxed">{description}</p>
            </div>
          ))}
        </div>

        {/* คำถามที่พบบ่อย (FAQ) */}
        <section className="border-t border-[#EAEAEA] pt-12">
          <h2 className="font-serif text-2xl font-semibold text-[#171717] mb-6">
            คำถามที่พบบ่อย
          </h2>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.q} className="border border-[#EAEAEA] rounded-lg p-5 bg-[#FFFFFF]">
                <h3 className="text-sm font-semibold text-[#171717]">{faq.q}</h3>
                <p className="mt-2 text-xs sm:text-sm text-[#777777] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/books"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#202020] text-[#FFFFFF] text-sm font-medium rounded-md hover:bg-[#000000] transition-colors"
            >
              เริ่มเลือกดูหนังสือเลย
              <IconArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

/**
 * ขนาดไฟล์รูปภาพสูงสุดที่อนุญาตให้อัปโหลด (2 MB)
 */
export const MAX_IMAGE_UPLOAD_BYTES = 2 * 1024 * 1024;

/**
 * อัตราค่าปรับต่อวันกรณีคืนหนังสือล่าช้า (บาท/วัน)
 */
export const LATE_FINE_PER_DAY = 100;

/**
 * ระยะเวลาเช่ามาตรฐานที่รองรับ (วัน)
 */
export const RENTAL_DAYS_OPTIONS = [3, 5, 7] as const;

/**
 * รายการหมวดหมู่หนังสือทั้งหมดในระบบ (ไม่รวมตัวเลือก "ทั้งหมด")
 */
export const BOOK_CATEGORIES: string[] = [
  'นิยาย (Novel)', 'นิยายแปลญี่ปุ่น', 'นิยายแปลเกาหลี', 'วรรณกรรมคลาสสิก', 'วรรณกรรมไทย',
  'วรรณกรรมเยาวชน', 'เรื่องสั้น', 'ไลท์โนเวล (Light Novel)', 'นิยายวาย / การ์ตูนวาย',
  'นิยายยูริ / การ์ตูนยูริ', 'ย้อนยุค / อิงประวัติศาสตร์',
  'แอ็กชัน (Action)', 'แฟนตาซี (Fantasy)', 'ระทึกขวัญ (Thriller)', 'สืบสวนสอบสวน (Mystery)',
  'อาชญากรรม', 'ดราม่า', 'โรแมนติก', 'ตลก (Comedy)', 'มิตรภาพ / ชีวิตวัยรุ่น', 'เยียวยาจิตใจ',
  'มังงะ (Manga)', 'การ์ตูนความรู้',
  'วิทยาศาสตร์', 'ชีววิทยา', 'ประวัติศาสตร์', 'ปรัชญา', 'จิตวิทยา', 'สารคดี',
  'ความรู้ทั่วไป', 'ภาษาต่างประเทศ', 'พจนานุกรม', 'คู่มือเตรียมสอบ',
  'การพัฒนาตนเอง (How To)', 'บริหารธุรกิจ', 'การเงินการลงทุน', 'การตลาด / การจัดการ',
  'คอมพิวเตอร์ / โปรแกรมมิ่ง', 'AI / Data Science', 'Database', 'เว็บดีไซน์', 'คู่มือการใช้งาน',
  'ท่องเที่ยว', 'อาหาร', 'สุขภาพ / ความงาม', 'สัตว์เลี้ยง', 'บ้านและสวน',
  'งานอดิเรก / งานฝีมือ', 'เกม', 'โหราศาสตร์ / ดูดวง', 'ธรรมะ / ศาสนา',
  'หนังสือเด็ก / นิทาน', 'คู่มือเลี้ยงลูก (แม่และเด็ก)', 'กิจกรรมเสริมทักษะ',
  'หนังสือต่างประเทศ', 'อื่นๆ',
];

/**
 * ป้ายแสดงผลสถานะการเช่าหนังสือ (ข้อความภาษาไทยและสไตล์สี)
 */
export const RENTAL_STATUS_BADGES: Record<string, { label: string; className: string }> = {
  booked: { label: 'จองแล้ว', className: 'bg-[#FDF1EC] text-[#9F3A1E]' },
  rented: { label: 'กำลังเช่า', className: 'bg-[#FEF7EC] text-[#B45309]' },
  returned: { label: 'คืนแล้ว', className: 'bg-[#EDF7F2] text-[#1E5B45]' },
  cancelled: { label: 'ยกเลิกแล้ว', className: 'bg-[#FEF2F2] text-[#B91C1C]' },
};

/**
 * ป้ายแสดงผลสถานะการชำระเงินและการคืนเงิน
 */
export const PAYMENT_STATUS_BADGES: Record<string, { label: string; className: string }> = {
  pending: { label: 'รอชำระเงิน', className: 'bg-[#FEF7EC] text-[#B45309]' },
  verification: { label: 'รอตรวจสอบสลิป', className: 'bg-[#F2ECE1] text-[#57534E]' },
  paid: { label: 'ชำระเงินแล้ว', className: 'bg-[#EDF7F2] text-[#1E5B45]' },
  refund_verification: { label: 'รอแอดมินคืนเงิน', className: 'bg-[#FDF1EC] text-[#9F3A1E]' },
  refund_pending: { label: 'กำลังดำเนินการคืนเงิน', className: 'bg-[#FEF7EC] text-[#B45309]' },
  refunded: { label: 'คืนเงินแล้ว', className: 'bg-[#EDF7F2] text-[#1E5B45]' },
  refund_rejected: { label: 'ปฏิเสธการคืนเงิน', className: 'bg-[#FEF2F2] text-[#B91C1C]' },
  cancelled: { label: 'ยกเลิก', className: 'bg-[#F2ECE1] text-[#78716C]' },
};

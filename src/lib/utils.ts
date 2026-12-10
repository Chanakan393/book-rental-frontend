import { LATE_FINE_PER_DAY, MAX_IMAGE_UPLOAD_BYTES } from './constants';
import type { Book, User } from './types';

/**
 * อ่านข้อมูลผู้ใช้งานปัจจุบันจาก localStorage อย่างปลอดภัย
 */
export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

/**
 * ล้างข้อมูล Token และข้อมูลผู้ใช้งานออกจาก localStorage เมื่อออกจากระบบ
 */
export function clearAuthSession(): void {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
}

/**
 * แปลงวันที่เป็นรูปแบบภาษาไทย (เช่น 10 ธ.ค. 2569)
 */
export function formatThaiDate(
  dateInput: string | Date,
  options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }
): string {
  return new Date(dateInput).toLocaleDateString('th-TH', options);
}

/**
 * ตรวจสอบว่ารายการเช่าเกินกำหนดคืนหรือไม่ (เทียบระดับวันโดยไม่นับเวลา)
 */
export function isRentalOverdue(status: string, dueDateInput: string): boolean {
  if (status !== 'rented') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(dueDateInput);
  due.setHours(0, 0, 0, 0);

  return today > due;
}

/**
 * คำนวณค่าปรับคืนหนังสือล่าช้าแบบปฏิทินเต็มวัน (100 บาท/วัน)
 */
export function calculateLateFine(dueDateInput: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(dueDateInput);
  due.setHours(0, 0, 0, 0);

  if (today <= due) return 0;
  const diffMs = Math.abs(today.getTime() - due.getTime());
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return diffDays * LATE_FINE_PER_DAY;
}

/**
 * ดึงราคาเช่าตามจำนวนวัน (3, 5 หรือ 7 วัน) จากออบเจกต์หนังสือ
 */
export function getRentalPriceByDays(book: Book, days: number | string): number {
  const numericDays = Number(days);
  if (numericDays === 3) return book.pricing?.day3 ?? 0;
  if (numericDays === 5) return book.pricing?.day5 ?? 0;
  return book.pricing?.day7 ?? 0;
}

/**
 * ตรวจสอบขนาดไฟล์รูปภาพว่าไม่เกินขีดจำกัด (ค่าเริ่มต้น 2 MB)
 */
export function isFileWithinSizeLimit(
  file: File,
  maxBytes: number = MAX_IMAGE_UPLOAD_BYTES
): boolean {
  return file.size <= maxBytes;
}

/**
 * แปลงข้อความ Error จาก Axios response ให้พร้อมแสดงผล
 */
export function extractApiErrorMessage(error: unknown, fallback: string): string {
  const err = error as { response?: { data?: { message?: string | string[] } } };
  const msg = err?.response?.data?.message;
  if (Array.isArray(msg)) return msg.join('\n');
  return msg || fallback;
}

/**
 * ตรวจสอบความถูกต้องของชื่อผู้ใช้งาน (ห้ามตัวเลขล้วน และห้ามอักขระพิเศษ/ช่องว่าง)
 */
export function validateUsername(username: string): string | null {
  const trimmed = username.trim();
  if (/^\d+$/.test(trimmed)) {
    return 'ชื่อผู้ใช้งานต้องมีตัวอักษรผสมอยู่ด้วย ไม่สามารถเป็นตัวเลขล้วนได้';
  }
  if (!/^[a-zA-Z0-9ก-๛]+$/.test(trimmed)) {
    return 'ชื่อผู้ใช้งานห้ามมีอักษรพิเศษหรือช่องว่าง';
  }
  return null;
}

/**
 * ล้างขีด/ช่องว่างออกจากเบอร์โทร และตรวจสอบรูปแบบเบอร์มือถือไทย 10 หลัก (06, 08, 09)
 */
export function normalizeAndValidatePhone(phone: string): { cleanPhone: string; error: string | null } {
  const cleanPhone = phone.replace(/[- ]/g, '');
  if (!/^(06|08|09)\d{8}$/.test(cleanPhone)) {
    return {
      cleanPhone,
      error: 'เบอร์โทรศัพท์ต้องขึ้นด้วย 06, 08, 09 และมี 10 หลักเท่านั้น',
    };
  }
  return { cleanPhone, error: null };
}

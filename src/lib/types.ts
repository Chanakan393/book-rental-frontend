/**
 * ข้อมูลผู้ใช้งานที่จัดเก็บใน localStorage และส่งกลับจาก Backend
 */
export interface User {
  _id: string;
  username: string;
  email?: string;
  role: 'admin' | 'member' | string;
  phoneNumber?: string;
  address?: string;
  zipcode?: string;
}

/**
 * ข้อมูลหนังสือในระบบแคตตาล็อก
 */
export interface Book {
  _id: string;
  title: string;
  author: string;
  category: string[];
  description: string;
  coverImage: string;
  stock: {
    total: number;
    available: number;
  };
  pricing: {
    day3: number;
    day5: number;
    day7: number;
  };
  status: string;
}

/**
 * สถานะการเช่าหนังสือ
 */
export type RentalStatus = 'booked' | 'rented' | 'returned' | 'cancelled';

/**
 * สถานะการชำระเงินและการคืนเงิน
 */
export type PaymentStatus =
  | 'pending'
  | 'verification'
  | 'paid'
  | 'refund_verification'
  | 'refund_pending'
  | 'refunded'
  | 'refund_rejected'
  | 'cancelled';

/**
 * ข้อมูลประวัติการเช่าหนังสือของสมาชิก
 */
export interface RentalHistory {
  _id: string;
  bookId: {
    title: string;
    coverImage: string;
  };
  userId?: {
    _id: string;
    username: string;
  };
  cost: number;
  fine?: number;
  currentFine?: number;
  status: RentalStatus;
  paymentStatus: PaymentStatus;
  borrowDate: string;
  dueDate: string;
}

/**
 * ข้อมูลรายการชำระเงินสำหรับหน้าแดชบอร์ดแอดมิน
 */
export interface PaymentRecord {
  _id: string;
  amount: number;
  status: string;
  slipUrl?: string;
  rentalId?: {
    _id?: string;
    paymentStatus?: string;
    userId?: {
      _id: string;
      username: string;
    };
    bookId?: {
      title: string;
    };
  };
}

/**
 * ข้อมูลสรุปภาพรวมรายวันสำหรับแดชบอร์ดแอดมิน
 */
export interface AdminDashboardSummary {
  activeBookings: number;
  activeRentals: number;
  overdueRentals: number;
  revenue: number;
}

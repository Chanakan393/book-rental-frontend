'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { AdminDashboardSummary, PaymentRecord, RentalHistory, User } from '@/lib/types';
import { calculateLateFine, extractApiErrorMessage, formatThaiDate } from '@/lib/utils';
import {
  IconCalendar,
  IconCheck,
  IconMail,
  IconPhone,
  IconUser,
  IconX,
} from '@/components/Icons';

/**
 * แปลงสถานะการชำระเงินของรายการสลิปเป็นข้อความและคลาสสีสำหรับป้ายสถานะ
 */
function getPaymentBadgeMeta(status: string, isRefundRequest: boolean): {
  label: string;
  className: string;
} {
  if (isRefundRequest) {
    return { label: 'รอตรวจสอบการคืนเงิน', className: 'bg-[#FDF1EC] text-[#9F3A1E]' };
  }
  switch (status) {
    case 'paid':
      return { label: 'อนุมัติแล้ว', className: 'bg-[#EDF7F2] text-[#1E5B45]' };
    case 'refunded':
      return { label: 'คืนเงินสำเร็จ', className: 'bg-[#EDF7F2] text-[#1E5B45]' };
    case 'refund_rejected':
      return { label: 'ปฏิเสธคืนเงิน', className: 'bg-[#FEF2F2] text-[#B91C1C]' };
    case 'rejected':
      return { label: 'สลิปไม่ถูกต้อง', className: 'bg-[#FEF2F2] text-[#B91C1C]' };
    default:
      return { label: 'รอตรวจสอบ', className: 'bg-[#FEF7EC] text-[#B45309]' };
  }
}

/**
 * หน้าแดชบอร์ดผู้ดูแลระบบ สำหรับดูสรุปรายวัน ตรวจสลิป/คืนเงิน และจัดการการรับ-คืนหนังสือ
 */
export default function AdminDashboard() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [activeRentals, setActiveRentals] = useState<RentalHistory[]>([]);
  const [summary, setSummary] = useState<AdminDashboardSummary>({
    activeBookings: 0,
    activeRentals: 0,
    overdueRentals: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'payments' | 'rentals'>('payments');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  /**
   * ดึงข้อมูลติดต่อของสมาชิกเพื่อแสดงใน Modal
   */
  const handleUserClick = async (userId?: string) => {
    if (!userId) return;
    try {
      const res = await api.get<User>(`/users/${userId}`);
      setSelectedUser(res.data);
    } catch {
      alert('ไม่สามารถดึงข้อมูลลูกค้าได้');
    }
  };

  /**
   * โหลดข้อมูลรายการชำระเงินและรายการยืม-คืนประจำวันที่เลือกจาก Backend
   */
  const fetchData = async () => {
    setLoading(true);
    try {
      const [payRes, rentRes] = await Promise.all([
        api.get<PaymentRecord[]>(`/payment/pending?date=${selectedDate}`),
        api.get(`/rentals/dashboard?date=${selectedDate}`),
      ]);
      setPayments(payRes.data);
      setActiveRentals(rentRes.data.transactions);
      setSummary(rentRes.data.summaryData);
    } catch (error) {
      console.error('Admin Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  /**
   * อนุมัติหรือปฏิเสธสลิปการโอนเงิน / การคืนเงิน
   */
  const handleVerifyPayment = async (paymentId: string, isApproved: boolean) => {
    try {
      await api.patch(`/payment/verify/${paymentId}`, { isApproved });
      alert(isApproved ? 'ดำเนินการอนุมัติสำเร็จ' : 'ดำเนินการปฏิเสธเรียบร้อย');
      fetchData();
    } catch {
      alert('เกิดข้อผิดพลาด');
    }
  };

  /**
   * ยืนยันว่าสมาชิกมารับหนังสือแล้ว (เปลี่ยนสถานะจาก booked เป็น rented)
   */
  const handlePickup = async (rentalId: string) => {
    try {
      await api.patch(`/rentals/${rentalId}/pickup`);
      alert('ยืนยันการรับหนังสือเรียบร้อย');
      fetchData();
    } catch (error) {
      alert(extractApiErrorMessage(error, 'ไม่สามารถยืนยันการรับหนังสือได้'));
    }
  };

  /**
   * บันทึกการรับคืนหนังสือเข้าสต็อก (พร้อมยืนยันค่าปรับกรณีคืนล่าช้า)
   */
  const handleReturn = async (rentalId: string, fine: number) => {
    if (
      fine > 0 &&
      !confirm(`รายการคืนล่าช้า ปรับ ${fine} ฿ \nได้รับเงินค่าปรับเรียบร้อยแล้วใช่ไหม?`)
    ) {
      return;
    }

    try {
      await api.patch(`/rentals/${rentalId}/return`);
      alert('คืนหนังสือเข้าสต็อกและบันทึกค่าปรับเรียบร้อย');
      fetchData();
    } catch {
      alert('เกิดข้อผิดพลาด');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#E7E0D5]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              แดชบอร์ดผู้ดูแลระบบ
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              ภาพรวมรายการประจำวันที่{' '}
              {formatThaiDate(selectedDate, { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-white border border-[#D6CCC0] rounded-xl px-3.5 py-2 w-fit">
            <IconCalendar size={15} className="text-[#78716C]" />
            <span className="text-xs font-medium text-[#57534E]">วันที่:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-sm font-semibold text-[#1C1917] bg-transparent outline-none cursor-pointer tabular-nums"
            />
          </div>
        </div>

        {/* แถบสรุปตัวเลขรายวัน */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-[#E7E0D5] rounded-2xl p-5">
            <p className="text-xs font-medium text-[#78716C]">รายการจองวันนี้</p>
            <p className="mt-2 text-2xl font-semibold text-[#1C1917] tabular-nums">
              {summary.activeBookings}
            </p>
          </div>
          <div className="bg-white border border-[#E7E0D5] rounded-2xl p-5">
            <p className="text-xs font-medium text-[#78716C]">กำลังเช่าอยู่</p>
            <p className="mt-2 text-2xl font-semibold text-[#B45309] tabular-nums">
              {summary.activeRentals}
            </p>
          </div>
          <div className="bg-white border border-[#E7E0D5] rounded-2xl p-5">
            <p className="text-xs font-medium text-[#78716C]">เกินกำหนดคืน</p>
            <p className="mt-2 text-2xl font-semibold text-[#B91C1C] tabular-nums">
              {summary.overdueRentals}
            </p>
          </div>
          <div className="bg-white border border-[#E7E0D5] rounded-2xl p-5">
            <p className="text-xs font-medium text-[#78716C]">รายได้วันนี้</p>
            <p className="mt-2 text-2xl font-semibold text-[#1E5B45] tabular-nums">
              {summary.revenue.toLocaleString()} ฿
            </p>
          </div>
        </div>

        {/* แท็บสลับมุมมอง */}
        <div className="inline-flex bg-[#F2ECE1] p-1 rounded-xl mb-6 border border-[#E7E0D5]">
          <button
            onClick={() => setTab('payments')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              tab === 'payments'
                ? 'bg-white text-[#1C1917] shadow-xs font-semibold'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            ตรวจสอบสลิป & คืนเงิน ({payments.length})
          </button>
          <button
            onClick={() => setTab('rentals')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              tab === 'rentals'
                ? 'bg-white text-[#1C1917] shadow-xs font-semibold'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            จัดการการยืม-คืน ({activeRentals.length})
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-[#78716C]">กำลังดึงข้อมูล...</div>
        ) : (
          <>
            {tab === 'payments' && (
              <div className="space-y-4">
                {payments.length === 0 ? (
                  <div className="bg-white border border-[#E7E0D5] rounded-2xl py-16 text-center text-sm text-[#78716C]">
                    ไม่มีรายการชำระเงินหรือคืนเงินในวันนี้
                  </div>
                ) : (
                  payments.map((p) => {
                    const isRefundRequest =
                      p.status === 'refund_verification' ||
                      p.rentalId?.paymentStatus === 'refund_verification';
                    const badge = getPaymentBadgeMeta(p.status, isRefundRequest);
                    const slipSrc = p.slipUrl?.startsWith('http')
                      ? p.slipUrl
                      : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}${p.slipUrl}`;

                    return (
                      <div
                        key={p._id}
                        className="bg-white border border-[#E7E0D5] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row gap-6"
                      >
                        <div className="w-full md:w-44 h-60 bg-[#FAF7F2] rounded-xl overflow-hidden border border-[#E7E0D5] shrink-0">
                          <img src={slipSrc} className="w-full h-full object-contain" alt="Slip" />
                        </div>

                        <div className="flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <p className="text-2xl font-semibold text-[#1C1917] tabular-nums">
                                {p.amount} ฿
                              </p>
                              <span
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            </div>

                            <div className="mt-3 space-y-1 text-sm text-[#57534E]">
                              <p>
                                สมาชิก:{' '}
                                <button
                                  onClick={() => handleUserClick(p.rentalId?.userId?._id)}
                                  className="font-semibold text-[#9F3A1E] hover:underline cursor-pointer"
                                >
                                  {p.rentalId?.userId?.username || 'ไม่ทราบชื่อ'}
                                </button>
                              </p>
                              <p>
                                หนังสือ:{' '}
                                <span className="font-medium text-[#1C1917]">
                                  {p.rentalId?.bookId?.title || 'ไม่พบข้อมูลหนังสือ'}
                                </span>
                              </p>
                            </div>

                            {isRefundRequest && (
                              <div className="mt-3 p-3 bg-[#FDF1EC] border border-[#F4D5C8] rounded-xl text-xs text-[#9F3A1E] font-medium">
                                รายการขอยกเลิก: โปรดตรวจสอบการโอนคืนเงินให้สมาชิกและกดยืนยันด้านล่าง
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2.5 pt-2">
                            {isRefundRequest ? (
                              <>
                                <button
                                  onClick={() => handleVerifyPayment(p._id, true)}
                                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#9F3A1E] text-white rounded-xl text-xs font-semibold hover:bg-[#822D15] transition-colors cursor-pointer"
                                >
                                  <IconCheck size={15} />
                                  ยืนยันคืนเงินสำเร็จ
                                </button>
                                <button
                                  onClick={() => handleVerifyPayment(p._id, false)}
                                  className="px-4 py-2.5 bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] rounded-xl text-xs font-semibold hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                                >
                                  ปฏิเสธคืนเงิน
                                </button>
                              </>
                            ) : (
                              p.status === 'verification' && (
                                <>
                                  <button
                                    onClick={() => handleVerifyPayment(p._id, true)}
                                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#1E5B45] text-white rounded-xl text-xs font-semibold hover:bg-[#164635] transition-colors cursor-pointer"
                                  >
                                    <IconCheck size={15} />
                                    อนุมัติสลิป
                                  </button>
                                  <button
                                    onClick={() => handleVerifyPayment(p._id, false)}
                                    className="px-4 py-2.5 bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] rounded-xl text-xs font-semibold hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                                  >
                                    สลิปไม่ถูกต้อง
                                  </button>
                                </>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'rentals' && (
              <div className="bg-white border border-[#E7E0D5] rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#FAF7F2] border-b border-[#E7E0D5]">
                      <tr>
                        <th className="px-5 py-3.5 text-xs font-semibold text-[#57534E]">
                          ข้อมูลการเช่า
                        </th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-[#57534E] text-center">
                          สถานะ
                        </th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-[#57534E]">
                          กำหนดคืน
                        </th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-[#57534E] text-right">
                          จัดการ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2ECE1]">
                      {activeRentals.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-12 text-center text-sm text-[#78716C]">
                            ไม่มีรายการยืม-คืนในวันนี้
                          </td>
                        </tr>
                      )}
                      {activeRentals.map((r) => {
                        const fine = calculateLateFine(r.dueDate);
                        const statusStyle =
                          r.status === 'booked'
                            ? 'bg-[#FDF1EC] text-[#9F3A1E]'
                            : r.status === 'rented'
                              ? 'bg-[#FEF7EC] text-[#B45309]'
                              : r.status === 'cancelled'
                                ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                : 'bg-[#EDF7F2] text-[#1E5B45]';

                        return (
                          <tr key={r._id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                            <td className="px-5 py-4 text-sm">
                              <p className="font-semibold text-[#1C1917]">{r.bookId?.title}</p>
                              <p className="text-xs text-[#78716C] mt-0.5">
                                ผู้เช่า:{' '}
                                <button
                                  onClick={() => handleUserClick(r.userId?._id)}
                                  className="text-[#9F3A1E] font-medium hover:underline cursor-pointer"
                                >
                                  {r.userId?.username}
                                </button>
                              </p>
                            </td>
                            <td className="px-5 py-4 text-center">
                              <div className="inline-flex flex-col items-center gap-1">
                                <span
                                  className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${statusStyle}`}
                                >
                                  {r.status}
                                </span>
                                {r.status === 'rented' && fine > 0 && (
                                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#B91C1C] text-white tabular-nums">
                                    เลท {fine} ฿
                                  </span>
                                )}
                              </div>
                            </td>
                            <td
                              className={`px-5 py-4 text-sm font-medium tabular-nums ${
                                fine > 0 && r.status === 'rented'
                                  ? 'text-[#B91C1C] font-semibold'
                                  : 'text-[#57534E]'
                              }`}
                            >
                              {formatThaiDate(r.dueDate)}
                            </td>
                            <td className="px-5 py-4 text-right">
                              {r.status === 'booked' && r.paymentStatus === 'paid' && (
                                <button
                                  onClick={() => handlePickup(r._id)}
                                  className="px-3.5 py-2 bg-[#9F3A1E] text-white rounded-lg text-xs font-semibold hover:bg-[#822D15] transition-colors cursor-pointer"
                                >
                                  ยืนยันรับหนังสือ
                                </button>
                              )}
                              {r.status === 'rented' && (
                                <button
                                  onClick={() => handleReturn(r._id, fine)}
                                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer tabular-nums ${
                                    fine > 0
                                      ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
                                      : 'bg-[#1E5B45] hover:bg-[#164635]'
                                  }`}
                                >
                                  {fine > 0 ? `รับคืน + ปรับ ${fine} ฿` : 'รับคืนปกติ'}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Modal แสดงข้อมูลติดต่อสมาชิก */}
        {selectedUser && (
          <div
            className="fixed inset-0 bg-[#1C1917]/50 z-[60] flex items-center justify-center p-4 backdrop-blur-xs"
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="bg-white border border-[#E7E0D5] rounded-2xl p-6 max-w-sm w-full shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E7E0D5]">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-[#FDF1EC] text-[#9F3A1E] flex items-center justify-center">
                    <IconUser size={18} />
                  </span>
                  <h3 className="text-base font-semibold text-[#1C1917]">ข้อมูลติดต่อสมาชิก</h3>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-1.5 text-[#78716C] hover:text-[#1C1917] rounded-lg cursor-pointer"
                >
                  <IconX size={18} />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2.5 text-[#1C1917]">
                  <IconUser size={15} className="text-[#78716C] shrink-0" />
                  <span className="font-semibold">{selectedUser.username}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#57534E]">
                  <IconMail size={15} className="text-[#78716C] shrink-0" />
                  <span>{selectedUser.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#57534E]">
                  <IconPhone size={15} className="text-[#78716C] shrink-0" />
                  <span>{selectedUser.phoneNumber || 'ไม่ระบุเบอร์โทร'}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="w-full mt-6 py-2.5 bg-[#1C1917] text-[#FAF7F2] text-sm font-medium rounded-xl hover:bg-[#292524] transition-colors cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

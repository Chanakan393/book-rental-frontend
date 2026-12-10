'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { PAYMENT_STATUS_BADGES, RENTAL_STATUS_BADGES } from '@/lib/constants';
import type { RentalHistory } from '@/lib/types';
import { extractApiErrorMessage, formatThaiDate, isRentalOverdue } from '@/lib/utils';
import {
  IconAlertCircle,
  IconArrowRight,
  IconBookOpen,
  IconRefresh,
} from '@/components/Icons';

/**
 * หน้าประวัติการเช่าของสมาชิก แสดงสถานะการยืม การชำระเงิน ค่าปรับ และปุ่มยกเลิก/อัปโหลดสลิป
 */
export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<RentalHistory[]>([]);
  const [loading, setLoading] = useState(true);

  /**
   * ดึงประวัติการเช่าทั้งหมดของสมาชิกที่เข้าสู่ระบบอยู่
   */
  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get<RentalHistory[]>('/rentals/my-history');
      setHistory(res.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  /**
   * ส่งคำขอยกเลิกรายการจองหนังสือ (ทำได้เฉพาะรายการที่สถานะเป็น booked)
   */
  const handleCancel = async (rentalId: string) => {
    if (
      !confirm(
        'คุณแน่ใจใช่ไหมที่จะยกเลิกรายการนี้? หากชำระเงินแล้ว ระบบจะดำเนินการคืนเงินให้ท่านตามรอบการตรวจสอบ'
      )
    ) {
      return;
    }

    try {
      await api.patch(`/rentals/${rentalId}/cancel`);
      alert('ยกเลิกรายการเรียบร้อยแล้ว');
      fetchHistory();
    } catch (error) {
      alert(extractApiErrorMessage(error, 'ไม่สามารถยกเลิกได้'));
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#E7E0D5]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              ประวัติการเช่าของฉัน
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              ติดตามสถานะการชำระเงินและการส่งคืนหนังสือทั้งหมดของคุณ
            </p>
          </div>
          <button
            onClick={fetchHistory}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#D6CCC0] rounded-xl text-xs font-medium text-[#1C1917] hover:bg-[#F2ECE1] transition-colors cursor-pointer w-fit"
          >
            <IconRefresh size={14} />
            รีเฟรชข้อมูล
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-44 bg-white border border-[#E7E0D5] rounded-2xl animate-pulse"
              />
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="bg-white border border-[#E7E0D5] rounded-2xl py-20 px-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#F2ECE1] text-[#78716C] flex items-center justify-center mx-auto mb-4">
              <IconBookOpen size={22} />
            </div>
            <h2 className="text-base font-semibold text-[#1C1917]">ยังไม่มีประวัติการเช่า</h2>
            <p className="text-sm text-[#78716C] mt-1">
              เริ่มต้นเลือกหนังสือเล่มโปรดจากแคตตาล็อกของเราได้เลย
            </p>
            <button
              onClick={() => router.push('/')}
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#9F3A1E] text-[#FAF7F2] text-sm font-medium rounded-xl hover:bg-[#822D15] transition-colors cursor-pointer"
            >
              เลือกดูหนังสือหน้าแรก
              <IconArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {history.map((item) => {
              const canCancel = item.status === 'booked';
              const needsNewSlip = item.paymentStatus === 'pending' && item.status !== 'cancelled';
              const isOverdue = isRentalOverdue(item.status, item.dueDate);

              const statusInfo = RENTAL_STATUS_BADGES[item.status] || {
                label: item.status,
                className: 'bg-[#F2ECE1] text-[#57534E]',
              };
              const paymentInfo = PAYMENT_STATUS_BADGES[item.paymentStatus] || {
                label: item.paymentStatus,
                className: 'bg-[#F2ECE1] text-[#57534E]',
              };

              return (
                <article
                  key={item._id}
                  className={`bg-white border rounded-2xl overflow-hidden transition-shadow hover:shadow-sm ${
                    isOverdue ? 'border-[#FECACA]' : 'border-[#E7E0D5]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row">
                    <div className="w-full sm:w-40 bg-[#F2ECE1] shrink-0 relative overflow-hidden">
                      {item.bookId?.coverImage ? (
                        <img
                          src={item.bookId.coverImage}
                          alt={item.bookId?.title}
                          className="w-full h-52 sm:h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-52 sm:h-full flex items-center justify-center text-[#78716C]">
                          <IconBookOpen size={24} />
                        </div>
                      )}
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#1C1917]/80 text-[#FAF7F2] text-xs font-semibold tabular-nums backdrop-blur-sm">
                        {item.cost} ฿
                      </span>
                    </div>

                    <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold text-[#1C1917] leading-snug">
                            {item.bookId?.title || 'ไม่พบชื่อหนังสือ'}
                          </h3>
                          <div className="flex flex-wrap gap-2 mt-2.5">
                            <span
                              className={`px-2.5 py-1 rounded-md text-xs font-semibold ${statusInfo.className}`}
                            >
                              {statusInfo.label}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-md text-xs font-medium ${paymentInfo.className}`}
                            >
                              {paymentInfo.label}
                            </span>
                            {isOverdue && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#B91C1C] text-white">
                                <IconAlertCircle size={13} />
                                เกินกำหนดคืน
                              </span>
                            )}
                          </div>
                        </div>

                        {canCancel && (
                          <button
                            onClick={() => handleCancel(item._id)}
                            className="shrink-0 px-3 py-1.5 text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg transition-colors cursor-pointer"
                          >
                            ยกเลิกการจอง
                          </button>
                        )}
                      </div>

                      {needsNewSlip && (
                        <div className="p-3.5 bg-[#FEF7EC] border border-[#FDE68A] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs font-medium text-[#92400E]">
                            <IconAlertCircle size={16} className="shrink-0" />
                            <span>กรุณาแนบหลักฐานการโอนเงิน (สลิป) เพื่อยืนยันรายการ</span>
                          </div>
                          <button
                            onClick={() =>
                              router.push(`/payment?rentalId=${item._id}&amount=${item.cost}`)
                            }
                            className="shrink-0 px-3.5 py-2 bg-[#B45309] text-white rounded-lg text-xs font-semibold hover:bg-[#92400E] transition-colors cursor-pointer"
                          >
                            อัปโหลดสลิป
                          </button>
                        </div>
                      )}

                      {isOverdue && (
                        <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#B91C1C]">
                              คืนล่าช้า — ค่าปรับสะสมปัจจุบัน
                            </p>
                            <p className="text-xs text-[#7F1D1D] mt-0.5">
                              กรุณานำหนังสือมาคืนและชำระค่าปรับที่หน้าร้าน
                            </p>
                          </div>
                          <p className="text-2xl font-semibold text-[#B91C1C] tabular-nums">
                            {item.currentFine?.toLocaleString() || '0'} ฿
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#F2ECE1]">
                        <div>
                          <p className="text-[11px] text-[#78716C]">วันที่เริ่มยืม</p>
                          <p className="text-sm font-semibold text-[#1C1917] mt-0.5 tabular-nums">
                            {formatThaiDate(item.borrowDate)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-[#78716C]">
                            {isOverdue ? 'เลยกำหนดคืนตั้งแต่วันที่' : 'กำหนดคืนภายใน'}
                          </p>
                          <p
                            className={`text-sm font-semibold mt-0.5 tabular-nums ${
                              isOverdue ? 'text-[#B91C1C]' : 'text-[#1C1917]'
                            }`}
                          >
                            {formatThaiDate(item.dueDate)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { PAYMENT_STATUS_BADGES, RENTAL_STATUS_BADGES } from '@/lib/constants';
import type { RentalHistory } from '@/lib/types';
import { extractApiErrorMessage, formatThaiDate, isRentalOverdue } from '@/lib/utils';
import AccountSidebar from '@/components/AccountSidebar';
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
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
        <AccountSidebar />

        <main className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#EAEAEA]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171717]">
              ประวัติการเช่าของฉัน
            </h1>
            <p className="text-sm text-[#777777] mt-1">
              ติดตามสถานะการชำระเงินและการส่งคืนหนังสือทั้งหมดของคุณ
            </p>
          </div>
          <button
            onClick={fetchHistory}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#EAEAEA] rounded-md text-xs font-medium text-[#171717] hover:bg-[#F5F5F5] transition-colors cursor-pointer w-fit"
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
                className="h-44 bg-white border border-[#EAEAEA] rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="bg-white border border-[#EAEAEA] rounded-lg py-20 px-6 text-center">
            <div className="w-12 h-12 rounded-md bg-[#F5F5F5] text-[#777777] flex items-center justify-center mx-auto mb-4">
              <IconBookOpen size={22} />
            </div>
            <h2 className="text-base font-semibold text-[#171717]">ยังไม่มีประวัติการเช่า</h2>
            <p className="text-sm text-[#777777] mt-1">
              เริ่มต้นเลือกหนังสือเล่มโปรดจากแคตตาล็อกของเราได้เลย
            </p>
            <button
              onClick={() => router.push('/')}
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E66C14] text-[#FFFFFF] text-sm font-medium rounded-md hover:bg-[#D15D0C] transition-colors cursor-pointer"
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
                className: 'bg-[#F5F5F5] text-[#777777]',
              };
              const paymentInfo = PAYMENT_STATUS_BADGES[item.paymentStatus] || {
                label: item.paymentStatus,
                className: 'bg-[#F5F5F5] text-[#777777]',
              };

              return (
                <article
                  key={item._id}
                  className={`bg-white border rounded-lg overflow-hidden transition-shadow hover:shadow-sm ${
                    isOverdue ? 'border-[#FECACA]' : 'border-[#EAEAEA]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row">
                    <div className="w-full sm:w-40 bg-[#F5F5F5] shrink-0 relative overflow-hidden">
                      {item.bookId?.coverImage ? (
                        <img
                          src={item.bookId.coverImage}
                          alt={item.bookId?.title}
                          className="w-full h-52 sm:h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-52 sm:h-full flex items-center justify-center text-[#777777]">
                          <IconBookOpen size={24} />
                        </div>
                      )}
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#171717]/80 text-[#FFFFFF] text-xs font-semibold tabular-nums backdrop-blur-sm">
                        {item.cost} ฿
                      </span>
                    </div>

                    <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold text-[#171717] leading-snug">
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
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#D9425D] text-white">
                                <IconAlertCircle size={13} />
                                เกินกำหนดคืน
                              </span>
                            )}
                          </div>
                        </div>

                        {canCancel && (
                          <button
                            onClick={() => handleCancel(item._id)}
                            className="shrink-0 px-3 py-1.5 text-xs font-medium text-[#D9425D] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg transition-colors cursor-pointer"
                          >
                            ยกเลิกการจอง
                          </button>
                        )}
                      </div>

                      {needsNewSlip && (
                        <div className="p-3.5 bg-[#FEF7EC] border border-[#FDE68A] rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                        <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#D9425D]">
                              คืนล่าช้า — ค่าปรับสะสมปัจจุบัน
                            </p>
                            <p className="text-xs text-[#7F1D1D] mt-0.5">
                              กรุณานำหนังสือมาคืนและชำระค่าปรับที่หน้าร้าน
                            </p>
                          </div>
                          <p className="text-2xl font-semibold text-[#D9425D] tabular-nums">
                            {item.currentFine?.toLocaleString() || '0'} ฿
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#F5F5F5]">
                        <div>
                          <p className="text-[11px] text-[#777777]">วันที่เริ่มยืม</p>
                          <p className="text-sm font-semibold text-[#171717] mt-0.5 tabular-nums">
                            {formatThaiDate(item.borrowDate)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-[#777777]">
                            {isOverdue ? 'เลยกำหนดคืนตั้งแต่วันที่' : 'กำหนดคืนภายใน'}
                          </p>
                          <p
                            className={`text-sm font-semibold mt-0.5 tabular-nums ${
                              isOverdue ? 'text-[#D9425D]' : 'text-[#171717]'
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
        </main>
      </div>
    </div>
  );
}

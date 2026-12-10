'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { RENTAL_STATUS_BADGES } from '@/lib/constants';
import type { RentalHistory } from '@/lib/types';
import { formatThaiDate, isRentalOverdue } from '@/lib/utils';
import AccountSidebar from '@/components/AccountSidebar';
import { IconArrowRight, IconBookOpen } from '@/components/Icons';

/**
 * คำนวณจำนวนวันที่เหลือก่อนถึงวันกำหนดคืน
 */
function getRemainingDays(dueDateInput: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateInput);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * หน้าหนังสือที่กำลังเช่า (Page 06 — My Rentals)
 * แสดงเฉพาะรายการที่กำลังจอง (booked) หรือกำลังเช่าอยู่ (rented) พร้อมวันกำหนดคืน
 */
export default function MyRentalsPage() {
  const router = useRouter();
  const [rentals, setRentals] = useState<RentalHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveRentals = async () => {
      try {
        const res = await api.get<RentalHistory[]>('/rentals/my-history');
        const active = res.data.filter((r) => r.status === 'booked' || r.status === 'rented');
        setRentals(active);
      } catch (error) {
        console.error('Error fetching active rentals:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveRentals();
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
        <AccountSidebar />

        <main className="flex-1 min-w-0">
          <div className="pb-5 mb-6 border-b border-[#EAEAEA]">
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171717]">
              หนังสือที่กำลังเช่า
            </h1>
            <p className="text-xs text-[#777777] mt-1 tabular-nums">
              รายการที่อยู่ระหว่างการเช่าหรือรอรับหนังสือทั้งหมด {rentals.length} รายการ
            </p>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 border border-[#EAEAEA] rounded-lg animate-pulse bg-[#FAFAFA]" />
              ))}
            </div>
          ) : rentals.length === 0 ? (
            <div className="border border-[#EAEAEA] rounded-lg py-16 px-6 text-center">
              <div className="w-11 h-11 rounded-md bg-[#F5F5F5] text-[#777777] flex items-center justify-center mx-auto mb-3">
                <IconBookOpen size={20} />
              </div>
              <p className="text-sm font-semibold text-[#171717]">ยังไม่มีหนังสือที่กำลังเช่าอยู่ในขณะนี้</p>
              <Link
                href="/books"
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#E66C14] text-[#FFFFFF] text-xs font-medium rounded-md hover:bg-[#D15D0C]"
              >
                เลือกดูหนังสือทั้งหมด
                <IconArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {rentals.map((item) => {
                const overdue = isRentalOverdue(item.status, item.dueDate);
                const remaining = getRemainingDays(item.dueDate);
                const badge = RENTAL_STATUS_BADGES[item.status] || {
                  label: item.status,
                  className: 'bg-[#F5F5F5] text-[#777777]',
                };

                return (
                  <article
                    key={item._id}
                    className={`border rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between ${
                      overdue ? 'border-[#D9425D]' : 'border-[#EAEAEA]'
                    }`}
                  >
                    <div className="flex gap-4 items-center min-w-0">
                      <div className="w-16 h-22 bg-[#F5F5F5] rounded border border-[#EAEAEA] overflow-hidden shrink-0">
                        {item.bookId?.coverImage ? (
                          <img
                            src={item.bookId.coverImage}
                            alt={item.bookId.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#777777]">
                            <IconBookOpen size={18} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h2 className="text-base font-semibold text-[#171717] truncate">
                          {item.bookId?.title || 'ไม่พบชื่อหนังสือ'}
                        </h2>
                        <p className="text-xs text-[#777777] mt-1 tabular-nums">
                          ระยะเวลาเช่า: {formatThaiDate(item.borrowDate)} – {formatThaiDate(item.dueDate)}
                        </p>
                        <p
                          className={`text-xs font-medium mt-1 tabular-nums ${
                            overdue ? 'text-[#D9425D]' : 'text-[#20A66A]'
                          }`}
                        >
                          {overdue
                            ? `เกินกำหนดคืน ${Math.abs(remaining)} วัน`
                            : remaining === 0
                              ? 'ครบกำหนดคืนวันนี้'
                              : `เหลืออีก ${remaining} วัน`}
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className={`px-2.5 py-1 rounded text-xs font-semibold ${badge.className}`}>
                        {overdue ? 'เกินกำหนดคืน' : badge.label}
                      </span>

                      {item.paymentStatus === 'pending' ? (
                        <button
                          onClick={() =>
                            router.push(`/payment?rentalId=${item._id}&amount=${item.cost}`)
                          }
                          className="px-3.5 py-1.5 bg-[#E66C14] text-[#FFFFFF] text-xs font-medium rounded-md hover:bg-[#D15D0C] cursor-pointer"
                        >
                          อัปโหลดสลิป
                        </button>
                      ) : (
                        <Link
                          href="/history"
                          className="px-3.5 py-1.5 border border-[#EAEAEA] text-[#171717] text-xs font-medium rounded-md hover:border-[#171717]"
                        >
                          ดูรายละเอียด
                        </Link>
                      )}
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

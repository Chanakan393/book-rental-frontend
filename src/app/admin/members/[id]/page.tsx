'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { RentalHistory, User } from '@/lib/types';
import { formatThaiDate } from '@/lib/utils';
import {
  IconArrowLeft,
  IconBookOpen,
  IconMail,
  IconMapPin,
  IconPhone,
} from '@/components/Icons';

/**
 * หน้ารายละเอียดสมาชิกและประวัติการเช่าหนังสือรายบุคคลสำหรับผู้ดูแลระบบ
 */
export default function MemberDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<RentalHistory[]>([]);
  const [loading, setLoading] = useState(true);

  // โหลดข้อมูลสมาชิกและประวัติการเช่าพร้อมกันตาม id จาก URL
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [userRes, historyRes] = await Promise.all([
          api.get<User>(`/users/${params.id}`),
          api.get<RentalHistory[]>(`/rentals/history/${params.id}`),
        ]);
        setUser(userRes.data);
        setHistory(historyRes.data);
      } catch (error) {
        console.error('Error fetching member details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchData();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#78716C]">
        กำลังดึงข้อมูลสมาชิก...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] mb-6 transition-colors cursor-pointer"
        >
          <IconArrowLeft size={16} />
          ย้อนกลับไปหน้าจัดการสมาชิก
        </button>

        {/* การ์ดข้อมูลติดต่อและที่อยู่ของสมาชิก */}
        <div className="bg-white border border-[#E7E0D5] rounded-2xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#9F3A1E] text-[#FAF7F2] flex items-center justify-center text-2xl font-serif font-semibold shrink-0">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">
                {user?.username}
              </h1>
              <div className="mt-2 space-y-1 text-sm text-[#57534E]">
                <p className="inline-flex items-center gap-2">
                  <IconMail size={14} className="text-[#78716C]" />
                  {user?.email}
                </p>
                <p className="flex items-center gap-2 tabular-nums">
                  <IconPhone size={14} className="text-[#78716C]" />
                  {user?.phoneNumber || 'ไม่มีข้อมูลเบอร์โทร'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#FAF7F2] border border-[#E7E0D5] rounded-xl p-4 flex-1 md:max-w-sm">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] mb-1.5">
              <IconMapPin size={14} className="text-[#9F3A1E]" />
              ที่อยู่สำหรับจัดส่ง/ติดต่อ
            </p>
            <p className="text-sm text-[#1C1917] leading-relaxed">
              {user?.address || (
                <span className="text-[#78716C]">ลูกค้ายังไม่ได้กรอกข้อมูลที่อยู่</span>
              )}
            </p>
          </div>
        </div>

        {/* รายการประวัติการเช่าของสมาชิก */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#1C1917]">
            ประวัติการเช่าหนังสือ{' '}
            <span className="ml-1.5 px-2 py-0.5 rounded-md bg-[#F2ECE1] text-xs font-semibold text-[#57534E] tabular-nums">
              {history.length}
            </span>
          </h2>
        </div>

        <div className="space-y-3">
          {history.length > 0 ? (
            history.map((h) => (
              <div
                key={h._id}
                className="bg-white border border-[#E7E0D5] rounded-2xl p-4 sm:p-5 flex justify-between items-center gap-4"
              >
                <div className="flex gap-4 items-center min-w-0">
                  <div className="w-14 h-20 bg-[#F2ECE1] rounded-lg overflow-hidden border border-[#E7E0D5] shrink-0">
                    {h.bookId?.coverImage ? (
                      <img
                        src={h.bookId.coverImage}
                        className="w-full h-full object-cover"
                        alt={h.bookId?.title || 'book cover'}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#78716C]">
                        <IconBookOpen size={18} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1C1917] text-base truncate">
                      {h.bookId?.title}
                    </p>
                    <p className="text-xs text-[#78716C] mt-1 tabular-nums">
                      {formatThaiDate(h.borrowDate)} — {formatThaiDate(h.dueDate)}
                    </p>
                    <div className="mt-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                          h.status === 'returned'
                            ? 'bg-[#EDF7F2] text-[#1E5B45]'
                            : 'bg-[#FEF7EC] text-[#B45309]'
                        }`}
                      >
                        {h.status === 'returned' ? 'คืนแล้ว' : h.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[11px] text-[#78716C]">ยอดเช่า</p>
                  <p className="text-lg font-semibold text-[#9F3A1E] tabular-nums">
                    {h.cost?.toLocaleString()} ฿
                  </p>
                  {(h.fine ?? 0) > 0 && (
                    <p className="text-xs text-[#B91C1C] font-medium tabular-nums">
                      ค่าปรับ: {h.fine} ฿
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white border border-[#E7E0D5] rounded-2xl py-16 text-center text-sm text-[#78716C]">
              ไม่พบประวัติการยืมหนังสือของสมาชิกท่านนี้
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

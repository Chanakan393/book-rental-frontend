'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { RENTAL_DAYS_OPTIONS } from '@/lib/constants';
import type { Book } from '@/lib/types';
import { getRentalPriceByDays } from '@/lib/utils';
import { IconArrowLeft, IconBookOpen, IconCheck } from '@/components/Icons';

/**
 * หน้ารายละเอียดหนังสือ แสดงข้อมูลปก เรื่องย่อ สต็อก และตัวเลือกระยะเวลาเช่า (3/5/7 วัน)
 */
export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDays, setSelectedDays] = useState<number>(3);

  // โหลดรายละเอียดหนังสือตาม ID จาก URL
  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await api.get<Book>(`/books/${params.id}`);
        setBook(res.data);
      } catch {
        alert('ไม่พบข้อมูลหนังสือเล่มนี้');
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchBook();
  }, [params.id, router]);

  /**
   * ตรวจสอบสิทธิ์การเข้าสู่ระบบก่อนนำทางไปยังหน้ายืนยันการเช่า (Checkout)
   */
  const handleRent = (days: number) => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      alert('กรุณาเข้าสู่ระบบก่อนทำรายการยืมหนังสือ');
      router.push('/login');
      return;
    }
    router.push(`/checkout?bookId=${book?._id}&days=${days}`);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="h-9 w-36 bg-[#F2ECE1] rounded-lg animate-pulse mb-6" />
        <div className="bg-white border border-[#E7E0D5] rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 animate-pulse">
          <div className="md:col-span-4 aspect-[3/4] bg-[#F2ECE1] rounded-xl" />
          <div className="md:col-span-8 space-y-4">
            <div className="h-9 bg-[#F2ECE1] rounded w-3/4" />
            <div className="h-5 bg-[#F2ECE1] rounded w-1/3" />
            <div className="h-32 bg-[#F2ECE1] rounded-xl mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) return null;

  const isAvailable =
    book.stock?.available > 0 && String(book.status).toLowerCase() === 'available';
  const categories = Array.isArray(book.category)
    ? book.category
    : book.category
      ? [book.category]
      : [];
  const selectedPrice = getRentalPriceByDays(book, selectedDays);

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => router.push('/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] mb-6 transition-colors cursor-pointer"
        >
          <IconArrowLeft size={16} />
          กลับไปหน้าแคตตาล็อก
        </button>

        <div className="bg-white border border-[#E7E0D5] rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* รูปหน้าปกหนังสือ */}
          <div className="md:col-span-4">
            <div className="relative aspect-[3/4] bg-[#F2ECE1] rounded-xl overflow-hidden book-cover-shadow border border-[#E7E0D5]">
              {book.coverImage ? (
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[#78716C] gap-2">
                  <IconBookOpen size={32} />
                  <span className="text-xs">ไม่มีรูปหน้าปก</span>
                </div>
              )}
            </div>
          </div>

          {/* รายละเอียดและตัวเลือกการเช่า */}
          <div className="md:col-span-8 flex flex-col">
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2.5 py-1 rounded-md bg-[#F2ECE1] text-[#57534E] text-xs font-medium"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}

            <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-[#1C1917] leading-tight tracking-tight">
              {book.title}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#57534E]">
              ผู้แต่ง: <span className="font-semibold text-[#1C1917]">{book.author}</span>
            </p>

            {/* สถานะคลังสินค้า */}
            <div className="mt-6 flex flex-wrap items-center gap-3 pb-6 border-b border-[#E7E0D5]">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  isAvailable
                    ? 'bg-[#EDF7F2] text-[#1E5B45]'
                    : 'bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isAvailable ? 'bg-[#1E5B45]' : 'bg-[#B91C1C]'
                  }`}
                />
                {isAvailable ? 'พร้อมให้เช่า' : 'หมดชั่วคราว'}
              </span>

              <span className="text-xs text-[#57534E] bg-[#FAF7F2] border border-[#E7E0D5] px-3 py-1.5 rounded-lg tabular-nums">
                คงเหลือในคลัง{' '}
                <strong className="text-[#1C1917]">{book.stock.available}</strong> /{' '}
                {book.stock.total} เล่ม
              </span>
            </div>

            {/* เรื่องย่อ */}
            <div className="mt-6 mb-8">
              <h2 className="text-sm font-semibold text-[#1C1917] mb-2.5">เรื่องย่อ / รายละเอียด</h2>
              <p className="text-sm sm:text-[15px] text-[#57534E] leading-relaxed whitespace-pre-wrap max-w-[68ch]">
                {book.description || 'ไม่มีคำอธิบายสำหรับหนังสือเล่มนี้'}
              </p>
            </div>

            {/* ตัวเลือกระยะเวลาเช่า */}
            <div className="mt-auto pt-6 border-t border-[#E7E0D5]">
              <h2 className="text-sm font-semibold text-[#1C1917] mb-3">
                เลือกระยะเวลาที่ต้องการเช่า
              </h2>

              <div className="grid grid-cols-3 gap-3 mb-5">
                {RENTAL_DAYS_OPTIONS.map((day) => {
                  const price = getRentalPriceByDays(book, day);
                  const active = selectedDays === day;
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setSelectedDays(day)}
                      className={`relative p-4 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'border-[#9F3A1E] bg-[#FDF1EC] ring-1 ring-[#9F3A1E]'
                          : 'border-[#E7E0D5] bg-white hover:border-[#D6CCC0] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#9F3A1E] text-white flex items-center justify-center">
                          <IconCheck size={12} />
                        </span>
                      )}
                      <p className="text-xs font-medium text-[#57534E]">เช่า {day} วัน</p>
                      <p className="mt-1 text-xl font-semibold text-[#1C1917] tabular-nums">
                        {price}
                        <span className="text-xs font-normal text-[#57534E] ml-0.5">฿</span>
                      </p>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => handleRent(selectedDays)}
                className="w-full py-3.5 px-6 bg-[#9F3A1E] text-[#FAF7F2] text-sm font-semibold rounded-xl hover:bg-[#822D15] transition-colors cursor-pointer disabled:bg-[#D6CCC0] disabled:text-[#78716C] disabled:cursor-not-allowed shadow-sm"
              >
                {isAvailable
                  ? `ดำเนินการเช่า ${selectedDays} วัน (${selectedPrice} ฿)`
                  : 'หนังสือหมดชั่วคราว'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

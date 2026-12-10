'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { Book } from '@/lib/types';
import { extractApiErrorMessage, getRentalPriceByDays } from '@/lib/utils';
import { IconArrowLeft, IconBookOpen, IconCheck } from '@/components/Icons';

/**
 * เนื้อหาหลักของหน้ายืนยันรายการเช่า (Checkout)
 */
function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const bookId = searchParams.get('bookId');
  const days = searchParams.get('days');

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!bookId || !days) {
      alert('ข้อมูลไม่ครบถ้วน กลับสู่หน้าแรก');
      router.push('/');
      return;
    }

    const fetchBookInfo = async () => {
      try {
        const res = await api.get<Book>(`/books/${bookId}`);
        setBook(res.data);
      } catch (error) {
        console.error(error);
        alert('ไม่พบข้อมูลหนังสือเล่มนี้');
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    fetchBookInfo();
  }, [bookId, days, router]);

  /**
   * ส่งคำขอจองหนังสือไปยัง Backend และนำทางไปยังหน้าชำระเงิน
   */
  const handleConfirmRent = async () => {
    setIsSubmitting(true);
    try {
      const res = await api.post('/rentals/rent', {
        bookId,
        days: Number(days),
      });

      alert('จองหนังสือสำเร็จ! ไปหน้าชำระเงินกันต่อเลย');
      router.push(`/payment?rentalId=${res.data._id}&amount=${res.data.cost}`);
    } catch (error) {
      alert(extractApiErrorMessage(error, 'เกิดข้อผิดพลาดในการจอง กรุณาลองใหม่'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center text-sm text-[#777777]">
        กำลังเตรียมสรุปรายการเช่า...
      </div>
    );
  }

  if (!book || !days) return null;

  const price = getRentalPriceByDays(book, days);
  const categoryText =
    Array.isArray(book.category) && book.category.length > 0
      ? book.category.slice(0, 2).join(' · ')
      : 'ทั่วไป';

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        {/* Stepper */}
        <div className="flex items-center justify-center gap-3 mb-8 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-[#171717] font-semibold">
            <span className="w-5 h-5 rounded-full bg-[#E66C14] text-[#FFFFFF] flex items-center justify-center text-[11px]">
              1
            </span>
            สรุปรายการ
          </span>
          <span className="w-8 h-px bg-[#EAEAEA]" />
          <span className="inline-flex items-center gap-1.5 text-[#777777]">
            <span className="w-5 h-5 rounded-full border border-[#EAEAEA] text-[#777777] flex items-center justify-center text-[11px]">
              2
            </span>
            ชำระเงิน
          </span>
          <span className="w-8 h-px bg-[#EAEAEA]" />
          <span className="inline-flex items-center gap-1.5 text-[#777777]">
            <span className="w-5 h-5 rounded-full border border-[#EAEAEA] text-[#777777] flex items-center justify-center text-[11px]">
              3
            </span>
            รอตรวจสอบ
          </span>
        </div>

        <div className="border border-[#EAEAEA] rounded-lg p-6 sm:p-8 bg-[#FFFFFF]">
          <div className="pb-5 mb-6 border-b border-[#EAEAEA]">
            <h1 className="font-serif text-2xl font-semibold text-[#171717]">ยืนยันรายการเช่า</h1>
            <p className="text-xs text-[#777777] mt-1">
              ตรวจสอบรายละเอียดหนังสือและระยะเวลาเช่าก่อนดำเนินการชำระเงิน
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
            <div className="w-40 sm:w-44 mx-auto sm:mx-0 shrink-0">
              <div className="aspect-[3/4] bg-[#F7F7F7] rounded-md overflow-hidden border border-[#EAEAEA]">
                {book.coverImage ? (
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#777777]">
                    <IconBookOpen size={24} />
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <span className="inline-block w-fit px-2 py-0.5 rounded border border-[#EAEAEA] text-[#777777] text-[11px] mb-2">
                {categoryText}
              </span>
              <h2 className="text-xl font-semibold text-[#171717] leading-snug">{book.title}</h2>
              <p className="text-sm text-[#777777] mt-1">ผู้แต่ง: {book.author}</p>

              <div className="mt-6 border border-[#EAEAEA] rounded-md p-5 space-y-3 bg-[#FAFAFA]">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#777777]">ระยะเวลาเช่า</span>
                  <span className="font-semibold text-[#171717] tabular-nums">{days} วัน</span>
                </div>
                <div className="pt-3 border-t border-[#EAEAEA] flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-[#171717]">ยอดชำระสุทธิ</span>
                  <span className="text-2xl font-semibold text-[#171717] tabular-nums">
                    {price} <span className="text-sm font-normal text-[#777777]">฿</span>
                  </span>
                </div>
              </div>

              <div className="mt-auto pt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#FFFFFF] text-[#171717] border border-[#EAEAEA] text-sm font-medium rounded-md hover:border-[#171717] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <IconArrowLeft size={16} />
                  ย้อนกลับ
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRent}
                  disabled={isSubmitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-6 bg-[#E66C14] text-[#FFFFFF] text-sm font-medium rounded-md hover:bg-[#D15D0C] transition-colors cursor-pointer disabled:bg-[#EAEAEA] disabled:text-[#777777] disabled:cursor-not-allowed"
                >
                  <IconCheck size={16} />
                  {isSubmitting ? 'กำลังดำเนินการ...' : 'ยืนยันการจองและไปชำระเงิน'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * หน้า Checkout ห่อหุ้มด้วย Suspense เพื่อรองรับ useSearchParams
 */
export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex justify-center items-center text-sm text-[#777777]">
          กำลังเตรียมหน้าสรุปรายการ...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}

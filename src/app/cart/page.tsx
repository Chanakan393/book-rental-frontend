'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RENTAL_DAYS_OPTIONS } from '@/lib/constants';
import {
  type CartItem,
  getCartItems,
  removeFromCart,
  updateCartItemDays,
} from '@/lib/utils';
import { IconArrowRight, IconBookOpen, IconTrash } from '@/components/Icons';

/**
 * หน้าตะกร้าเช่าหนังสือ (Page 04 — Rental Cart)
 * แสดงรายการหนังสือที่เลือกไว้ สามารถปรับจำนวนวันเช่า ลบรายการ และดำเนินการต่อไปหน้า Checkout
 */
export default function RentalCartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // โหลดรายการหนังสือในตะกร้าจาก localStorage
  useEffect(() => {
    const loaded = getCartItems();
    setItems(loaded);
    if (loaded.length > 0) setSelectedId(loaded[0].bookId);
  }, []);

  /**
   * คำนวณราคาเช่าของรายการตามจำนวนวันที่เลือก
   */
  const getItemPrice = (item: CartItem): number => {
    if (item.days === 3) return item.pricing.day3;
    if (item.days === 5) return item.pricing.day5;
    return item.pricing.day7;
  };

  /**
   * เปลี่ยนจำนวนวันเช่าของรายการในตะกร้า
   */
  const handleDaysChange = (bookId: string, days: 3 | 5 | 7) => {
    setItems(updateCartItemDays(bookId, days));
  };

  /**
   * ลบหนังสือออกจากตะกร้าเช่า
   */
  const handleRemove = (bookId: string) => {
    const next = removeFromCart(bookId);
    setItems(next);
    if (selectedId === bookId) {
      setSelectedId(next[0]?.bookId ?? null);
    }
  };

  /**
   * นำทางไปยังหน้า Checkout สำหรับหนังสือที่เลือกในตะกร้า
   */
  const handleProceedCheckout = () => {
    const target = items.find((i) => i.bookId === selectedId) || items[0];
    if (!target) return;

    const token = localStorage.getItem('access_token');
    if (!token) {
      alert('กรุณาเข้าสู่ระบบก่อนดำเนินการเช่าหนังสือ');
      router.push('/login');
      return;
    }

    router.push(`/checkout?bookId=${target.bookId}&days=${target.days}`);
  };

  const totalCost = items.reduce((sum, item) => sum + getItemPrice(item), 0);

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="pb-5 mb-8 border-b border-[#EAEAEA]">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171717]">
            ตะกร้าเช่า ({items.length} เล่ม)
          </h1>
          <p className="text-xs text-[#777777] mt-1">
            ตรวจสอบหนังสือและเลือกระยะเวลาเช่าก่อนดำเนินการชำระเงิน
          </p>
        </div>

        {items.length === 0 ? (
          <div className="border border-[#EAEAEA] rounded-lg py-20 px-6 text-center">
            <div className="w-11 h-11 rounded-md bg-[#F5F5F5] text-[#777777] flex items-center justify-center mx-auto mb-3">
              <IconBookOpen size={20} />
            </div>
            <h2 className="text-base font-semibold text-[#171717]">ตะกร้าเช่าของคุณยังว่างอยู่</h2>
            <p className="text-xs text-[#777777] mt-1">
              เลือกดูหนังสือที่สนใจแล้วกดเพิ่มลงตะกร้าได้เลย
            </p>
            <Link
              href="/books"
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E66C14] text-[#FFFFFF] text-xs font-medium rounded-md hover:bg-[#D15D0C] transition-colors"
            >
              เลือกดูหนังสือทั้งหมด
              <IconArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* รายการหนังสือในตะกร้า */}
            <div className="lg:col-span-8 space-y-3">
              {items.map((item) => {
                const isSelected = selectedId === item.bookId;
                return (
                  <div
                    key={item.bookId}
                    onClick={() => setSelectedId(item.bookId)}
                    className={`border rounded-lg p-4 flex gap-4 items-center transition-colors cursor-pointer ${
                      isSelected ? 'border-[#171717] bg-[#FAFAFA]' : 'border-[#EAEAEA] bg-[#FFFFFF]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="checkoutBook"
                      checked={isSelected}
                      onChange={() => setSelectedId(item.bookId)}
                      aria-label={`เลือก ${item.title}`}
                      className="accent-[#E66C14] w-4 h-4 shrink-0"
                    />

                    <div className="w-16 h-22 bg-[#F5F5F5] rounded border border-[#EAEAEA] overflow-hidden shrink-0">
                      {item.coverImage ? (
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#777777]">
                          <IconBookOpen size={18} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/books/${item.bookId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm sm:text-base font-semibold text-[#171717] hover:underline truncate block"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-[#777777] mt-0.5 truncate">{item.author}</p>

                      <div className="mt-2.5 flex items-center gap-2">
                        <select
                          value={item.days}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            handleDaysChange(item.bookId, Number(e.target.value) as 3 | 5 | 7)
                          }
                          className="px-2.5 py-1 text-xs bg-[#FFFFFF] border border-[#EAEAEA] rounded text-[#171717] focus:border-[#E66C14] focus:outline-none"
                        >
                          {RENTAL_DAYS_OPTIONS.map((d) => (
                            <option key={d} value={d}>
                              เช่า {d} วัน
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-2">
                      <p className="text-base font-semibold text-[#171717] tabular-nums">
                        {getItemPrice(item)} ฿
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemove(item.bookId);
                        }}
                        aria-label="ลบรายการ"
                        className="p-1.5 text-[#777777] hover:text-[#D9425D] transition-colors cursor-pointer"
                      >
                        <IconTrash size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* สรุปค่าเช่า */}
            <aside className="lg:col-span-4 border border-[#EAEAEA] rounded-lg p-6 bg-[#FAFAFA]">
              <h2 className="text-base font-semibold text-[#171717] pb-3 mb-4 border-b border-[#EAEAEA]">
                สรุปการเช่า
              </h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#777777]">
                  <span>จำนวนหนังสือในตะกร้า</span>
                  <span className="font-medium text-[#171717] tabular-nums">{items.length} เล่ม</span>
                </div>
                <div className="flex justify-between text-[#777777]">
                  <span>ค่าเช่ารวมทั้งหมด</span>
                  <span className="font-medium text-[#171717] tabular-nums">{totalCost} ฿</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#EAEAEA] flex justify-between items-baseline">
                <span className="text-sm font-semibold text-[#171717]">ยอดรวมประมาณการ</span>
                <span className="text-2xl font-semibold text-[#171717] tabular-nums">
                  {totalCost} ฿
                </span>
              </div>

              <button
                type="button"
                onClick={handleProceedCheckout}
                className="w-full mt-5 py-3 px-4 bg-[#E66C14] text-[#FFFFFF] text-sm font-medium rounded-md hover:bg-[#D15D0C] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                ดำเนินการเช่ารายการที่เลือก
                <IconArrowRight size={15} />
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

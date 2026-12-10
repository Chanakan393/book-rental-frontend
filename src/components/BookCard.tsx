'use client';

import Link from 'next/link';
import type { Book } from '@/lib/types';
import { IconBookOpen, IconEdit, IconTrash } from '@/components/Icons';

interface BookCardProps {
  book: Book;
  isAdmin?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (bookId: string) => void;
  onEdit?: (bookId: string) => void;
  onDelete?: (bookId: string) => void;
}

/**
 * การ์ดแสดงหนังสือแบบ Editorial เรียบสะอาด เน้นปกหนังสือเป็นจุดเด่น พร้อมปุ่มรายการโปรดและราคาเช่า
 */
export default function BookCard({
  book,
  isAdmin = false,
  isFavorite = false,
  onToggleFavorite,
  onEdit,
  onDelete,
}: BookCardProps) {
  const isAvailable = (book.stock?.available ?? 0) > 0;
  const primaryCategory = Array.isArray(book.category) ? book.category[0] : book.category;

  return (
    <article className="bg-[#FFFFFF] border border-[#EAEAEA] rounded-lg overflow-hidden flex flex-col group hover:border-[#171717]/40 transition-colors">
      {/* ปกหนังสือสัดส่วน 3:4 คงที่ */}
      <div className="relative aspect-[3/4] bg-[#F7F7F7] overflow-hidden border-b border-[#EAEAEA]">
        <Link href={`/books/${book._id}`} className="block w-full h-full">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#777777] gap-2">
              <IconBookOpen size={24} />
              <span className="text-xs">ไม่มีรูปหน้าปก</span>
            </div>
          )}
        </Link>

        {/* ปุ่มเพิ่ม/ลบรายการโปรดพร้อมแอนิเมชันเด้ง */}
        {!isAdmin && onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(book._id)}
            aria-label={isFavorite ? 'ลบออกจากรายการโปรด' : 'เพิ่มในรายการโปรด'}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FFFFFF] border border-[#EAEAEA] flex items-center justify-center text-[#171717] hover:border-[#E66C14] hover:scale-110 transition-all cursor-pointer ${
              isFavorite ? 'animate-heart-pop' : ''
            }`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill={isFavorite ? '#E66C14' : 'none'}
              stroke={isFavorite ? '#E66C14' : 'currentColor'}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </button>
        )}
      </div>

      {/* ข้อมูลหนังสือ */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        {primaryCategory && (
          <p className="text-[11px] text-[#777777] truncate mb-1">{primaryCategory}</p>
        )}

        <Link href={`/books/${book._id}`} className="block">
          <h3 className="text-sm sm:text-[15px] font-semibold text-[#171717] line-clamp-2 leading-snug group-hover:underline underline-offset-2">
            {book.title}
          </h3>
        </Link>

        <p className="text-xs text-[#777777] mt-1 line-clamp-1">{book.author}</p>

        <div className="mt-auto pt-3.5">
          {/* ราคาและสถานะพร้อมเช่า */}
          <div className="flex items-end justify-between gap-2 pb-3 mb-3 border-b border-[#EAEAEA]">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                  isAvailable ? 'text-[#20A66A]' : 'text-[#D9425D]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isAvailable ? 'bg-[#20A66A]' : 'bg-[#D9425D]'
                  }`}
                />
                {isAvailable ? 'พร้อมเช่า' : 'ถูกเช่าอยู่'}
              </span>
            </div>

            <div className="text-right leading-none">
              <span className="text-[10px] text-[#777777] block mb-0.5">3 วัน</span>
              <span className="text-base font-semibold text-[#171717] tabular-nums">
                {book.pricing?.day3 || 0} ฿
              </span>
            </div>
          </div>

          {/* ปุ่มดำเนินการ */}
          {isAdmin ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onEdit?.(book._id)}
                className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 bg-[#FFFFFF] text-[#171717] border border-[#EAEAEA] text-xs font-medium rounded-md hover:border-[#171717] transition-colors cursor-pointer"
              >
                <IconEdit size={13} />
                แก้ไข
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(book._id)}
                className="inline-flex items-center justify-center gap-1 py-2 px-2.5 bg-[#FFFFFF] text-[#D9425D] border border-[#EAEAEA] text-xs font-medium rounded-md hover:border-[#D9425D] transition-colors cursor-pointer"
              >
                <IconTrash size={13} />
                ลบ
              </button>
            </div>
          ) : (
            <Link
              href={`/books/${book._id}`}
              className="block text-center w-full py-2 px-3 bg-[#E66C14] text-[#FFFFFF] text-xs font-medium rounded-md hover:bg-[#D15D0C] transition-colors"
            >
              ดูรายละเอียด
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

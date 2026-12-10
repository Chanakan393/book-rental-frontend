'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchBooksCached } from '@/lib/api';
import type { Book } from '@/lib/types';
import { getFavoriteBookIds, toggleFavoriteBookId } from '@/lib/utils';
import AccountSidebar from '@/components/AccountSidebar';
import BookCard from '@/components/BookCard';
import { IconArrowRight, IconBookOpen } from '@/components/Icons';

/**
 * หน้ารายการโปรด (Favorites) แสดงหนังสือที่ผู้ใช้บันทึกไว้เพื่อกลับมาเช่าภายหลัง
 */
export default function FavoritesPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // โหลดรายการโปรดจาก localStorage และดึงข้อมูลหนังสือจริงจาก Backend
  useEffect(() => {
    const ids = getFavoriteBookIds();
    setFavoriteIds(ids);

    const fetchBooks = async () => {
      try {
        const data = await fetchBooksCached();
        setBooks(data);
      } catch {
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  /**
   * ลบหรือเพิ่มหนังสือออกจากรายการโปรด
   */
  const handleToggleFavorite = (bookId: string) => {
    setFavoriteIds(toggleFavoriteBookId(bookId));
  };

  const favoriteBooks = books.filter((b) => favoriteIds.includes(b._id));

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
        <AccountSidebar />

        <main className="flex-1 min-w-0">
          <div className="pb-6 mb-8 border-b border-[#EAEAEA]">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171717]">
            รายการโปรดของฉัน
          </h1>
          <p className="text-xs text-[#777777] mt-1 tabular-nums">
            หนังสือที่บันทึกไว้ทั้งหมด {favoriteBooks.length} เล่ม
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="border border-[#EAEAEA] rounded-lg overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-[#F5F5F5]" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-[#F5F5F5] rounded w-3/4" />
                  <div className="h-3 bg-[#F5F5F5] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : favoriteBooks.length === 0 ? (
          <div className="border border-[#EAEAEA] rounded-lg py-20 px-6 text-center">
            <div className="w-11 h-11 rounded-md bg-[#F5F5F5] text-[#777777] flex items-center justify-center mx-auto mb-3">
              <IconBookOpen size={20} />
            </div>
            <h2 className="text-base font-semibold text-[#171717]">ยังไม่มีหนังสือในรายการโปรด</h2>
            <p className="text-xs text-[#777777] mt-1">
              กดไอคอนหัวใจบนการ์ดหนังสือเพื่อบันทึกเล่มที่คุณสนใจไว้ที่นี่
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {favoriteBooks.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                isFavorite
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
        </main>
      </div>
    </div>
  );
}

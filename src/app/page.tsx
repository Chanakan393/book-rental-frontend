'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, fetchBooksCached, invalidateBooksCache } from '@/lib/api';
import type { Book, User } from '@/lib/types';
import {
  extractApiErrorMessage,
  getFavoriteBookIds,
  getStoredUser,
  toggleFavoriteBookId,
} from '@/lib/utils';
import BookCard from '@/components/BookCard';
import HeroBanner from '@/components/HeroBanner';
import { IconArrowRight, IconBookOpen, IconPlus } from '@/components/Icons';
import {
  ArchitecturalLampIllustration,
  DeskLampIllustration,
  FloorLampIllustration,
  PendantLampIllustration,
  ReadingLampIllustration,
  SpotlightIllustration,
} from '@/components/LampIllustrations';

/**
 * 6 หมวดหมู่หลักพร้อมโคมไฟประจำหมวดและสีตามแนวทาง The Reading Corner
 */
const FEATURED_LAMP_CATEGORIES = [
  {
    name: 'นิยายและวรรณกรรม',
    queryCategory: 'นิยาย (Novel)',
    bg: '#FDE4BE',
    Lamp: DeskLampIllustration,
  },
  {
    name: 'ความรู้ทั่วไป',
    queryCategory: 'ความรู้ทั่วไป',
    bg: '#E8E3F5',
    Lamp: PendantLampIllustration,
  },
  {
    name: 'พัฒนาตนเอง',
    queryCategory: 'การพัฒนาตนเอง (How To)',
    bg: '#FDEBA8',
    Lamp: ReadingLampIllustration,
  },
  {
    name: 'ธุรกิจและการเงิน',
    queryCategory: 'บริหารธุรกิจ',
    bg: '#F7DCE0',
    Lamp: SpotlightIllustration,
  },
  {
    name: 'มังงะและการ์ตูน',
    queryCategory: 'มังงะ (Manga)',
    bg: '#DCEBF7',
    Lamp: FloorLampIllustration,
  },
  {
    name: 'เทคโนโลยี',
    queryCategory: 'คอมพิวเตอร์ / โปรแกรมมิ่ง',
    bg: '#DFF3EA',
    Lamp: ArchitecturalLampIllustration,
  },
];

/**
 * หน้าแรกของเว็บไซต์ (The Reading Corner)
 * ประกอบด้วย Hero พร้อมโคมไฟอ่านหนังสือ, 6 หมวดหมู่โคมไฟ, หนังสือแนะนำ และหนังสือมาใหม่
 */
export default function Home() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  // โหลดข้อมูลผู้ใช้และรายการโปรดจาก localStorage
  useEffect(() => {
    setUser(getStoredUser());
    setFavorites(getFavoriteBookIds());
  }, []);

  // ดึงรายการหนังสือทั้งหมดจาก Backend
  useEffect(() => {
    fetchBooks();
  }, []);

  /**
   * ดึงรายการหนังสือจาก Backend API (พร้อมระบบ Cache ลดการติด 429)
   */
  const fetchBooks = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchBooksCached();
      setBooks(data);
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response?.status;
      setErrorMsg(
        status === 429
          ? 'มีการเรียกข้อมูลถี่เกินไป กรุณารอสักครู่แล้วกดลองใหม่'
          : 'ไม่สามารถโหลดรายการหนังสือได้ในขณะนี้'
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * นำทางไปยังหน้าหนังสือทั้งหมดพร้อมคำค้นหา
   */
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/books?search=${encodeURIComponent(q)}` : '/books');
  };

  /**
   * สลับสถานะรายการโปรดของหนังสือ
   */
  const handleToggleFavorite = (bookId: string) => {
    setFavorites(toggleFavoriteBookId(bookId));
  };

  /**
   * ลบหนังสือออกจากระบบ (สำหรับผู้ดูแลระบบ)
   */
  const handleDeleteBook = async (id: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบหนังสือเล่มนี้ออกจากระบบ?')) return;
    try {
      await api.delete(`/books/${id}`);
      invalidateBooksCache();
      alert('ลบหนังสือเรียบร้อยแล้ว');
      fetchBooks();
    } catch (error) {
      alert(extractApiErrorMessage(error, 'ไม่สามารถลบได้'));
    }
  };

  const recommendedBooks = books.slice(0, 8);
  const recentBooks = [...books].reverse().slice(0, 5);

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      {/* 1. Hero Section */}
      <HeroBanner
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        onSubmit={handleSearch}
      />

      {/* 2. Category Section: 6 หมวดหมู่พร้อมโคมไฟ Flat Illustration ประจำสี */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#171717]">เลือกตามหมวดหมู่</h2>
            <p className="text-xs text-[#777777] mt-1">
              ค้นหาหนังสือตามบรรยากาศการอ่านที่คุณชื่นชอบ
            </p>
          </div>
          <Link
            href="/books"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#171717] hover:underline underline-offset-4"
          >
            ดูทุกหมวดหมู่
            <IconArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {FEATURED_LAMP_CATEGORIES.map(({ name, queryCategory, bg, Lamp }, index) => (
            <Link
              key={name}
              href={`/books?category=${encodeURIComponent(queryCategory)}`}
              style={{ backgroundColor: bg, animationDelay: `${index * 60}ms` }}
              className="group rounded-xl p-4 hover:-translate-y-1 hover:shadow-md transition-all duration-200 flex flex-col items-center justify-between min-h-[126px] animate-fade-up"
            >
              <Lamp className="w-12 h-12 shrink-0 group-hover:scale-110 transition-transform duration-200" />
              <span className="mt-2.5 text-xs sm:text-[13px] font-semibold text-[#1F2937] text-center">
                {name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Recommended Books Grid (หนังสือเป็นพระเอก) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#EAEAEA]">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#171717]">หนังสือแนะนำ</h2>
            <p className="text-xs text-[#777777] mt-1">คัดสรรหนังสือยอดนิยมพร้อมให้เช่าวันนี้</p>
          </div>

          <div className="flex items-center gap-3">
            {user?.role === 'admin' && (
              <button
                onClick={() => router.push('/admin/manage-book/new')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#20A66A] text-[#FFFFFF] text-xs font-medium rounded-md hover:opacity-90 transition-opacity cursor-pointer"
              >
                <IconPlus size={15} />
                เพิ่มหนังสือใหม่
              </button>
            )}
            <Link
              href="/books"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#171717] hover:underline underline-offset-4"
            >
              ดูหนังสือทั้งหมด
              <IconArrowRight size={14} />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="border border-[#EAEAEA] rounded-lg overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-[#F5F5F5]" />
                <div className="p-4 space-y-2.5">
                  <div className="h-4 bg-[#F5F5F5] rounded w-3/4" />
                  <div className="h-3 bg-[#F5F5F5] rounded w-1/2" />
                  <div className="h-8 bg-[#F5F5F5] rounded mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          <div className="border border-[#EAEAEA] rounded-lg py-16 px-6 text-center">
            <p className="text-sm font-medium text-[#171717]">{errorMsg}</p>
            <button
              type="button"
              onClick={fetchBooks}
              className="mt-4 px-4 py-2 bg-[#202020] text-[#FFFFFF] text-xs font-medium rounded-md hover:bg-[#000000] transition-colors cursor-pointer"
            >
              ลองใหม่อีกครั้ง
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="border border-[#EAEAEA] rounded-lg py-16 px-6 text-center">
            <div className="w-11 h-11 rounded-md bg-[#F5F5F5] text-[#777777] flex items-center justify-center mx-auto mb-3">
              <IconBookOpen size={20} />
            </div>
            <p className="text-sm font-medium text-[#171717]">ยังไม่มีหนังสือในระบบ</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {recommendedBooks.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                isAdmin={user?.role === 'admin'}
                isFavorite={favorites.includes(book._id)}
                onToggleFavorite={handleToggleFavorite}
                onEdit={(id) => router.push(`/admin/manage-book/${id}`)}
                onDelete={handleDeleteBook}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. Recently Added Books (มาใหม่ล่าสุด) */}
      {!loading && recentBooks.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-10">
          <div className="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-[#EAEAEA]">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-[#171717]">หนังสือมาใหม่ล่าสุด</h2>
              <p className="text-xs text-[#777777] mt-1">อัปเดตเข้าชั้นหนังสือพร้อมให้เช่าก่อนใคร</p>
            </div>
            <Link
              href="/books"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#171717] hover:underline underline-offset-4"
            >
              ดูทั้งหมด
              <IconArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {recentBooks.map((book) => (
              <BookCard
                key={`recent-${book._id}`}
                book={book}
                isAdmin={user?.role === 'admin'}
                isFavorite={favorites.includes(book._id)}
                onToggleFavorite={handleToggleFavorite}
                onEdit={(id) => router.push(`/admin/manage-book/${id}`)}
                onDelete={handleDeleteBook}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

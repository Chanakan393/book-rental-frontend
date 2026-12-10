'use client';

import { useEffect, useMemo, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, fetchBooksCached, invalidateBooksCache } from '@/lib/api';
import { BOOK_CATEGORIES } from '@/lib/constants';
import type { Book, User } from '@/lib/types';
import {
  extractApiErrorMessage,
  getFavoriteBookIds,
  getStoredUser,
  toggleFavoriteBookId,
} from '@/lib/utils';
import { IconBookOpen, IconEdit, IconPlus, IconSearch, IconTrash, IconX } from '@/components/Icons';

const ALL_CATEGORIES = ['ทั้งหมด', ...BOOK_CATEGORIES];

type SortOption = 'latest' | 'available' | 'price-asc' | 'price-desc';

/**
 * เนื้อหาหลักของหน้าหนังสือทั้งหมด (All Books)
 * รองรับตัวกรองหมวดหมู่พร้อมจำนวนเล่ม, สถานะพร้อมเช่า/ถูกเช่าอยู่, ช่วงราคาเช่า และการเรียงลำดับ
 */
function AllBooksContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialCategory = searchParams.get('category') || 'ทั้งหมด';
  const initialSearch = searchParams.get('search') || '';

  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [catSearch, setCatSearch] = useState('');
  const [showAvailable, setShowAvailable] = useState(true);
  const [showRented, setShowRented] = useState(true);
  const [maxPriceLimit, setMaxPriceLimit] = useState(500);
  const [priceMax, setPriceMax] = useState(500);
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  // โหลดข้อมูลผู้ใช้ รายการโปรด และหนังสือทั้งหมดจาก Cache
  useEffect(() => {
    setUser(getStoredUser());
    setFavorites(getFavoriteBookIds());
    loadBooks();
  }, []);

  // อัปเดตตัวกรองเมื่อ Query String เปลี่ยน (เช่น กดจาก Navbar)
  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'ทั้งหมด');
    setSearchTerm(searchParams.get('search') || '');
  }, [searchParams]);

  /**
   * ดึงรายการหนังสือทั้งหมดจาก Backend ผ่านระบบ Cache (ลดการติด 429)
   */
  const loadBooks = async () => {
    setLoading(true);
    try {
      const data = await fetchBooksCached();
      setAllBooks(data);
      const highest = Math.max(100, ...data.map((b) => b.pricing?.day3 ?? 0));
      setMaxPriceLimit(highest);
      setPriceMax(highest);
    } catch {
      setAllBooks([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * สลับสถานะรายการโปรดของหนังสือ
   */
  const handleToggleFavorite = (bookId: string) => {
    setFavorites(toggleFavoriteBookId(bookId));
  };

  /**
   * ลบหนังสือออกจากระบบ (สำหรับแอดมิน)
   */
  const handleDeleteBook = async (id: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบหนังสือเล่มนี้ออกจากระบบ?')) return;
    try {
      await api.delete(`/books/${id}`);
      invalidateBooksCache();
      alert('ลบหนังสือเรียบร้อยแล้ว');
      loadBooks();
    } catch (error) {
      alert(extractApiErrorMessage(error, 'ไม่สามารถลบได้'));
    }
  };

  /**
   * ล้างตัวกรองทั้งหมดกลับเป็นค่าเริ่มต้น
   */
  const handleResetFilters = () => {
    setSelectedCategory('ทั้งหมด');
    setSearchTerm('');
    setShowAvailable(true);
    setShowRented(true);
    setPriceMax(maxPriceLimit);
    setSortBy('latest');
  };

  // นับจำนวนหนังสือในแต่ละหมวดหมู่และตามสถานะ
  const { categoryCounts, availableCount, rentedCount } = useMemo(() => {
    const counts: Record<string, number> = { ทั้งหมด: allBooks.length };
    let avail = 0;
    let rented = 0;

    for (const book of allBooks) {
      if ((book.stock?.available ?? 0) > 0) avail++;
      else rented++;

      const cats = Array.isArray(book.category)
        ? book.category
        : book.category
          ? [book.category]
          : [];
      for (const cat of cats) {
        counts[cat] = (counts[cat] || 0) + 1;
      }
    }

    return { categoryCounts: counts, availableCount: avail, rentedCount: rented };
  }, [allBooks]);

  // กรองและเรียงลำดับหนังสือตามเงื่อนไขทั้งหมด
  const filteredBooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const list = allBooks.filter((book) => {
      const cats = Array.isArray(book.category) ? book.category : [book.category];
      const matchCategory = selectedCategory === 'ทั้งหมด' || cats.includes(selectedCategory);

      const isAvail = (book.stock?.available ?? 0) > 0;
      const matchStatus = (isAvail && showAvailable) || (!isAvail && showRented);

      const price = book.pricing?.day3 ?? 0;
      const matchPrice = price <= priceMax;

      const matchSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        cats.some((c) => c?.toLowerCase().includes(q));

      return matchCategory && matchStatus && matchPrice && matchSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.pricing?.day3 ?? 0) - (b.pricing?.day3 ?? 0));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.pricing?.day3 ?? 0) - (a.pricing?.day3 ?? 0));
    }
    if (sortBy === 'available') {
      return [...list].sort((a, b) => (b.stock?.available ?? 0) - (a.stock?.available ?? 0));
    }
    return list;
  }, [allBooks, selectedCategory, showAvailable, showRented, priceMax, searchTerm, sortBy]);

  const filteredCats = ALL_CATEGORIES.filter((cat) =>
    cat.toLowerCase().includes(catSearch.toLowerCase())
  );

  const hasActiveFilter =
    selectedCategory !== 'ทั้งหมด' ||
    Boolean(searchTerm.trim()) ||
    !showAvailable ||
    !showRented ||
    priceMax < maxPriceLimit;

  return (
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-7 min-h-screen bg-[#FFFFFF]">
      <div className="flex flex-col md:flex-row items-start gap-7">
        {/* ==================== LEFT FILTER SIDEBAR (ตัวกรอง) ==================== */}
        <aside className="w-full md:w-[248px] shrink-0 bg-white border border-gray-200/95 rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          {/* Filter Header */}
          <div className="px-5 py-4 border-b border-gray-200/90 flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#111827]">ตัวกรอง</h2>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[12px] text-[#E66C14] hover:underline cursor-pointer"
              >
                ล้างค่า
              </button>
            )}
          </div>

          {/* Filter Section 1: หมวดหมู่ */}
          <div className="px-5 py-4 border-b border-gray-200/90">
            <h3 className="text-[13.5px] font-semibold text-[#1F2937] mb-2.5">หมวดหมู่</h3>

            <div className="relative mb-3">
              <IconSearch
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="กรองหมวดหมู่..."
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-md focus:bg-white focus:border-[#E66C14] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1 text-[13px] text-[#374151]">
              {filteredCats.map((cat) => {
                const isSelected = selectedCategory === cat;
                const count = categoryCounts[cat] ?? 0;
                return (
                  <label
                    key={cat}
                    className="flex items-center justify-between gap-2 cursor-pointer select-none hover:text-[#111827] py-0.5"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => setSelectedCategory(isSelected ? 'ทั้งหมด' : cat)}
                        className="w-4 h-4 rounded accent-[#E66C14] cursor-pointer shrink-0"
                      />
                      <span className={`truncate ${isSelected ? 'font-medium text-[#111827]' : ''}`}>
                        {cat}
                      </span>
                    </span>
                    <span className="text-[11.5px] text-gray-400 tabular-nums shrink-0">
                      {count}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Filter Section 2: สถานะ */}
          <div className="px-5 py-4 border-b border-gray-200/90">
            <h3 className="text-[13.5px] font-semibold text-[#1F2937] mb-3">สถานะ</h3>
            <div className="space-y-2.5 text-[13px] text-[#374151]">
              <label className="flex items-center gap-2.5 cursor-pointer select-none hover:text-[#111827]">
                <input
                  type="checkbox"
                  checked={showAvailable}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setShowAvailable(checked);
                    if (!checked && !showRented) setShowRented(true);
                  }}
                  className="w-4 h-4 rounded accent-[#E66C14] cursor-pointer"
                />
                <span>
                  พร้อมเช่า <span className="text-gray-400 tabular-nums">({availableCount})</span>
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none hover:text-[#111827]">
                <input
                  type="checkbox"
                  checked={showRented}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setShowRented(checked);
                    if (!checked && !showAvailable) setShowAvailable(true);
                  }}
                  className="w-4 h-4 rounded accent-[#E66C14] cursor-pointer"
                />
                <span>
                  ถูกเช่าอยู่ <span className="text-gray-400 tabular-nums">({rentedCount})</span>
                </span>
              </label>
            </div>
          </div>

          {/* Filter Section 3: ช่วงราคาเช่า */}
          <div className="px-5 py-4">
            <h3 className="text-[13.5px] font-semibold text-[#1F2937] leading-snug">
              ช่วงราคาเช่า
            </h3>
            <p className="text-[12px] text-gray-500 mb-3">(เริ่มต้น 3 วัน)</p>

            <input
              type="range"
              min={0}
              max={maxPriceLimit}
              step={5}
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              aria-label="ราคาเช่าสูงสุด"
              className="w-full accent-[#E66C14] cursor-pointer"
            />

            <div className="flex items-center justify-between text-[12.5px] font-medium text-[#374151] mt-1.5 tabular-nums">
              <span>฿0</span>
              <span className="text-gray-400">—</span>
              <span>฿{priceMax}</span>
            </div>
          </div>
        </aside>

        {/* ==================== RIGHT BOOK CATALOG GRID ==================== */}
        <section className="flex-1 w-full min-w-0">
          {/* Catalog Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-baseline gap-2">
              <h1 className="text-[19px] font-semibold text-[#111827]">
                {selectedCategory !== 'ทั้งหมด' ? selectedCategory : 'รายการหนังสือ'}
              </h1>
              <span className="text-[14px] text-[#6B7280] tabular-nums">
                ({filteredBooks.length} เล่ม)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Inline Search */}
              <div className="relative">
                <IconSearch
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="ค้นหาชื่อหนังสือ / ผู้แต่ง..."
                  className="pl-8 pr-7 py-1.5 w-48 sm:w-56 text-[13px] bg-white border border-gray-200 rounded-lg focus:border-[#E66C14] focus:outline-none"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    aria-label="ล้างคำค้นหา"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <IconX size={13} />
                  </button>
                )}
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-[13px] text-[#4B5563]">
                  เรียงตาม:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-white border border-gray-200 hover:border-gray-300 rounded-lg px-3 py-1.5 text-[13px] font-medium text-[#1F2937] focus:outline-none focus:border-[#E66C14] cursor-pointer"
                >
                  <option value="latest">ล่าสุด</option>
                  <option value="available">พร้อมเช่าก่อน</option>
                  <option value="price-asc">ราคา: ต่ำ - สูง</option>
                  <option value="price-desc">ราคา: สูง - ต่ำ</option>
                </select>
              </div>

              {user?.role === 'admin' && (
                <button
                  onClick={() => router.push('/admin/manage-book/new')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#E66C14] text-white text-xs font-medium rounded-lg hover:bg-[#D15D0C] transition-colors cursor-pointer"
                >
                  <IconPlus size={14} />
                  เพิ่มหนังสือ
                </button>
              )}
            </div>
          </div>

          {/* 3-Column Book Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="border border-gray-200 rounded-xl p-3.5 animate-pulse bg-white"
                >
                  <div className="aspect-[4/4.2] bg-gray-100 rounded-lg" />
                  <div className="h-5 bg-gray-100 rounded w-24 mt-3" />
                  <div className="h-4 bg-gray-100 rounded w-3/4 mt-2.5" />
                </div>
              ))}
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="text-center py-16 px-4 border border-dashed border-gray-200 rounded-xl">
              <p className="text-[16px] font-medium text-gray-700 mb-1">
                ไม่พบหนังสือที่ตรงกับตัวกรอง
              </p>
              <p className="text-[13.5px] text-gray-500 mb-4">
                ลองปรับเปลี่ยนหมวดหมู่ หรือช่วงราคาเช่าใหม่อีกครั้ง
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-lg bg-[#E66C14] text-white text-[13.5px] font-medium hover:bg-[#D15D0C] transition-colors cursor-pointer"
              >
                แสดงหนังสือทั้งหมด
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredBooks.map((book) => {
                const isAvailable = (book.stock?.available ?? 0) > 0;
                const isFav = favorites.includes(book._id);

                return (
                  <article
                    key={book._id}
                    className="group bg-white border border-gray-200/95 rounded-xl p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-md hover:border-gray-300 transition-all duration-200 flex flex-col"
                  >
                    {/* Book Cover Frame */}
                    <Link
                      href={`/books/${book._id}`}
                      className="w-full aspect-[4/4.2] bg-[#F7F7F7] rounded-lg flex items-center justify-center p-4 group-hover:bg-[#F3F2EF] transition-colors overflow-hidden"
                    >
                      {book.coverImage ? (
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="h-full w-auto max-w-full object-contain rounded-[3px] shadow-md group-hover:-translate-y-1 transition-transform duration-200"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-gray-400 gap-2">
                          <IconBookOpen size={24} />
                          <span className="text-xs">ไม่มีรูปปก</span>
                        </div>
                      )}
                    </Link>

                    {/* Availability Pill Badge */}
                    <div className="mt-3">
                      {isAvailable ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-[12px] font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32]" />
                          พร้อมเช่า ({book.stock?.available})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 text-[12px] font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                          ถูกเช่าอยู่
                        </span>
                      )}
                    </div>

                    {/* Title & Author */}
                    <Link href={`/books/${book._id}`} className="mt-2 block">
                      <h3 className="text-[14.5px] font-semibold text-[#111827] line-clamp-1 group-hover:text-[#E66C14] transition-colors">
                        {book.title}
                      </h3>
                      <p className="text-[12px] text-[#6B7280] line-clamp-1 mt-0.5">{book.author}</p>
                    </Link>

                    {/* Price & Favorite / Admin Actions */}
                    <div className="mt-auto pt-3 flex items-center justify-between">
                      <div className="flex items-baseline gap-1 tabular-nums">
                        <span className="text-[15.5px] font-bold text-[#111827]">
                          ฿{book.pricing?.day3 || 0}
                        </span>
                        <span className="text-[12px] text-[#6B7280]">/ 3 วัน</span>
                      </div>

                      {user?.role === 'admin' ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => router.push(`/admin/manage-book/${book._id}`)}
                            aria-label="แก้ไขหนังสือ"
                            className="p-1.5 rounded-md text-gray-500 hover:text-[#E66C14] hover:bg-gray-100 cursor-pointer"
                          >
                            <IconEdit size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBook(book._id)}
                            aria-label="ลบหนังสือ"
                            className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <IconTrash size={15} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(book._id)}
                          aria-label={isFav ? 'นำออกจากรายการโปรด' : 'เพิ่มในรายการโปรด'}
                          className="p-1.5 -mr-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          <svg
                            className={`w-[18px] h-[18px] transition-colors ${
                              isFav
                                ? 'text-[#E66C14] fill-[#E66C14]'
                                : 'text-[#9CA3AF] hover:text-[#4B5563]'
                            }`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

/**
 * หน้าหนังสือทั้งหมด ห่อหุ้มด้วย Suspense เพื่อรองรับ useSearchParams
 */
export default function AllBooksPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">
          กำลังโหลดรายการหนังสือ...
        </div>
      }
    >
      <AllBooksContent />
    </Suspense>
  );
}

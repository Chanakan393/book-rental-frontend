'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { BOOK_CATEGORIES } from '@/lib/constants';
import type { Book, User } from '@/lib/types';
import { extractApiErrorMessage, getStoredUser } from '@/lib/utils';
import {
  IconBookOpen,
  IconEdit,
  IconPlus,
  IconSearch,
  IconTrash,
  IconX,
} from '@/components/Icons';

const ALL_CATEGORIES = ['ทั้งหมด', ...BOOK_CATEGORIES];

/**
 * หน้าแรกของร้านเช่าหนังสือ แสดงช่องค้นหา แถบกรองหมวดหมู่ และรายการหนังสือทั้งหมด
 */
export default function Home() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [catSearch, setCatSearch] = useState('');

  // กรองรายชื่อหมวดหมู่ใน Sidebar ตามคำค้นหา
  const filteredCats = ALL_CATEGORIES.filter((cat) =>
    cat.toLowerCase().includes(catSearch.toLowerCase())
  );

  // โหลดข้อมูลผู้ใช้ปัจจุบันเพื่อแสดงปุ่มจัดการสำหรับแอดมิน
  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  // ดึงรายการหนังสือใหม่ทุกครั้งเมื่อเปลี่ยนหมวดหมู่
  useEffect(() => {
    fetchBooks(activeSearch);
  }, [selectedCategory]);

  /**
   * ดึงรายการหนังสือจาก Backend ตามคำค้นหาและหมวดหมู่ที่เลือก
   */
  const fetchBooks = async (search: string = activeSearch) => {
    setLoading(true);
    try {
      const response = await api.get<Book[]>('/books', {
        params: {
          search: search || undefined,
          category: selectedCategory !== 'ทั้งหมด' ? selectedCategory : undefined,
        },
      });
      setBooks(response.data);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * จัดการการกดส่งฟอร์มค้นหาหนังสือ
   */
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchTerm);
    fetchBooks(searchTerm);
  };

  /**
   * ล้างคำค้นหาและโหลดรายการหนังสือทั้งหมดในหมวดปัจจุบันใหม่
   */
  const handleClearSearch = () => {
    setSearchTerm('');
    setActiveSearch('');
    fetchBooks('');
  };

  /**
   * รีเซ็ตทั้งคำค้นหาและตัวกรองหมวดหมู่กลับเป็นค่าเริ่มต้น
   */
  const handleResetFilters = () => {
    setSearchTerm('');
    setActiveSearch('');
    setSelectedCategory('ทั้งหมด');
  };

  /**
   * ลบหนังสือออกจากระบบ (สำหรับผู้ดูแลระบบเท่านั้น)
   */
  const handleDeleteBook = async (id: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบหนังสือเล่มนี้ออกจากระบบ?')) return;
    try {
      await api.delete(`/books/${id}`);
      alert('ลบหนังสือเรียบร้อยแล้ว');
      fetchBooks();
    } catch (error) {
      alert(extractApiErrorMessage(error, 'ไม่สามารถลบได้'));
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16">
      {/* ส่วนหัวและช่องค้นหา */}
      <section className="border-b border-[#E7E0D5] bg-[#F2ECE1]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-14">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1C1917] tracking-tight leading-[1.15]">
              ค้นหาหนังสือเล่มโปรดของคุณ
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
              เช่าอ่านได้ทั้งนิยาย การ์ตูน และหนังสือความรู้ เลือกระยะเวลา 3, 5 หรือ 7 วันได้ตามใจ
            </p>
          </div>

          <form onSubmit={handleSearch} className="mt-6 max-w-2xl flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <IconSearch
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none"
              />
              <input
                type="text"
                placeholder="พิมพ์ชื่อหนังสือ หรือชื่อผู้แต่ง..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-10 py-3.5 bg-white border border-[#D6CCC0] rounded-xl text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#9F3A1E] focus:outline-none transition-colors shadow-xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="ล้างคำค้นหา"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#78716C] hover:text-[#1C1917] rounded-md"
                >
                  <IconX size={16} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 bg-[#1C1917] text-[#FAF7F2] text-sm font-medium rounded-xl hover:bg-[#292524] transition-colors cursor-pointer shrink-0"
            >
              ค้นหาหนังสือ
            </button>
          </form>
        </div>
      </section>

      {/* โครงสร้างหลัก: Sidebar หมวดหมู่ + กริดหนังสือ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 md:pt-10 flex flex-col lg:flex-row gap-8 lg:gap-10">
        {/* แถบกรองหมวดหมู่ */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="lg:sticky lg:top-22 bg-white border border-[#E7E0D5] rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#1C1917]">หมวดหมู่หนังสือ</h2>
              {selectedCategory !== 'ทั้งหมด' && (
                <button
                  onClick={() => setSelectedCategory('ทั้งหมด')}
                  className="text-xs font-medium text-[#9F3A1E] hover:underline cursor-pointer"
                >
                  ล้างตัวกรอง
                </button>
              )}
            </div>

            <div className="relative mb-3">
              <IconSearch
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none"
              />
              <input
                type="text"
                placeholder="กรองหมวดหมู่..."
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#FAF7F2] border border-[#E7E0D5] rounded-lg text-[#1C1917] placeholder:text-[#78716C] focus:border-[#9F3A1E] focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible lg:max-h-[58vh] lg:overflow-y-auto pb-1 lg:pb-0 pr-0.5">
              {filteredCats.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 lg:shrink text-left px-3 py-2 rounded-lg text-xs sm:text-[13px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#9F3A1E] text-[#FAF7F2] font-medium'
                        : 'text-[#57534E] hover:bg-[#F2ECE1] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
              {filteredCats.length === 0 && (
                <p className="py-4 text-center text-xs text-[#78716C]">ไม่พบหมวดหมู่ที่ค้นหา</p>
              )}
            </div>
          </div>
        </aside>

        {/* รายการหนังสือ */}
        <main className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E7E0D5]">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#1C1917] tracking-tight">
                {selectedCategory !== 'ทั้งหมด' ? selectedCategory : 'หนังสือทั้งหมด'}
              </h2>
              <p className="text-xs text-[#78716C] mt-1 tabular-nums">
                {loading
                  ? 'กำลังโหลดรายการ...'
                  : `พบทั้งหมด ${books.length} เล่ม${activeSearch ? ` สำหรับ "${activeSearch}"` : ''}`}
              </p>
            </div>

            {user?.role === 'admin' && (
              <button
                onClick={() => router.push('/admin/manage-book/new')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1E5B45] text-white text-sm font-medium rounded-xl hover:bg-[#164635] transition-colors cursor-pointer shrink-0"
              >
                <IconPlus size={16} />
                เพิ่มหนังสือใหม่
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white border border-[#E7E0D5] rounded-2xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-[3/4] bg-[#F2ECE1]" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-[#F2ECE1] rounded w-3/4" />
                    <div className="h-3.5 bg-[#F2ECE1] rounded w-1/2" />
                    <div className="pt-4 flex justify-between">
                      <div className="h-4 bg-[#F2ECE1] rounded w-16" />
                      <div className="h-6 bg-[#F2ECE1] rounded w-14" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="bg-white border border-[#E7E0D5] rounded-2xl py-20 px-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#F2ECE1] text-[#78716C] flex items-center justify-center mx-auto mb-4">
                <IconBookOpen size={22} />
              </div>
              <h3 className="text-base font-semibold text-[#1C1917]">ไม่พบหนังสือที่ตรงกับการค้นหา</h3>
              <p className="text-sm text-[#78716C] mt-1">
                ลองเปลี่ยนคำค้นหา หรือเลือกดูจากหมวดหมู่ทั้งหมด
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-5 px-4 py-2 text-sm font-medium text-[#9F3A1E] bg-[#FDF1EC] hover:bg-[#F9DFD4] rounded-lg transition-colors cursor-pointer"
              >
                ดูหนังสือทั้งหมด
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {books.map((book) => {
                const isAvailable = book.stock?.available > 0;
                const categoryLabel = Array.isArray(book.category)
                  ? book.category.slice(0, 2).join(' · ')
                  : book.category;

                return (
                  <article
                    key={book._id}
                    className="bg-white border border-[#E7E0D5] rounded-2xl overflow-hidden flex flex-col group hover:border-[#D6CCC0] hover:shadow-md transition-all duration-300"
                  >
                    <Link
                      href={`/books/${book._id}`}
                      className="relative aspect-[3/4] bg-[#F2ECE1] overflow-hidden block"
                    >
                      {book.coverImage ? (
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#78716C] gap-2">
                          <IconBookOpen size={28} />
                          <span className="text-xs">ไม่มีรูปหน้าปก</span>
                        </div>
                      )}

                      {categoryLabel && (
                        <span className="absolute top-3 left-3 max-w-[85%] truncate px-2.5 py-1 rounded-md bg-[#1C1917]/80 text-[#FAF7F2] text-[11px] font-medium backdrop-blur-sm">
                          {categoryLabel}
                        </span>
                      )}
                    </Link>

                    <div className="p-5 flex flex-col flex-1">
                      <Link href={`/books/${book._id}`} className="block">
                        <h3 className="text-base font-semibold text-[#1C1917] line-clamp-2 leading-snug group-hover:text-[#9F3A1E] transition-colors">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-[#78716C] mt-1 line-clamp-1">{book.author}</p>

                      <div className="mt-auto pt-5">
                        <div className="flex items-end justify-between pb-4 mb-4 border-b border-[#F2ECE1]">
                          <div>
                            <p className="text-[11px] text-[#78716C] mb-1">สถานะคลัง</p>
                            <div className="inline-flex items-center gap-1.5">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isAvailable ? 'bg-[#1E5B45]' : 'bg-[#B91C1C]'
                                }`}
                              />
                              <span className="text-xs font-medium text-[#1C1917] tabular-nums">
                                {isAvailable
                                  ? `พร้อมเช่า ${book.stock?.available}/${book.stock?.total}`
                                  : 'หมดชั่วคราว'}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-[11px] text-[#78716C] mb-0.5">เริ่มต้น 3 วัน</p>
                            <p className="text-lg font-semibold text-[#9F3A1E] tabular-nums leading-none">
                              {book.pricing?.day3 || 0}
                              <span className="text-xs font-normal ml-0.5">฿</span>
                            </p>
                          </div>
                        </div>

                        {user?.role === 'admin' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => router.push(`/admin/manage-book/${book._id}`)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#F2ECE1] text-[#1C1917] text-xs font-medium rounded-xl hover:bg-[#EAE2D3] transition-colors cursor-pointer"
                            >
                              <IconEdit size={14} />
                              แก้ไข
                            </button>
                            <button
                              onClick={() => handleDeleteBook(book._id)}
                              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 bg-[#FEF2F2] text-[#B91C1C] text-xs font-medium rounded-xl hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                            >
                              <IconTrash size={14} />
                              ลบ
                            </button>
                          </div>
                        ) : (
                          <Link
                            href={`/books/${book._id}`}
                            className="block text-center w-full py-2.5 px-4 bg-[#FAF7F2] text-[#1C1917] border border-[#D6CCC0] text-xs font-semibold rounded-xl hover:bg-[#9F3A1E] hover:text-[#FAF7F2] hover:border-[#9F3A1E] transition-colors"
                          >
                            ดูรายละเอียดและเช่าหนังสือ
                          </Link>
                        )}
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

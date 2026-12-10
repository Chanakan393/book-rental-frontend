'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { User } from '@/lib/types';
import {
  clearAuthSession,
  getCartItems,
  getFavoriteBookIds,
  getStoredUser,
} from '@/lib/utils';

const DROPDOWN_CATEGORIES = [
  {
    title: 'พัฒนาตนเอง & จิตวิทยา',
    subtitle: 'Atomic Habits, จิตวิทยาความสุข',
    query: 'การพัฒนาตนเอง (How To)',
    badgeBg: 'bg-amber-100/80 text-amber-700',
    dotColor: '#D97706',
  },
  {
    title: 'ธุรกิจและการเงิน',
    subtitle: 'The Psychology of Money, Deep Work',
    query: 'บริหารธุรกิจ',
    badgeBg: 'bg-emerald-100/80 text-emerald-700',
    dotColor: '#059669',
  },
  {
    title: 'นิยายและวรรณกรรมแปล',
    subtitle: 'นิยายสืบสวน, วรรณกรรมญี่ปุ่น',
    query: 'นิยาย (Novel)',
    badgeBg: 'bg-rose-100/80 text-rose-700',
    dotColor: '#E11D48',
  },
  {
    title: 'วิทยาศาสตร์ & เทคโนโลยี',
    subtitle: 'Sapiens, Clean Code, AI',
    query: 'คอมพิวเตอร์ / โปรแกรมมิ่ง',
    badgeBg: 'bg-sky-100/80 text-sky-700',
    dotColor: '#0284C7',
  },
];

/**
 * แถบนำทางหลักแบบ Warm Editorial พร้อมแถบประกาศด้านบน เมนูหมวดหมู่ Dropdown และช่องค้นหา
 */
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [favCount, setFavCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // โหลดข้อมูลผู้ใช้ ตะกร้า และรายการโปรดจาก localStorage
  useEffect(() => {
    setUser(getStoredUser());
    setCartCount(getCartItems().length);
    setFavCount(getFavoriteBookIds().length);

    const syncCounts = () => {
      setCartCount(getCartItems().length);
      setFavCount(getFavoriteBookIds().length);
    };

    window.addEventListener('cart-updated', syncCounts);
    window.addEventListener('storage', syncCounts);
    return () => {
      window.removeEventListener('cart-updated', syncCounts);
      window.removeEventListener('storage', syncCounts);
    };
  }, []);

  // ปิดเมนู Dropdown และมือถืออัตโนมัติเมื่อเปลี่ยนหน้า
  useEffect(() => {
    setMobileOpen(false);
    setCategoryOpen(false);
  }, [pathname]);

  // ปิด Dropdown หมวดหมู่เมื่อคลิกนอกพื้นที่
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoryOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  /**
   * ล้าง session และนำทางกลับหน้าเข้าสู่ระบบ
   */
  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    window.location.href = '/login';
  };

  /**
   * ค้นหาหนังสือและนำทางไปยังหน้าหนังสือทั้งหมดพร้อมคำค้นหา
   */
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/books?search=${encodeURIComponent(q)}` : '/books');
    setMobileOpen(false);
  };

  /**
   * คืนค่า className ของปุ่มเมนูบน Desktop ตามสถานะหน้าปัจจุบัน
   */
  const getDesktopLinkClass = (href: string): string => {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
    return `px-3.5 py-2 rounded-full text-[14px] transition-all ${
      active
        ? 'font-medium bg-[#F3ECE0] text-[#9A3412]'
        : 'font-normal text-[#57534E] hover:text-[#1C1917] hover:bg-[#F5EFE4]'
    }`;
  };

  return (
    <>
      {/* 1. Top Announcement Bar */}
      <div className="w-full bg-[#292524] text-[#F5F0E6] text-[12.5px] py-2 px-4">
        <div className="max-w-[1280px] mx-auto flex items-center justify-center sm:justify-between">
          <p className="flex items-center gap-2 tracking-wide">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
            <span>
              เช่าหนังสือเล่มโปรดส่งตรงถึงบ้าน{' '}
              <strong className="font-medium text-[#FBBF24]">ฟรีค่าจัดส่ง</strong>{' '}
              เมื่อเช่าครบ 3 เล่มขึ้นไป
            </span>
          </p>
          <div className="hidden sm:flex items-center gap-4 text-[#D6D3D1] text-[12px]">
            <Link href="/my-rentals" className="hover:text-white transition-colors">
              ติดตามการเช่า
            </Link>
            <span className="text-[#57534E]">|</span>
            <Link href="/how-to-rent" className="hover:text-white transition-colors">
              ช่วยเหลือ
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Warm Editorial Navbar */}
      <header className="w-full bg-[#FCF9F2]/95 backdrop-blur-md border-b border-[#EAE2D3] sticky top-0 z-50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
          {/* Left: Brand Emblem & Wordmark */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group focus:outline-none">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D97706] to-[#B45309] shadow-sm shadow-amber-900/15 flex items-center justify-center text-white transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                <path d="M9 7h6" />
                <path d="M9 11h4" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-[20px] font-bold leading-none tracking-tight text-[#1C1917] flex items-center">
                BookRental<span className="text-[#D97706] ml-0.5">.</span>
              </span>
              <span className="text-[11px] text-[#78716C] font-normal mt-0.5 tracking-wide">
                ห้องสมุดเช่าออนไลน์
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation + Category Dropdown */}
          <nav aria-label="เมนูหลัก" className="hidden lg:flex items-center gap-1">
            <Link href="/" className={getDesktopLinkClass('/')}>
              หน้าแรก
            </Link>

            {/* Category Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={categoryOpen}
                onClick={() => setCategoryOpen((prev) => !prev)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[14px] font-normal text-[#57534E] hover:text-[#1C1917] hover:bg-[#F5EFE4] transition-all cursor-pointer"
              >
                <span>หมวดหมู่</span>
                <svg
                  className={`w-3.5 h-3.5 text-[#78716C] transition-transform duration-200 ${
                    categoryOpen ? 'rotate-180' : ''
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {categoryOpen && (
                <div className="absolute left-0 mt-2.5 w-[320px] bg-white rounded-2xl shadow-xl shadow-stone-900/10 border border-[#EAE2D3] p-3 z-50">
                  <div className="px-2.5 py-1.5 text-[11.5px] font-medium text-[#A8A29E] uppercase tracking-wider">
                    เลือกตามหมวดหมู่ยอดนิยม
                  </div>
                  <div className="grid grid-cols-1 gap-1 mt-1">
                    {DROPDOWN_CATEGORIES.map((cat) => (
                      <Link
                        key={cat.title}
                        href={`/books?category=${encodeURIComponent(cat.query)}`}
                        onClick={() => setCategoryOpen(false)}
                        className="flex items-center gap-3 w-full text-left p-2.5 rounded-xl hover:bg-[#FCF9F2] transition-colors group"
                      >
                        <span
                          className={`w-8 h-8 rounded-lg ${cat.badgeBg} flex items-center justify-center shrink-0`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: cat.dotColor }}
                          />
                        </span>
                        <div>
                          <div className="text-[13.5px] font-medium text-[#292524] group-hover:text-[#B45309]">
                            {cat.title}
                          </div>
                          <div className="text-[11.5px] text-[#78716C]">{cat.subtitle}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link href="/books" className={getDesktopLinkClass('/books')}>
              หนังสือทั้งหมด
            </Link>
            <Link href="/how-to-rent" className={getDesktopLinkClass('/how-to-rent')}>
              วิธีการเช่า
            </Link>

            {user?.role === 'admin' && (
              <>
                <Link href="/admin/dashboard" className={getDesktopLinkClass('/admin/dashboard')}>
                  แดชบอร์ด
                </Link>
                <Link href="/admin/members" className={getDesktopLinkClass('/admin/members')}>
                  จัดการสมาชิก
                </Link>
              </>
            )}
          </nav>

          {/* Center-Right: Compact Pill Search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center flex-1 max-w-[260px] xl:max-w-[300px] bg-[#F2ECE1] hover:bg-[#ECE4D5] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#D97706]/30 border border-transparent focus-within:border-[#D97706] rounded-full px-3.5 py-1.5 transition-all"
          >
            <svg
              className="w-4 h-4 text-[#78716C] shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาชื่อหนังสือ, ผู้เขียน..."
              className="w-full bg-transparent text-[13.5px] text-[#292524] placeholder-[#8C8275] px-2.5 py-0.5 focus:outline-none"
            />
          </form>

          {/* Right: Wishlist, Cart Badges & Auth/Profile */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {user?.role !== 'admin' && (
              <>
                <Link
                  href="/favorites"
                  aria-label="รายการโปรด"
                  className="relative p-2.5 rounded-full text-[#57534E] hover:text-[#B45309] hover:bg-[#F3ECE0] transition-colors"
                >
                  <svg
                    className="w-[20px] h-[20px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                  {favCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#292524] text-white text-[10px] font-medium flex items-center justify-center tabular-nums">
                      {favCount}
                    </span>
                  )}
                </Link>

                <Link
                  href="/cart"
                  aria-label="ตะกร้าเช่า"
                  className="relative p-2.5 rounded-full text-[#57534E] hover:text-[#B45309] hover:bg-[#F3ECE0] transition-colors"
                >
                  <svg
                    className="w-[20px] h-[20px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                    <path d="M3 6h18" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  {cartCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#C2410C] text-white text-[10px] font-medium flex items-center justify-center tabular-nums">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            <div className="h-5 w-[1px] bg-[#E5DEC9] mx-1.5" />

            {user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href={user.role === 'admin' ? '/admin/dashboard' : '/profile'}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-full hover:bg-[#F3ECE0] transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-[#292524] text-[#FCF9F2] text-xs font-semibold flex items-center justify-center">
                    {user.username?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <span className="text-[13.5px] font-medium text-[#1C1917] max-w-[100px] truncate">
                    {user.username}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-1.5 rounded-full text-[12.5px] font-medium text-[#78716C] hover:text-[#C2410C] hover:bg-[#F3ECE0] transition-colors cursor-pointer"
                >
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-full text-[13.5px] font-medium text-[#44403C] hover:text-[#1C1917] hover:bg-[#F3ECE0] transition-colors"
                >
                  เข้าสู่ระบบ
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2 rounded-full text-[13.5px] font-medium bg-[#C2410C] hover:bg-[#9A3412] active:scale-[0.98] text-white shadow-sm shadow-orange-900/15 transition-all"
                >
                  สมัครสมาชิก
                </Link>
              </>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-1.5 md:hidden">
            {user?.role !== 'admin' && (
              <Link
                href="/cart"
                aria-label="ตะกร้าเช่า"
                className="relative p-2 rounded-full text-[#44403C] hover:bg-[#F3ECE0]"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#C2410C] text-white text-[10px] font-medium flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="เปิดเมนู"
              aria-expanded={mobileOpen}
              className="p-2 rounded-xl text-[#292524] hover:bg-[#F3ECE0] transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <svg
                  className="w-6 h-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileOpen && (
          <div className="md:hidden bg-[#FCF9F2] border-t border-[#EAE2D3] px-4 pt-3 pb-5 space-y-2">
            <form
              onSubmit={handleSearch}
              className="flex items-center bg-[#F2ECE1] rounded-full px-3.5 py-2 mb-2"
            >
              <svg
                className="w-4 h-4 text-[#78716C]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ค้นหาชื่อหนังสือ, ผู้เขียน..."
                className="w-full bg-transparent text-[14px] text-[#292524] placeholder-[#8C8275] px-2.5 focus:outline-none"
              />
            </form>

            <Link
              href="/"
              className="block px-4 py-2.5 rounded-xl text-[14.5px] font-medium text-[#292524] hover:bg-[#F3ECE0]"
            >
              หน้าแรก
            </Link>
            <Link
              href="/books"
              className="block px-4 py-2.5 rounded-xl text-[14.5px] text-[#57534E] hover:bg-[#F5EFE4]"
            >
              หนังสือทั้งหมด
            </Link>
            <Link
              href="/how-to-rent"
              className="block px-4 py-2.5 rounded-xl text-[14.5px] text-[#57534E] hover:bg-[#F5EFE4]"
            >
              วิธีการเช่า
            </Link>

            {user?.role !== 'admin' && (
              <Link
                href="/favorites"
                className="flex items-center justify-between px-4 py-2.5 rounded-xl text-[14.5px] text-[#57534E] hover:bg-[#F5EFE4]"
              >
                <span>รายการโปรด</span>
                {favCount > 0 && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-[#292524] text-white tabular-nums">
                    {favCount}
                  </span>
                )}
              </Link>
            )}

            {user?.role === 'member' && (
              <Link
                href="/my-rentals"
                className="block px-4 py-2.5 rounded-xl text-[14.5px] text-[#57534E] hover:bg-[#F5EFE4]"
              >
                หนังสือที่กำลังเช่า
              </Link>
            )}

            {user?.role === 'admin' && (
              <>
                <Link
                  href="/admin/dashboard"
                  className="block px-4 py-2.5 rounded-xl text-[14.5px] text-[#57534E] hover:bg-[#F5EFE4]"
                >
                  แดชบอร์ด
                </Link>
                <Link
                  href="/admin/members"
                  className="block px-4 py-2.5 rounded-xl text-[14.5px] text-[#57534E] hover:bg-[#F5EFE4]"
                >
                  จัดการสมาชิก
                </Link>
              </>
            )}

            <div className="pt-3 mt-2 border-t border-[#EAE2D3] flex items-center gap-2.5">
              {user ? (
                <>
                  <Link
                    href="/profile"
                    className="flex-1 text-center py-2.5 rounded-full text-[14px] font-medium text-[#292524] border border-[#D6CEC0] bg-white"
                  >
                    {user.username}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex-1 py-2.5 rounded-full text-[14px] font-medium bg-[#C2410C] text-white"
                  >
                    ออกจากระบบ
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="flex-1 text-center py-2.5 rounded-full text-[14px] font-medium text-[#292524] border border-[#D6CEC0] bg-white"
                  >
                    เข้าสู่ระบบ
                  </Link>
                  <Link
                    href="/register"
                    className="flex-1 text-center py-2.5 rounded-full text-[14px] font-medium bg-[#C2410C] text-white"
                  >
                    สมัครสมาชิก
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}

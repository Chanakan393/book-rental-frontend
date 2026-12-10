'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  IconBookOpen,
  IconClock,
  IconLayoutDashboard,
  IconLogout,
  IconMenu,
  IconUser,
  IconUsers,
  IconX,
} from '@/components/Icons';
import type { User } from '@/lib/types';
import { clearAuthSession, getStoredUser } from '@/lib/utils';

/**
 * แถบนำทางหลัก (Sticky Navbar) แสดงเมนูตามสิทธิ์ผู้ใช้ (ผู้เยี่ยมชม / สมาชิก / แอดมิน)
 */
export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // โหลดข้อมูลผู้ใช้จาก localStorage เมื่อคอมโพเนนต์ mount
  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  // ปิดเมนูมือถืออัตโนมัติเมื่อเปลี่ยนเส้นทาง
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  /**
   * ล้าง session และนำทางกลับไปยังหน้าเข้าสู่ระบบ
   */
  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    window.location.href = '/login';
  };

  /**
   * คืนค่า className ของลิงก์นำทาง โดยเน้นสีเมื่อตรงกับเส้นทางปัจจุบัน
   */
  const getNavLinkClass = (href: string): string => {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
    return `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-[#F2ECE1] text-[#1C1917] font-semibold'
        : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2ECE1]/60'
    }`;
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#E7E0D5]">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* แบรนด์โลโก้ */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[#1C1917] hover:opacity-85 transition-opacity"
        >
          <span className="w-9 h-9 rounded-lg bg-[#9F3A1E] text-[#FAF7F2] flex items-center justify-center shadow-sm">
            <IconBookOpen size={18} />
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight">BookRental</span>
        </Link>

        {/* เมนูหลักบนหน้าจอ Desktop */}
        <div className="hidden md:flex items-center gap-1">
          <Link href="/" className={getNavLinkClass('/')}>
            หน้าแรก
          </Link>

          {user?.role === 'admin' && (
            <>
              <Link href="/admin/dashboard" className={getNavLinkClass('/admin/dashboard')}>
                <IconLayoutDashboard size={15} />
                แดชบอร์ด
              </Link>
              <Link href="/admin/members" className={getNavLinkClass('/admin/members')}>
                <IconUsers size={15} />
                จัดการสมาชิก
              </Link>
            </>
          )}

          {user?.role === 'member' && (
            <>
              <Link href="/history" className={getNavLinkClass('/history')}>
                <IconClock size={15} />
                ประวัติการเช่า
              </Link>
              <Link href="/profile" className={getNavLinkClass('/profile')}>
                <IconUser size={15} />
                โปรไฟล์
              </Link>
            </>
          )}
        </div>

        {/* ส่วนจัดการบัญชีผู้ใช้ฝั่งขวา */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 pl-3 border-l border-[#E7E0D5]">
                <div className="w-8 h-8 rounded-full bg-[#F2ECE1] border border-[#D6CCC0] text-[#1C1917] flex items-center justify-center text-xs font-semibold">
                  {user.username?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-[#1C1917]">{user.username}</p>
                  <p className="text-[11px] text-[#78716C]">
                    {user.role === 'admin' ? 'ผู้ดูแลระบบ' : 'สมาชิก'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#78716C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] border border-transparent hover:border-[#FECACA] transition-colors cursor-pointer"
              >
                <IconLogout size={15} />
                ออกจากระบบ
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F2ECE1] rounded-lg transition-colors"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-sm font-medium text-[#FAF7F2] bg-[#9F3A1E] hover:bg-[#822D15] rounded-lg transition-colors shadow-sm"
              >
                สมัครสมาชิก
              </Link>
            </div>
          )}
        </div>

        {/* ปุ่มเปิด-ปิดเมนูบนหน้าจอมือถือ */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="เปิดเมนูนำทาง"
          className="md:hidden p-2 rounded-lg text-[#1C1917] hover:bg-[#F2ECE1] transition-colors"
        >
          {mobileOpen ? <IconX size={20} /> : <IconMenu size={20} />}
        </button>
      </nav>

      {/* เมนูแบบ Dropdown สำหรับมือถือ */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E7E0D5] bg-[#FAF7F2] px-4 py-4 space-y-2">
          <Link href="/" className={`w-full ${getNavLinkClass('/')}`}>
            หน้าแรก
          </Link>

          {user?.role === 'admin' && (
            <>
              <Link
                href="/admin/dashboard"
                className={`w-full ${getNavLinkClass('/admin/dashboard')}`}
              >
                <IconLayoutDashboard size={15} />
                แดชบอร์ด
              </Link>
              <Link href="/admin/members" className={`w-full ${getNavLinkClass('/admin/members')}`}>
                <IconUsers size={15} />
                จัดการสมาชิก
              </Link>
            </>
          )}

          {user?.role === 'member' && (
            <>
              <Link href="/history" className={`w-full ${getNavLinkClass('/history')}`}>
                <IconClock size={15} />
                ประวัติการเช่า
              </Link>
              <Link href="/profile" className={`w-full ${getNavLinkClass('/profile')}`}>
                <IconUser size={15} />
                โปรไฟล์
              </Link>
            </>
          )}

          <div className="pt-3 mt-2 border-t border-[#E7E0D5]">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#F2ECE1] border border-[#D6CCC0] flex items-center justify-center text-xs font-semibold">
                    {user.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917]">{user.username}</p>
                    <p className="text-[11px] text-[#78716C]">
                      {user.role === 'admin' ? 'ผู้ดูแลระบบ' : 'สมาชิก'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA]"
                >
                  <IconLogout size={14} />
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="text-center px-4 py-2.5 text-sm font-medium text-[#1C1917] bg-[#F2ECE1] rounded-lg"
                >
                  เข้าสู่ระบบ
                </Link>
                <Link
                  href="/register"
                  className="text-center px-4 py-2.5 text-sm font-medium text-[#FAF7F2] bg-[#9F3A1E] rounded-lg"
                >
                  สมัครสมาชิก
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

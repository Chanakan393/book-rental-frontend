'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { clearAuthSession, getStoredUser } from '@/lib/utils';
import { IconBookOpen, IconClock, IconLogout, IconUser } from '@/components/Icons';

const ACCOUNT_LINKS = [
  { href: '/my-rentals', label: 'หนังสือที่กำลังเช่า', icon: 'book' },
  { href: '/history', label: 'ประวัติการเช่า', icon: 'clock' },
  { href: '/favorites', label: 'รายการโปรด', icon: 'heart' },
  { href: '/profile', label: 'ข้อมูลส่วนตัว', icon: 'user' },
] as const;

/**
 * แถบเมนูด้านซ้ายสำหรับกลุ่มหน้าบัญชีสมาชิก (My Rentals, History, Favorites, Profile)
 */
export default function AccountSidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  /**
   * ออกจากระบบและกลับไปยังหน้าเข้าสู่ระบบ
   */
  const handleLogout = () => {
    clearAuthSession();
    window.location.href = '/login';
  };

  return (
    <aside className="w-full lg:w-60 shrink-0">
      <div className="border border-[#EAEAEA] rounded-lg bg-[#FFFFFF] p-4">
        {/* ข้อมูลย่อของสมาชิก */}
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#EAEAEA]">
          <div className="w-10 h-10 rounded-full bg-[#F5F5F5] border border-[#EAEAEA] text-[#171717] flex items-center justify-center text-sm font-semibold shrink-0">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#171717] truncate">
              {user?.username || 'สมาชิก'}
            </p>
            <p className="text-[11px] text-[#777777]">
              {user?.role === 'admin' ? 'ผู้ดูแลระบบ' : 'สมาชิกทั่วไป'}
            </p>
          </div>
        </div>

        {/* รายการเมนูบัญชี */}
        <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
          {ACCOUNT_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 lg:shrink inline-flex items-center gap-2.5 px-3 py-2 rounded-md text-xs sm:text-sm transition-colors ${
                  active
                    ? 'bg-[#F5F5F5] text-[#171717] font-semibold'
                    : 'text-[#777777] hover:text-[#171717] hover:bg-[#FAFAFA]'
                }`}
              >
                {item.icon === 'book' && <IconBookOpen size={15} />}
                {item.icon === 'clock' && <IconClock size={15} />}
                {item.icon === 'user' && <IconUser size={15} />}
                {item.icon === 'heart' && (
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {user && (
          <div className="hidden lg:block pt-4 mt-4 border-t border-[#EAEAEA]">
            <button
              onClick={handleLogout}
              className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-[#777777] hover:text-[#D9425D] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            >
              <IconLogout size={15} />
              ออกจากระบบ
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
